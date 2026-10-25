(function () {
  'use strict';

  // ============ CONFIG ============
  var POLL_INTERVAL_MS = 3000;
  var RECONNECT_BASE_MS = 1000;
  var RECONNECT_MAX_MS = 30000;
  var CACHE_KEY = 'bowsys_tv_state_v8';
  var CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
  var BANNER_TTL_MS = 2200;

  // ============ STATE ============
  var ws = null;
  var wsReconnectTimer = null;
  var pollingTimer = null;
  var currentLane = null;
  var currentTheme = null; // null → will be set on first applyTheme
  var lastBannerTs = 0;
  var lastBannerShown = null;
  var localState = null;
  var bannerTimer = null;

  // ============ HELPERS ============
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtTime(totalSec) {
    if (!totalSec || totalSec <= 0) return '00:00:00';
    var h = Math.floor(totalSec / 3600);
    var m = Math.floor((totalSec % 3600) / 60);
    var s = Math.floor(totalSec % 60);
    return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
  }

  // ============ THEME ============
  function applyTheme(themeName) {
    if (!themeName) return;
    var linkEl = $('theme-css');
    if (!linkEl) return;
    var want = '/tv/themes/' + encodeURIComponent(themeName) + '.css';
    if (linkEl.getAttribute('href') === want) {
      currentTheme = themeName;
      return;
    }
    linkEl.setAttribute('href', want);
    currentTheme = themeName;
  }

  // ============ STATUS ============
  function setStatus(status) {
    var dot = $('status-dot');
    var txt = $('status-text');
    if (dot) {
      dot.className = 'status-dot ' + (status === 'online' ? 'online' : 'offline');
    }
    if (txt) {
      txt.textContent = (status === 'online' ? 'Live' : 'Offline');
    }
  }

  // ============ CACHE ============
  function saveCache(state) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ state: state, ts: Date.now() }));
    } catch (e) {}
  }
  function loadCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || !d.state) return null;
      if (Date.now() - d.ts > CACHE_MAX_AGE_MS) return null;
      return d.state;
    } catch (e) { return null; }
  }

  // ============ OVERLAYS ============
  function hideAllOverlays() {
    ['overlay-free', 'overlay-paused', 'overlay-settlement', 'overlay-unbound'].forEach(function (id) {
      var el = $(id);
      if (el) el.classList.add('hidden');
    });
  }
  function showOverlay(id) {
    hideAllOverlays();
    var el = $(id);
    if (el) el.classList.remove('hidden');
  }

  // ============ RENDER: PLAYERS TABLE ============
  function renderPlayers(players) {
    var tbody = $('players-tbody');
    if (!tbody) return;
    if (!players || players.length === 0) {
      tbody.innerHTML = '';
      return;
    }
    var html = '';
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      var rowCls = 'player-row' + (p.is_active ? ' active' : '');
      html += '<tr class="' + rowCls + '">';
      html += '<td class="player-name-cell">';
      html += '<span class="player-name">' + esc(p.name) + '</span>';
      if (p.is_active) html += ' <span class="badge-active">🎳</span>';
      html += '</td>';

      var frames = p.frames || [];
      for (var f = 0; f < 10; f++) {
        var fr = null;
        for (var j = 0; j < frames.length; j++) {
          if (frames[j].frame === f + 1) { fr = frames[j]; break; }
        }
        var cellContent = '—';
        var cellCls = 'frame-cell';
        if (fr) {
          var rolls = fr.rolls || [];
          if (fr.is_strike) { cellContent = '<span class="mark-strike">X</span>'; }
          else if (fr.is_spare) { cellContent = '<span class="mark-spare">/</span>'; }
          else if (rolls.length > 0) {
            cellContent = '';
            for (var r = 0; r < rolls.length; r++) {
              if (r > 0) cellContent += ' ';
              cellContent += '<span class="roll">' + rolls[r] + '</span>';
            }
          }
        }
        html += '<td class="' + cellCls + '">' + cellContent + '</td>';
      }

      html += '<td class="total-cell">' + (p.total_score || 0) + '</td>';
      html += '</tr>';
    }
    tbody.innerHTML = html;
  }

  // ============ RENDER: PINS ============
  function renderPins(pins) {
    var standing = (pins && pins.standing) ? pins.standing : [1,2,3,4,5,6,7,8,9,10];
    var knocked = (pins && pins.last_knocked) ? pins.last_knocked : [];
    for (var i = 1; i <= 10; i++) {
      var el = $('pin-' + i);
      if (!el) continue;
      if (standing.indexOf(i) >= 0) {
        el.className = 'pin-dot standing';
      } else {
        el.className = 'pin-dot knocked';
      }
    }
    var cnt = $('pins-standing-count');
    if (cnt) cnt.textContent = standing.length + ' СТОИТ';
    var sub = $('pins-knocked-sub');
    if (sub) sub.textContent = 'Сбито: ' + knocked.length + (knocked.length > 0 ? ' (' + knocked.join(',') + ')' : '');
  }

  // ============ RENDER: SPEED ============
  function renderSpeed(s) {
    var el = $('speed');
    var valEl = $('speed-val');
    var msEl = $('speed-ms-val');
    var barEl = $('speed-bar');
    var subEl = $('speed-sub');
    var cardEl = $('speed-card');

    if (s && s.is_valid && s.speed_kmh > 0) {
      var kmh = s.speed_kmh;
      if (valEl) valEl.textContent = kmh.toFixed(1);
      if (el) el.className = 'speed ' + (kmh > 30 ? 'speed-fast' : (kmh < 10 ? 'speed-slow' : 'speed-normal'));
      if (msEl) msEl.textContent = '(' + (kmh / 3.6).toFixed(1) + ' м/с)';
      if (barEl) barEl.style.width = Math.min(100, Math.max(10, Math.round((kmh / 45) * 100))) + '%';
      if (cardEl) {
        if (kmh > 30) { cardEl.className = 'widget-card speed-card fast-shot'; if (subEl) subEl.textContent = 'быстрый бросок ⚡'; }
        else if (kmh < 10) { cardEl.className = 'widget-card speed-card slow-shot'; if (subEl) subEl.textContent = 'медленный бросок'; }
        else { cardEl.className = 'widget-card speed-card'; if (subEl) subEl.textContent = 'нормальная скорость'; }
      }
    } else {
      if (valEl) valEl.textContent = '— —';
      if (el) el.className = 'speed speed-none';
      if (msEl) msEl.textContent = '';
      if (barEl) barEl.style.width = '0%';
      if (subEl) subEl.textContent = 'скорость не определена';
      if (cardEl) cardEl.className = 'widget-card speed-card speed-none';
    }
  }

  // ============ RENDER: TIMER ============
  function renderTimer(game) {
    var el = $('timer-val');
    var box = $('timer-box');
    if (!el) return;
    if (!game || !game.active) {
      el.textContent = '00:00:00';
      if (box) box.className = 'timer-container';
      return;
    }
    if (game.mode === 'game') {
      el.textContent = 'Игр: ' + (game.game_count_left || 0);
      return;
    }
    if (game.mode && game.mode.indexOf('mad_') === 0) {
      el.textContent = 'MAD ' + (game.frame || 1) + '/' + (game.frames_total || 5);
      return;
    }
    var leftMin = game.time_left_min || 0;
    var totalSec = leftMin * 60;
    el.textContent = fmtTime(totalSec);
    if (box) {
      if (leftMin < 1) box.className = 'timer-container critical';
      else if (leftMin < 5) box.className = 'timer-container warning';
      else box.className = 'timer-container';
    }
  }

  // ============ RENDER: PLAYER TURN ============
  function renderPlayerTurn(players, currentIdx) {
    var cur = $('current-player-name');
    var nxt = $('next-player-name');
    if (!players || players.length === 0) {
      if (cur) cur.textContent = '—';
      if (nxt) nxt.textContent = '—';
      return;
    }
    var i = currentIdx || 0;
    if (i >= players.length) i = 0;
    var nx = (i + 1) % players.length;
    if (cur) cur.textContent = players[i].name || '—';
    if (nxt) nxt.textContent = players[nx] ? players[nx].name : '—';
  }

  // ============ RENDER: LEADER ============
  function renderLeader(players) {
    var scoreEl = $('total-score-val');
    var nameEl = $('leader-name');
    if (!players || players.length === 0) {
      if (scoreEl) scoreEl.textContent = '0';
      if (nameEl) nameEl.textContent = '—';
      return;
    }
    var best = players[0];
    for (var i = 1; i < players.length; i++) {
      if ((players[i].total_score || 0) > (best.total_score || 0)) best = players[i];
    }
    if (scoreEl) scoreEl.textContent = best.total_score || 0;
    if (nameEl) nameEl.textContent = best.name || '—';
  }

  // ============ RENDER: TICKER ============
  function renderTicker(messages) {
    var el = $('ticker-content');
    if (!el) return;
    if (messages && messages.length > 0) {
      var parts = [];
      for (var i = 0; i < messages.length; i++) parts.push(esc(messages[i].text || ''));
      el.innerHTML = '<span>📢 ' + parts.join('   •   ') + '</span>';
    } else {
      el.innerHTML = '<span>🎳 BoWSys v6.0 • Bowling Center</span>';
    }
  }

  // ============ RENDER: BANNER ============
  function showBanner(type, payload) {
    if (!type) return;
    var b = $('event-banner');
    var txt = $('banner-text');
    var icon = $('banner-icon');
    var sub = $('banner-sub');
    if (!b || !txt) return;

    var label = type.toUpperCase();
    var subText = '';
    var iconChar = '🎳';

    var p = payload || {};
    if (label === 'STRIKE') { iconChar = '🎯'; subText = 'Страйк!'; }
    else if (label === 'SPARE') { iconChar = '✌️'; subText = 'Спэр'; }
    else if (label === 'DOUBLE') { iconChar = '🎯🎯'; subText = 'Двойной страйк!'; }
    else if (label === 'TRIPLE' || label === 'TURKEY') { iconChar = '🦃'; subText = 'Турция! 3 страйка'; }
    else if (label === 'PERFECT') { iconChar = '⭐'; subText = 'PERFECT GAME!'; }
    else if (label === 'SPLIT') { iconChar = '💥'; subText = 'Сплит'; }
    else if (label === 'FOUL') { iconChar = '🚫'; subText = 'Заступ'; }
    else if (label === 'GUTTER') { iconChar = '💨'; subText = 'Гаттер'; }
    else if (label === 'MISS') { iconChar = '❌'; subText = 'Мимо'; }

    if (p.pins_knocked != null) subText += (subText ? ' • ' : '') + 'сбито: ' + p.pins_knocked;

    txt.textContent = label;
    if (icon) icon.textContent = iconChar;
    if (sub) sub.textContent = subText;

    b.className = 'event-banner banner-' + label.toLowerCase() + ' show';

    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () {
      b.className = 'event-banner banner-' + label.toLowerCase();
    }, BANNER_TTL_MS);
  }

  // ============ MAIN RENDER ============
  function render(state) {
    if (!state) return;
    localState = state;
    saveCache(state);

    if (state.theme) applyTheme(state.theme);

    var game = state.game || {};
    var status = game.status || state.status || 'free';

    if (status === 'free' || !game.active || !state.players || state.players.length === 0) {
      var fn = $('free-lane-num');
      if (fn) fn.textContent = currentLane;
      showOverlay('overlay-free');
      renderPlayers([]);
      return;
    }

    if (status === 'settlement' || status === 'finished') {
      showOverlay('overlay-settlement');
    } else if (status === 'paused') {
      showOverlay('overlay-paused');
    } else {
      hideAllOverlays();
    }

    var clubEl = $('club-name');
    if (clubEl && state.club_name) clubEl.textContent = state.club_name;
    var tariffEl = $('tariff-name');
    if (tariffEl && state.tariff && state.tariff.name) tariffEl.textContent = state.tariff.name;
    var ln = $('lane-num');
    if (ln) ln.textContent = currentLane;
    var tln = $('ticker-lane-num');
    if (tln) tln.textContent = currentLane;

    renderPlayers(state.players);
    renderPins(state.pins);
    renderSpeed(state.last_shot);
    renderTimer(game);
    renderPlayerTurn(state.players, game.current_player_index);
    renderLeader(state.players);
    renderTicker(state.messages);

    // Event banner with dedup
    var eb = state.event_banner;
    if (eb && eb.triggered_at && eb.triggered_at > lastBannerTs) {
      var key = eb.type + '|' + eb.triggered_at;
      if (key !== lastBannerShown) {
        lastBannerTs = eb.triggered_at;
        lastBannerShown = key;
        showBanner(eb.type, eb.payload);
      }
    }
  }

  // ============ CLOCK ============
  function startClock() {
    function tick() {
      var el = $('clock-val');
      if (!el) return;
      var d = new Date();
      el.textContent = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }
    tick();
    setInterval(tick, 30000);
  }

  // ============ HTTP FETCH ============
  function fetchDisplayState(lane) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/display/lane/' + encodeURIComponent(lane), true);
    xhr.timeout = 5000;
    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4) {
        if (xhr.status === 200) {
          try {
            var data = JSON.parse(xhr.responseText);
            render(data);
          } catch (e) {}
        }
      }
    };
    xhr.send();
  }

  // ============ POLLING ============
  function startPolling(lane) {
    if (pollingTimer) return;
    fetchDisplayState(lane);
    pollingTimer = setInterval(function () { fetchDisplayState(lane); }, POLL_INTERVAL_MS);
  }
  function stopPolling() {
    if (pollingTimer) {
      clearInterval(pollingTimer);
      pollingTimer = null;
    }
  }

  // ============ WEBSOCKET ============
  function connectWS(lane) {
    if (wsReconnectTimer) { clearTimeout(wsReconnectTimer); wsReconnectTimer = null; }
    var proto = (location.protocol === 'https:') ? 'wss:' : 'ws:';
    var url = proto + '//' + location.host + '/ws';

    try {
      ws = new WebSocket(url);

      ws.onopen = function () {
        setStatus('online');
        stopPolling();
        try {
          ws.send(JSON.stringify({ type: 'subscribe', lane_id: lane, role: 'display' }));
        } catch (e) {}
        fetchDisplayState(lane);
      };

      ws.onmessage = function (ev) {
        try {
          var msg = JSON.parse(ev.data);
          if (!msg || !msg.type) return;

          if (msg.type === 'DISPLAY_STATE') {
            if (!msg.data || !msg.data.lane_id || String(msg.data.lane_id) === String(lane)) {
              render(msg.data);
            }
          } else if (msg.type === 'GAME_UPDATE' || msg.type === 'SHOT_EVENT' ||
                     msg.type === 'STATUS' || msg.type === 'CAMERA_FAILED' ||
                     msg.type === 'REGISTRY_UPDATE' || msg.type === 'MESSAGE_UPDATE' ||
                     msg.type === 'MESSAGE_CLEAR') {
            fetchDisplayState(lane);
          } else if (msg.type === 'THEME_CHANGE') {
            if (msg.data && msg.data.theme) applyTheme(msg.data.theme);
          }
        } catch (e) {}
      };

      ws.onerror = function () { setStatus('offline'); };

      ws.onclose = function () {
        setStatus('offline');
        startPolling(lane);
        var delay = 1000 + Math.floor(Math.random() * 2000);
        wsReconnectTimer = setTimeout(function () { connectWS(lane); }, delay);
      };
    } catch (e) {
      setStatus('offline');
      startPolling(lane);
    }
  }

  // ============ LANE DETECTION ============
  function getLaneFromUrl() {
    var m = location.search.match(/[?&]lane=([^&]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  }

  function getLaneFromServer() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/tv/whoami', true);
    xhr.timeout = 3000;
    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4 && xhr.status === 200) {
        try {
          var d = JSON.parse(xhr.responseText);
          if (d.lane_id) start(String(d.lane_id));
          else showOverlay('overlay-unbound');
        } catch (e) { showOverlay('overlay-unbound'); }
      } else if (xhr.readyState === 4) {
        showOverlay('overlay-unbound');
      }
    };
    xhr.send();
  }

  // ============ START ============
  function start(lane) {
    currentLane = lane;
    document.getElementById('app').setAttribute('data-lane', lane);

    var cached = loadCache();
    if (cached) render(cached);

    startClock();
    connectWS(lane);
  }

  // ============ INIT ============
  function init() {
    var lane = getLaneFromUrl();
    if (lane) { start(lane); return; }
    getLaneFromServer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
