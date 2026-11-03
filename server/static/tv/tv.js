(function() {
  'use strict';

  var currentLane = null;
  var currentTheme = 'modern-dark';
  var ws = null;
  var reconnectDelay = 1000;
  var pollingTimer = null;
  var clockInterval = null;
  var localState = null;
  var lastBannerTimestamp = 0;
  var bannerTimeout = null;

  function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function getLaneFromUrl() {
    var m = location.search.match(/[?&](lane|lane_id)=([^&]+)/i);
    return m ? decodeURIComponent(m[2]) : null;
  }

  function getLaneFromServer(cb) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/tv/whoami', true);
    xhr.onreadystatechange = function() {
      if (xhr.readyState === 4) {
        if (xhr.status === 200) {
          try {
            var res = JSON.parse(xhr.responseText);
            cb(res.lane_id || null);
          } catch(e) { cb(null); }
        } else {
          cb(null);
        }
      }
    };
    xhr.send();
  }

  function saveCache(state) {
    try {
      if (window.localStorage) {
        localStorage.setItem('bowsys_tv_state_' + currentLane, JSON.stringify({
          state: state,
          ts: Date.now()
        }));
      }
    } catch(e) {}
  }

  function loadCache() {
    try {
      if (!window.localStorage) return null;
      var raw = localStorage.getItem('bowsys_tv_state_' + currentLane);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (Date.now() - obj.ts > 86400000) return null;
      return obj.state;
    } catch(e) { return null; }
  }

  function applyTheme(themeName) {
    if (!themeName || themeName === currentTheme) return;
    currentTheme = themeName;
    var linkEl = document.getElementById('theme-css');
    if (linkEl) {
      linkEl.href = '/tv/themes/' + encodeURIComponent(themeName) + '.css';
    }
  }

  function setStatus(status) {
    var dot = document.getElementById('status-dot');
    var txt = document.getElementById('status-text');
    if (!dot || !txt) return;

    if (status === 'online') {
      dot.className = 'status-dot';
      txt.textContent = 'Live';
    } else if (status === 'offline') {
      dot.className = 'status-dot offline';
      txt.textContent = 'Offline';
    } else {
      dot.className = 'status-dot offline';
      txt.textContent = 'Connecting...';
    }
  }

  function hideAllOverlays() {
    var overlays = ['overlay-free', 'overlay-paused', 'overlay-settlement', 'overlay-unbound'];
    for (var i = 0; i < overlays.length; i++) {
      var el = document.getElementById(overlays[i]);
      if (el) el.className = 'overlay-screen hidden';
    }
  }

  function showOverlay(id) {
    hideAllOverlays();
    var el = document.getElementById(id);
    if (el) el.className = 'overlay-screen';
  }

  function triggerConfetti() {
    var banner = document.getElementById('event-banner');
    if (!banner) return;

    for (var i = 0; i < 18; i++) {
      var conf = document.createElement('div');
      conf.className = 'confetti-particle';
      var colors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#ec4899'];
      conf.style.backgroundColor = colors[i % colors.length];
      conf.style.left = (Math.random() * 90 + 5) + '%';
      conf.style.setProperty('--x-shift', (Math.random() * 120 - 60) + 'px');
      conf.style.animationDelay = (Math.random() * 0.4) + 's';
      banner.appendChild(conf);

      (function(el) {
        setTimeout(function() {
          if (el && el.parentNode) el.parentNode.removeChild(el);
        }, 2200);
      })(conf);
    }
  }

  function showBanner(type, payload) {
    var banner = document.getElementById('event-banner');
    var textEl = document.getElementById('banner-text');
    var iconEl = document.getElementById('banner-icon');
    var subEl = document.getElementById('banner-sub');
    if (!banner || !textEl) return;

    var bannerType = String(type || 'STRIKE').toUpperCase();
    var text = bannerType + '!';
    var icon = '🎳';
    var subText = '';

    if (bannerType === 'STRIKE') {
      text = 'STRIKE!';
      icon = '⭐';
      subText = 'ВСЕ КЕГЛИ СБИТЫ!';
    } else if (bannerType === 'DOUBLE') {
      text = 'DOUBLE!';
      icon = '⭐⭐';
      subText = 'ДВА СТРАЙКА ПОДРЯД!';
    } else if (bannerType === 'SPARE') {
      text = 'SPARE!';
      icon = '✓';
      subText = 'СПЭР С ДВУХ БРОСКОВ!';
    } else if (bannerType === 'SPLIT') {
      text = 'SPLIT!';
      icon = '⚠️';
      subText = 'СЛОЖНЫЙ СПЛИТ!';
    } else if (bannerType === 'TURKEY') {
      text = 'TURKEY!';
      icon = '🦃';
      subText = 'ТРИ СТРАЙКА ПОДРЯД!';
    } else if (bannerType === 'FOUL') {
      text = 'FOUL!';
      icon = '🚫';
      subText = 'ЗАСТУП ЗА ЛИНИЮ!';
    } else if (bannerType === 'GUTTER') {
      text = 'GUTTER';
      icon = '⚪';
      subText = 'ШАР УШЁЛ В ЖЕЛОБ';
    } else if (bannerType === 'MISS') {
      text = 'MISS';
      icon = '❌';
      subText = 'ПРОМАХ';
    } else if (bannerType === 'PERFECT' || bannerType === 'PERFECT_GAME') {
      text = 'PERFECT GAME!';
      icon = '👑';
      subText = '300 ОЧКОВ! ИДЕАЛЬНАЯ ИГРА!';
      triggerConfetti();
    } else if (bannerType === 'SPLIT_PICKUP') {
      text = 'SPLIT PICKED UP!';
      icon = '🎯';
      subText = 'СПЛИТ УСПЕШНО ЗАКРЫТ!';
    }

    if (payload && payload.pins_knocked) {
      subText = 'СБИТО КЕГЛЕЙ: ' + payload.pins_knocked;
    }

    textEl.textContent = text;
    if (iconEl) iconEl.textContent = icon;
    if (subEl) subEl.textContent = subText;

    banner.className = 'event-banner banner-' + bannerType.toLowerCase().replace('_', '-');

    // Reflow trick for triggering transition
    void banner.offsetWidth;
    banner.className += ' show';

    if (bannerTimeout) clearTimeout(bannerTimeout);
    bannerTimeout = setTimeout(function() {
      banner.className = banner.className.replace(' show', '');
    }, 1800);
  }

  function renderSpeed(s) {
    var el = document.getElementById('speed');
    var speedValEl = document.getElementById('speed-val');
    var speedBarEl = document.getElementById('speed-bar');
    var speedSubEl = document.getElementById('speed-sub');
    var speedCardEl = document.getElementById('speed-card');
    var speedMsValEl = document.getElementById('speed-ms-val');

    if (s && s.is_valid && s.speed_kmh > 0) {
      var spdKmh = s.speed_kmh;
      var txt = spdKmh.toFixed(1) + ' км/ч';
      if (el) {
        el.textContent = txt;
        el.className = 'speed ' + (spdKmh > 30 ? 'speed-fast' : spdKmh < 10 ? 'speed-slow' : 'speed-normal');
      }
      if (speedValEl) speedValEl.textContent = spdKmh.toFixed(1);
      if (speedMsValEl) {
        var spdMs = Math.round((spdKmh / 3.6) * 10) / 10;
        speedMsValEl.textContent = '(' + spdMs.toFixed(1) + ' м/с)';
      }
      var barWidth = Math.min(100, Math.max(10, Math.round((spdKmh / 45) * 100)));
      if (speedBarEl) speedBarEl.style.width = barWidth + '%';

      if (speedCardEl) {
        if (spdKmh > 30) {
          speedCardEl.className = 'widget-card speed-card fast-shot';
          if (speedSubEl) speedSubEl.textContent = 'быстрый бросок ⚡';
        } else if (spdKmh < 10) {
          speedCardEl.className = 'widget-card speed-card slow-shot';
          if (speedSubEl) speedSubEl.textContent = 'медленный бросок';
        } else {
          speedCardEl.className = 'widget-card speed-card';
          if (speedSubEl) speedSubEl.textContent = 'нормальная скорость';
        }
      }
    } else {
      if (el) {
        el.textContent = '— —';
        el.className = 'speed speed-none';
      }
      if (speedValEl) speedValEl.textContent = '— —';
      if (speedMsValEl) speedMsValEl.textContent = '';
      if (speedBarEl) speedBarEl.style.width = '0%';
      if (speedSubEl) speedSubEl.textContent = 'скорость не определена';
      if (speedCardEl) speedCardEl.className = 'widget-card speed-card speed-none';
    }
  }

  function render(state) {
    if (!state) return;
    localState = state;
    saveCache(state);

    if (state.theme) {
      applyTheme(state.theme);
    }

    var status = state.game ? (state.game.status || 'busy') : (state.status || 'free');

    if (status === 'free' || !state.game || !state.players || state.players.length === 0) {
      document.getElementById('free-lane-num').textContent = currentLane;
      showOverlay('overlay-free');
      return;
    }

    if (status === 'paused') {
      showOverlay('overlay-paused');
      return;
    }

    if (status === 'settlement') {
      showOverlay('overlay-settlement');
      var box = document.getElementById('final-scores-box');
      if (box && state.players) {
        var h = '';
        for (var i = 0; i < Math.min(state.players.length, 4); i++) {
          var pl = state.players[i];
          h += '<div style="text-align: center;">' +
               '<div style="font-size: 42px; font-weight: 900; color: #ffffff;">' + (pl.total_score || 0) + '</div>' +
               '<div style="font-size: 14px; font-weight: 800; color: #94a3b8; text-transform: uppercase;">' + esc(pl.name) + '</div>' +
               '</div>';
        }
        box.innerHTML = h;
      }
      return;
    }

    hideAllOverlays();

    // Render Club & Lane Info
    if (state.club_name) document.getElementById('club-name').textContent = state.club_name;
    document.getElementById('lane-num').textContent = currentLane;
    if (state.tariff) {
      var modeTxt = 'Стандарт';
      if (state.game && state.game.mode) {
        if (state.game.mode === 'game') modeTxt = 'Игры: ' + state.game.game_count_left;
        else if (state.game.mode.startsWith('mad_')) modeTxt = 'MAD GAME (' + state.game.mode.split('_')[1] + ' фр)';
      }
      document.getElementById('lane-subtitle').textContent = 'Дорожка ' + currentLane + ' • ' + esc(state.tariff.name || modeTxt);
    }

    // Render Timer / Games Left
    var timerBox = document.getElementById('timer-box');
    var timerVal = document.getElementById('timer-val');
    var timerLabel = timerBox ? timerBox.querySelector('.timer-label') : null;

    if (state.game && state.game.mode === 'game') {
      if (timerLabel) timerLabel.textContent = 'Осталось игр';
      if (timerVal) timerVal.textContent = state.game.game_count_left;
      if (timerBox) timerBox.className = 'timer-container' + (state.game.game_count_left === 1 ? ' warning' : '');
    } else {
      if (timerLabel) timerLabel.textContent = 'Осталось времени';
      var timeLeftMin = state.game.time_left_min || 0;
      if (timerVal) {
        var mStr = (timeLeftMin < 10 ? '0' : '') + timeLeftMin;
        timerVal.textContent = mStr + ':00:00';
      }
      if (timerBox) {
        if (timeLeftMin > 0 && timeLeftMin <= 5) {
          timerBox.className = 'timer-container critical';
        } else if (timeLeftMin > 5 && timeLeftMin <= 15) {
          timerBox.className = 'timer-container warning';
        } else {
          timerBox.className = 'timer-container';
        }
      }
    }

    // Players Hierarchy & Leader
    var maxScore = -1;
    var leaderName = '';
    var teamTotal = 0;
    var players = state.players || [];
    var currIdx = (state.game && typeof state.game.current_player_index === 'number') ? state.game.current_player_index : 0;
    var ballInFrame = (state.game && state.game.ball) ? state.game.ball : (state.game && state.game.ball_in_frame) ? state.game.ball_in_frame : 1;

    for (var p = 0; p < players.length; p++) {
      var sc = players[p].total_score || 0;
      teamTotal += sc;
      if (sc > maxScore) {
        maxScore = sc;
        leaderName = players[p].name;
      }
    }

    document.getElementById('total-score-val').textContent = teamTotal;

    // Render Players Score Table
    var tbody = document.getElementById('players-tbody');
    if (tbody) {
      var html = '';
      for (var idx = 0; idx < players.length; idx++) {
        var player = players[idx];
        var isActive = player.is_active || (idx === currIdx);
        var isNext = player.is_next || (players.length > 1 && idx === (currIdx + 1) % players.length);
        var isLeader = (player.name === leaderName && maxScore > 0);

        var rowCls = 'player-row';
        if (isActive) rowCls += ' active';
        else if (isNext) rowCls += ' next';
        else rowCls += ' waiting';

        html += '<tr class="' + rowCls + '">';
        html += '<td class="player-cell">' +
                  '<div class="player-info">' +
                    '<div class="player-num">' + (player.slot !== undefined ? (player.slot + 1) : (idx + 1)) + '</div>' +
                    '<div class="player-name-box">' +
                      '<span class="player-name">' + esc(player.name) + '</span>' +
                      (isLeader ? '<span class="leader-badge">🏆 Лидер</span>' : '') +
                      (isActive ? '<div class="ball-badge ' + (ballInFrame === 1 ? 'ball-1' : ballInFrame === 2 ? 'ball-2' : 'ball-bonus') + '">Бросок ' + ballInFrame + '</div>' : '') +
                    '</div>';

        // Render Player Stickers
        var stickers = player.stickers || [];
        if (stickers.length > 0) {
          html += '<div class="stickers-container">';
          for (var st = 0; st < stickers.length; st++) {
            var stName = stickers[st];
            var stIcon = '⭐';
            if (stName === 'spare') stIcon = '✓';
            else if (stName === 'split') stIcon = '⚠️';
            else if (stName === 'foul') stIcon = '🚫';
            else if (stName === 'turkey') stIcon = '🦃';

            html += '<span class="sticker sticker-' + stName + ' show">' + stIcon + '</span>';
          }
          html += '</div>';
        }

        html +=   '</div>' +
                '</td>';

        // Render 10 Frames
        var frames = player.frames || [];
        for (var f = 0; f < 10; f++) {
          var frame = frames[f] || null;
          html += '<td class="frame-cell"><div class="frame-rolls">';

          if (frame) {
            var rolls = frame.rolls || (Array.isArray(frame) ? frame : []);
            if (rolls.length > 0) {
              if (f < 9) {
                // Frames 1 to 9
                for (var r = 0; r < rolls.length; r++) {
                  var val = rolls[r];
                  if (val === 10 && r === 0) {
                    html += '<span class="roll-val roll-strike">X</span>';
                  } else if (r === 1 && ((rolls[0] || 0) + val === 10)) {
                    html += '<span class="roll-val roll-spare">/</span>';
                  } else {
                    html += '<span class="roll-val">' + (val === 0 ? '-' : val) + '</span>';
                  }
                }
              } else {
                // 10th Frame (Bonus Rolls)
                for (var r10 = 0; r10 < rolls.length; r10++) {
                  var v10 = rolls[r10];
                  if (v10 === 10) {
                    html += '<span class="roll-val roll-strike">X</span>';
                  } else if (r10 === 1 && rolls[0] !== 10 && ((rolls[0] || 0) + v10 === 10)) {
                    html += '<span class="roll-val roll-spare">/</span>';
                  } else if (r10 === 2 && rolls[0] === 10 && rolls[1] !== 10 && ((rolls[1] || 0) + v10 === 10)) {
                    html += '<span class="roll-val roll-spare">/</span>';
                  } else {
                    html += '<span class="roll-val">' + (v10 === 0 ? '-' : v10) + '</span>';
                  }
                }
              }
            } else {
              html += '<span style="opacity:0.2;">—</span>';
            }
          } else {
            html += '<span style="opacity:0.2;">—</span>';
          }

          html += '</div>';
          var fScore = (frame && (frame.score !== undefined && frame.score !== null)) ? frame.score : '';
          html += '<div class="frame-total">' + fScore + '</div>';
          html += '</td>';
        }

        // Total
        html += '<td class="total-cell">' + (player.total_score || 0) + '</td>';
        html += '</tr>';
      }
      tbody.innerHTML = html;
    }

    // Render Active / Next Player Widget
    var currP = players[currIdx] || { name: 'Игрок 1' };
    var nextP = players[(currIdx + 1) % players.length] || { name: '—' };
    document.getElementById('current-player-name').textContent = currP.name;
    document.getElementById('next-player-name').textContent = nextP.name;

    // Pin Deck Diagram with Split Highlight
    var standing = (state.pins && state.pins.standing) ? state.pins.standing : [1,2,3,4,5,6,7,8,9,10];
    var isSplit = false;
    if (standing.length >= 2 && standing.indexOf(1) === -1 && ballInFrame === 2) {
      isSplit = true;
    }

    for (var pinNo = 1; pinNo <= 10; pinNo++) {
      var pinEl = document.getElementById('pin-' + pinNo);
      if (pinEl) {
        var isStand = standing.indexOf(pinNo) !== -1;
        if (isStand) {
          pinEl.className = 'pin-dot standing' + (isSplit ? ' split-pin' : '');
        } else {
          pinEl.className = 'pin-dot fallen';
        }
      }
    }

    var pinsCountEl = document.getElementById('pins-standing-count');
    var pinsSubEl = document.getElementById('pins-knocked-sub');
    if (pinsCountEl) {
      pinsCountEl.textContent = isSplit ? 'СПЛИТ (' + standing.length + ')' : (standing.length + ' СТОИТ');
    }
    if (pinsSubEl) {
      if (standing.length === 0) {
        pinsSubEl.textContent = 'Страйк / Спэр!';
      } else if (isSplit) {
        pinsSubEl.textContent = 'Остались несмежные!';
      } else {
        pinsSubEl.textContent = 'Сбито: ' + (10 - standing.length);
      }
    }

    // Ball Speed Display Section (last-shot)
    var lastShot = state.last_shot || {};
    renderSpeed(lastShot);

    // Render Ticker Messages
    var tickerContentEl = document.getElementById('ticker-content');
    var tickerLaneEl = document.getElementById('ticker-lane-num');
    if (tickerLaneEl) tickerLaneEl.textContent = currentLane;

    if (tickerContentEl) {
      if (state.messages && state.messages.length > 0) {
        var msgHtml = '';
        for (var mIdx = 0; mIdx < state.messages.length; mIdx++) {
          var m = state.messages[mIdx];
          var tagCls = 'ticker-tag-' + (m.severity || 'info');
          msgHtml += '<span style="margin-right: 48px;">' +
                     '<span class="' + tagCls + '">' + esc(String(m.severity || 'info').toUpperCase()) + '</span>' +
                     '<span>' + esc(m.text) + '</span>' +
                     '</span>';
        }
        tickerContentEl.innerHTML = msgHtml + msgHtml;
        tickerContentEl.className = 'ticker-marquee-content animating';
      } else {
        tickerContentEl.innerHTML = '<span>🎳 QubicaAMF Signage v5.1 • Strike Manager Pro • Дорожка ' + esc(currentLane) + '</span>';
        tickerContentEl.className = 'ticker-marquee-content';
      }
    }

    // Event Banner Triggering
    // Support flat (DISPLAY_STATE) and nested (GAME_UPDATE.lane) shapes
    var _eb = state.event_banner || (state.lane && state.lane.event_banner) || null;
    var _ls = lastShot || (state.lane && state.lane.last_shot) || null;
    if (_eb && _eb.triggered_at && _eb.triggered_at > lastBannerTimestamp) {
      lastBannerTimestamp = _eb.triggered_at;
      showBanner(_eb.type, _eb.payload);
    } else if (_ls && _ls.result) {
      var shotRes = String(_ls.result).toUpperCase();
      if (shotRes === 'STRIKE' || shotRes === 'SPARE' || shotRes === 'SPLIT' || shotRes === 'TURKEY' || shotRes === 'FOUL' || shotRes === 'GUTTER' || shotRes === 'PERFECT') {
        var triggerTs = state.updated_at || Date.now();
        if (triggerTs > lastBannerTimestamp) {
          lastBannerTimestamp = triggerTs;
          showBanner(shotRes, { pins_knocked: _ls.pins_knocked });
        }
      }
    }
  }

  function fetchDisplayState(lane) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/display/lane/' + lane, true);
    xhr.onreadystatechange = function() {
      if (xhr.readyState === 4 && xhr.status === 200) {
        try {
          var state = JSON.parse(xhr.responseText);
          render(state);
        } catch(e) {}
      }
    };
    xhr.send();
  }

  function startPolling(lane) {
    if (pollingTimer) return;
    pollingTimer = setInterval(function() {
      fetchDisplayState(lane);
    }, 10000);
  }

  function stopPolling() {
    if (pollingTimer) {
      clearInterval(pollingTimer);
      pollingTimer = null;
    }
  }

  function connectWS(lane) {
    var protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    var wsUrl = protocol + '//' + location.host + '/ws';

    try {
      ws = new WebSocket(wsUrl);

      ws.onopen = function() {
        reconnectDelay = 1000;
        setStatus('online');
        stopPolling();
        ws.send(JSON.stringify({
          type: 'subscribe',
          lane_id: lane,
          role: 'display'
        }));
        fetchDisplayState(lane);
      };

      ws.onmessage = function(ev) {
        try {
          var msg = JSON.parse(ev.data);
          if (!msg) return;

          if (msg.type === 'DISPLAY_STATE' || msg.type === 'GAME_UPDATE') {
            if (!msg.data || !msg.data.lane_id || String(msg.data.lane_id) === String(lane)) {
              render(msg.data.lane_id ? msg.data : (msg.data.lane || msg.data));
            }
          } else if (msg.type === 'SHOT_EVENT' || msg.type === 'STATUS') {
            fetchDisplayState(lane);
          } else if (msg.type === 'THEME_CHANGE') {
            if (msg.data && msg.data.theme) applyTheme(msg.data.theme);
          }
        } catch(e) {}
      };

      ws.onerror = function() {
        setStatus('offline');
      };

      ws.onclose = function() {
        setStatus('offline');
        startPolling(lane);
        scheduleReconnect(lane);
      };
    } catch(e) {
      setStatus('offline');
      startPolling(lane);
      scheduleReconnect(lane);
    }
  }

  function scheduleReconnect(lane) {
    setTimeout(function() {
      reconnectDelay = Math.min(reconnectDelay * 2, 30000);
      connectWS(lane);
    }, reconnectDelay);
  }

  function startClock() {
    function updateClock() {
      var d = new Date();
      var h = d.getHours();
      var m = d.getMinutes();
      var hStr = (h < 10 ? '0' : '') + h;
      var mStr = (m < 10 ? '0' : '') + m;
      var clockEl = document.getElementById('clock-val');
      if (clockEl) clockEl.textContent = hStr + ':' + mStr;
    }
    updateClock();
    clockInterval = setInterval(updateClock, 1000);
  }

  function init() {
    var lane = getLaneFromUrl();
    if (lane) {
      start(lane);
      return;
    }

    getLaneFromServer(function(serverLane) {
      if (serverLane) {
        start(serverLane);
      } else {
        showOverlay('overlay-unbound');
      }
    });
  }

  function start(lane) {
    currentLane = lane;
    document.getElementById('app').setAttribute('data-lane', lane);
    document.getElementById('lane-num').textContent = lane;

    var cached = loadCache();
    if (cached) {
      render(cached);
    }

    connectWS(lane);
    startClock();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
