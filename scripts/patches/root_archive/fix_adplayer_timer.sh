#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/AdPlayer.tsx"
[[ -f "$TV" ]] || { echo "no AdPlayer.tsx"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/adplayer-timer-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

# Переписать AdPlayer.tsx целиком — с useRef для таймера + диагностика
cat > "$TV" <<'TSXEOF'
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Ad = {
  id: string;
  name: string;
  ad_type: "video" | "css_template";
  url: string | null;
  mime: string;
  kind: "video" | "image" | "css";
  duration_sec: number;
  enabled: boolean;
  target: "idle" | "sleep" | "both";
  css_template: { template: string; params: any } | null;
};

type AdsSettings = {
  enabled: boolean;
  showOnIdle: boolean;
  showOnSleep: boolean;
  idleIntervalSec: number;
  sleepIntervalSec: number;
  volume: number;
};

function CssTemplateAd({ ad, onFinish }: { ad: Ad; onFinish: () => void }) {
  const spec: any = ad.css_template || {};
  const p: any = spec.params || {};
  const tpl: string = spec.template || "text_fade";
  const bg = p.bg || "#0a0e1a";
  const fg = p.fg || "#ffffff";
  const durSec = Math.max(3, Number(ad.duration_sec) || 8);
  const [left, setLeft] = useState(durSec);

  useEffect(() => {
    setLeft(durSec);
    const t = setInterval(() => setLeft(v => (v > 0 ? v - 1 : 0)), 1000);
    const end = setTimeout(onFinish, durSec * 1000);
    return () => { clearInterval(t); clearTimeout(end); };
  }, [ad.id, durSec, onFinish]);

  if (tpl === "countdown") {
    return (
      <div className="tv-ad-css tv-ad-css--countdown" style={{ background: bg, color: fg }}>
        <div className="tv-ad-css-subtext">{p.title || ""}</div>
        <div className="tv-ad-css-countdown">{left}</div>
      </div>
    );
  }
  if (tpl === "qr_promo") {
    return (
      <div className="tv-ad-css tv-ad-css--qr" style={{ background: bg, color: fg }}>
        {p.qr_image ? <img src={p.qr_image} alt="QR" className="tv-ad-css-qr" /> : <div className="tv-ad-css-qr-empty">QR</div>}
        <div className="tv-ad-css-text">{p.text || ""}</div>
      </div>
    );
  }
  if (tpl === "logo_kenburns") {
    return (
      <div className="tv-ad-css tv-ad-css--kenburns" style={{ background: bg, color: fg }}>
        {p.logo && <img src={p.logo} alt="" className="tv-ad-css-kenburns-logo" />}
        <div className="tv-ad-css-text">{p.text || ""}</div>
        {p.subtext && <div className="tv-ad-css-subtext">{p.subtext}</div>}
      </div>
    );
  }
  return (
    <div className={`tv-ad-css tv-ad-css--${tpl}`} style={{ background: bg, color: fg }}>
      <div className="tv-ad-css-text">{p.text || ""}</div>
      {p.subtext && <div className="tv-ad-css-subtext">{p.subtext}</div>}
    </div>
  );
}

function ImageTimer({ ms, onFire }: { ms: number; onFire: () => void }) {
  useEffect(() => {
    const t = setTimeout(onFire, ms);
    return () => clearTimeout(t);
  }, [ms, onFire]);
  return null;
}

export function AdPlayer({
  lane, settings, activeThemeId, tvMode,
}: { lane?: any; settings?: any; activeThemeId?: string; tvMode?: string; }) {
  const [ads, setAds] = useState<Ad[]>([]);
  const [adsSettings, setAdsSettings] = useState<AdsSettings>({
    enabled: true, showOnIdle: true, showOnSleep: true,
    idleIntervalSec: 30, sleepIntervalSec: 15, volume: 0,
  });
  const [playing, setPlaying] = useState<Ad | null>(null);
  const [adIndex, setAdIndex] = useState(0);

  // Refs для таймера — не зависят от ре-рендера
  const lastShownAtRef = useRef<number>(Date.now() / 1000);  // последний показ (или старт)
  const adsRef = useRef<Ad[]>([]);
  const settingsRef = useRef<AdsSettings>(adsSettings);
  const playingRef = useRef<Ad | null>(null);
  const adIndexRef = useRef(0);

  // Sync refs
  useEffect(() => { adsRef.current = ads; }, [ads]);
  useEffect(() => { settingsRef.current = adsSettings; }, [adsSettings]);
  useEffect(() => { playingRef.current = playing; }, [playing]);
  useEffect(() => { adIndexRef.current = adIndex; }, [adIndex]);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/ads");
      const j = await r.json();
      const arr = Array.isArray(j.ads) ? j.ads : [];
      setAds(arr);
      if (j.settings) setAdsSettings(prev => ({ ...prev, ...j.settings }));
      console.log('[AdPlayer] loaded', arr.length, 'ads, enabled:', j.settings?.enabled, 'interval:', j.settings?.idleIntervalSec);
    } catch (e: any) {
      console.warn('[AdPlayer] load failed:', e?.message || e);
    }
  }, []);

  useEffect(() => {
    load();
    const iv = setInterval(load, 60000);
    const onUpdate = () => load();
    window.addEventListener("bowsys:ads_update", onUpdate);
    window.addEventListener("bowsys:settings_update", onUpdate);
    return () => {
      clearInterval(iv);
      window.removeEventListener("bowsys:ads_update", onUpdate);
      window.removeEventListener("bowsys:settings_update", onUpdate);
    };
  }, [load]);

  const mode: "idle" | "sleep" | null =
    lane?.status === "free" ? "idle" :
    tvMode === "sleep" ? "sleep" : null;

  const canShow = adsSettings.enabled && mode !== null
    && ((mode === "idle" && adsSettings.showOnIdle) || (mode === "sleep" && adsSettings.showOnSleep));

  // Единственный setInterval на 1 сек — не сбрасывается ре-рендером
  useEffect(() => {
    const tick = setInterval(() => {
      const s = settingsRef.current;
      const a = adsRef.current;
      const nowSec = Date.now() / 1000;

      // Считаем canShow внутри (актуальные lane/tvMode через замыкание)
      const curMode: "idle" | "sleep" | null =
        lane?.status === "free" ? "idle" :
        tvMode === "sleep" ? "sleep" : null;
      const curCan = s.enabled && curMode !== null
        && ((curMode === "idle" && s.showOnIdle) || (curMode === "sleep" && s.showOnSleep));

      // Если игра идёт / режим не idle-sleep — остановить
      if (!curCan) {
        if (playingRef.current) setPlaying(null);
        return;
      }

      // Если уже playing — не показываем следующую
      if (playingRef.current) return;

      // Время показа?
      const delay = curMode === "idle"
        ? Math.max(5, s.idleIntervalSec)
        : Math.max(3, s.sleepIntervalSec);

      const elapsed = nowSec - lastShownAtRef.current;
      if (elapsed < delay) return;

      // Фильтр ads для этого режима
      const list = a.filter(x => x.enabled && (x.target === curMode || x.target === "both"));
      if (list.length === 0) return;

      const idx = adIndexRef.current % list.length;
      const ad = list[idx];
      console.log('[AdPlayer] showing ad:', ad.name, '| elapsed:', Math.floor(elapsed), 's | mode:', curMode);
      setPlaying(ad);
    }, 1000);

    return () => clearInterval(tick);
  }, [lane?.status, tvMode]);  // зависимости — только изменители режима

  const finish = useCallback(() => {
    lastShownAtRef.current = Date.now() / 1000;
    setPlaying(null);
    setAdIndex(i => i + 1);
  }, []);

  // Сброс при смене lane / tvMode
  useEffect(() => {
    setPlaying(null);
    setAdIndex(0);
    lastShownAtRef.current = Date.now() / 1000 - 5;  // через 5 сек можно показать
  }, [lane?.id, tvMode]);

  if (!playing || !canShow) return null;

  let content: React.ReactNode = null;
  let needTimer = false;
  if (playing.ad_type === "css_template" && playing.css_template) {
    content = <CssTemplateAd ad={playing} onFinish={finish} />;
  } else if (playing.kind === "video") {
    content = (
      <video
        key={playing.id}
        src={playing.url || ""}
        autoPlay muted playsInline
        onEnded={finish}
        onError={finish}
        className="tv-ad-video"
      />
    );
  } else if (playing.kind === "image") {
    content = <img src={playing.url || ""} alt={playing.name} className="tv-ad-image" onError={finish} />;
    needTimer = true;
  }

  const card = (
    <div className={`tv-ad-overlay tv-theme-${activeThemeId || "modern-dark"}`}>
      <div className="tv-ad-label" aria-hidden="true">Реклама</div>
      <div className="tv-ad-content">{content}</div>
      {needTimer && <ImageTimer ms={Math.max(3000, (playing.duration_sec || 10) * 1000)} onFire={finish} />}
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}
TSXEOF

echo "  ✅ AdPlayer.tsx переписан: $(wc -l < "$TV") строк"

# Verification
echo ""
echo "── Verification ──"
echo -n "  useRef для timer: "; grep -c 'lastShownAtRef' "$TV"
echo -n "  setInterval 1s:   "; grep -c 'setInterval(() =>' "$TV"
echo -n "  console.log:      "; grep -c 'console.log' "$TV"

# Build
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -30 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/AdPlayer.tsx" "$TV"
    exit 1
fi

python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
