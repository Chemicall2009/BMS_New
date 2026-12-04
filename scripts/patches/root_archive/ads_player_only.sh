#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
[[ -f "$TV" ]] && [[ -f "$CSS" ]] || { echo "no files"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ads-player-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. AdPlayer.tsx (создать файл)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. AdPlayer.tsx ──"

cat > src/modules/TvPanel/AdPlayer.tsx <<'TSXEOF'
import React, { useCallback, useEffect, useState } from "react";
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
  // text_fade / text_slide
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

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/ads");
      const j = await r.json();
      setAds(Array.isArray(j.ads) ? j.ads : []);
      if (j.settings) setAdsSettings(prev => ({ ...prev, ...j.settings }));
    } catch {}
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

  const enabledAds = ads.filter(a => a.enabled && (a.target === mode || a.target === "both"));

  // Планировщик: если не playing — таймер, по истечении — playing
  useEffect(() => {
    if (!canShow || playing) return;
    if (enabledAds.length === 0) return;
    const delay = mode === "idle"
      ? Math.max(10, adsSettings.idleIntervalSec)
      : Math.max(5, adsSettings.sleepIntervalSec);
    const t = setTimeout(() => {
      setPlaying(enabledAds[adIndex % enabledAds.length]);
    }, delay * 1000);
    return () => clearTimeout(t);
  }, [canShow, mode, playing, adIndex, enabledAds.length, adsSettings.idleIntervalSec, adsSettings.sleepIntervalSec]);

  // Остановить рекламу, если дорожка стала busy
  useEffect(() => {
    if (mode === null && playing) setPlaying(null);
  }, [mode, playing]);

  // Сброс при смене lane / tvMode
  useEffect(() => {
    setPlaying(null);
    setAdIndex(0);
  }, [lane?.id, tvMode]);

  const finish = useCallback(() => {
    setPlaying(null);
    setAdIndex(i => i + 1);
  }, []);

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
echo "  ✅ AdPlayer.tsx создан ($(wc -l < src/modules/TvPanel/AdPlayer.tsx) строк)"

# ═══════════════════════════════════════════════════════════
# 2. Подключить AdPlayer в TvPanel.tsx
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. Wiring в TvPanel ──"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

# 2a. Import
if 'from "./AdPlayer"' not in src:
    m = re.search(r'^import[^\n]+\n', src, re.MULTILINE)
    if not m:
        print("  [FAIL] import anchor"); sys.exit(2)
    src = src[:m.end()] + 'import { AdPlayer } from "./AdPlayer";\n' + src[m.end():]
    print("  [2a] import AdPlayer добавлен")

# 2b. Render — перед ПОСЛЕДНИМ </main>
if '<AdPlayer' not in src:
    positions = [m.start() for m in re.finditer(r'</main>', src)]
    if not positions:
        print("  [FAIL] </main> не найден"); sys.exit(3)
    last_main = positions[-1]
    render = '\n        <AdPlayer lane={lane} settings={settings} activeThemeId={activeThemeId} tvMode={tvMode} />\n'
    src = src[:last_main] + render + src[last_main:]
    print(f"  [2b] <AdPlayer> вставлен перед </main> (позиция {last_main})")

# 2c. WS events → window events (для reload AdPlayer)
if 'bowsys:ads_update' not in src:
    # Найти case SETTINGS_UPDATE
    m = re.search(r'(case\s+["\']SETTINGS_UPDATE["\']:\s*\n)', src)
    if m:
        insert = '          try { window.dispatchEvent(new CustomEvent("bowsys:settings_update")); } catch {}\n'
        src = src[:m.end()] + insert + src[m.end():]
        print("  [2c] SETTINGS_UPDATE → window event")
    # Добавить case ADS_UPDATE перед SETTINGS_UPDATE
    if 'case "ADS_UPDATE"' not in src:
        m2 = re.search(r'(case\s+["\']SETTINGS_UPDATE["\']:\s*\n)', src)
        if m2:
            insert2 = (
                '          case "ADS_UPDATE":\n'
                '            try { window.dispatchEvent(new CustomEvent("bowsys:ads_update")); } catch {}\n'
                '            break;\n'
            )
            src = src[:m2.start()] + insert2 + src[m2.start():]
            print("  [2d] case ADS_UPDATE → window event")

p.write_text(src)
print("  [OK] TvPanel.tsx written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 3. CSS
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. CSS ──"

CSS="$CSS" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

if '.tv-ad-overlay' in src:
    print("  [skip] уже есть")
else:
    css = '''

/* ══════ Ads overlay on TV ══════ */
.tv-ad-overlay {
  position: fixed;
  inset: 0;
  z-index: 140;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  animation: tv-ad-fade-in 0.4s ease-out;
}
@keyframes tv-ad-fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.tv-ad-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tv-ad-label {
  position: absolute;
  top: 24px;
  right: 24px;
  z-index: 150;
  padding: 6px 14px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.55);
  color: rgba(255, 255, 255, 0.85);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  backdrop-filter: blur(4px);
  pointer-events: none;
}

.tv-ad-video,
.tv-ad-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
}

/* ─── CSS Templates ─── */
.tv-ad-css {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5vh 8vw;
  text-align: center;
  box-sizing: border-box;
  gap: 2vh;
}
.tv-ad-css-text {
  font-size: clamp(56px, 10vw, 180px);
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.05;
  text-shadow: 0 4px 20px rgba(0,0,0,0.5);
  word-break: break-word;
}
.tv-ad-css-subtext {
  font-size: clamp(22px, 3.2vw, 48px);
  font-weight: 700;
  opacity: 0.92;
  text-shadow: 0 2px 12px rgba(0,0,0,0.4);
}

/* text_fade */
.tv-ad-css--text_fade .tv-ad-css-text {
  animation: tv-ad-text-fade 1.2s ease-out;
}
@keyframes tv-ad-text-fade {
  0%   { opacity: 0; transform: translateY(20px); }
  30%  { opacity: 1; transform: translateY(0); }
  80%  { opacity: 1; }
  100% { opacity: 0.9; }
}

/* text_slide */
.tv-ad-css--text_slide .tv-ad-css-text {
  animation: tv-ad-slide-in 0.9s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes tv-ad-slide-in {
  0%   { transform: translateX(-110%); }
  100% { transform: translateX(0); }
}

/* countdown */
.tv-ad-css-countdown {
  font-size: clamp(140px, 24vw, 440px);
  font-weight: 900;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 8px 32px rgba(0,0,0,0.6);
  animation: tv-ad-countdown-pulse 1s ease-in-out infinite;
}
@keyframes tv-ad-countdown-pulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.06); }
}

/* qr_promo */
.tv-ad-css-qr {
  display: block;
  width: clamp(220px, 24vw, 420px);
  height: auto;
  background: #fff;
  padding: 16px;
  border-radius: 16px;
  box-shadow: 0 8px 40px rgba(0,0,0,0.4);
}
.tv-ad-css-qr-empty {
  width: clamp(220px, 24vw, 420px);
  height: clamp(220px, 24vw, 420px);
  background: repeating-linear-gradient(45deg, #eee, #eee 10px, #ddd 10px, #ddd 20px);
  color: #999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 56px;
  font-weight: 900;
  border-radius: 16px;
}
.tv-ad-css--qr .tv-ad-css-text {
  font-size: clamp(28px, 4vw, 64px);
}

/* logo_kenburns */
.tv-ad-css-kenburns-logo {
  max-height: 38vh;
  max-width: 55vw;
  object-fit: contain;
  animation: tv-ad-kenburns 10s ease-in-out infinite alternate;
  filter: drop-shadow(0 8px 32px rgba(0,0,0,0.5));
}
@keyframes tv-ad-kenburns {
  0%   { transform: scale(1) rotate(-1deg); }
  100% { transform: scale(1.12) rotate(1deg); }
}

/* Quality gates */
.tv-q1 .tv-ad-video { display: none; }

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  .tv-ad-overlay, .tv-ad-css-text, .tv-ad-css-countdown, .tv-ad-css-kenburns-logo {
    animation: none !important;
  }
}
'''
    p.write_text(src + css)
    print("  ✅ CSS добавлен")
PY

# ═══════════════════════════════════════════════════════════
# 4. Verification
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  AdPlayer.tsx:                 "; wc -l < src/modules/TvPanel/AdPlayer.tsx
echo -n "  import в TvPanel:             "; grep -c 'from "./AdPlayer"' "$TV"
echo -n "  <AdPlayer> в TvPanel:         "; grep -c '<AdPlayer' "$TV"
echo -n "  bowsys:ads_update в TvPanel:  "; grep -c 'bowsys:ads_update' "$TV"
echo -n "  CSS .tv-ad-overlay:           "; grep -c '.tv-ad-overlay' "$CSS"

# ═══════════════════════════════════════════════════════════
# 5. Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    NEW_SIZE=$(wc -c < "dist/assets/index-$NEW_HASH.js")
    echo "  ✓ New hash: $NEW_HASH"
    echo "  ✓ Size: $NEW_SIZE bytes"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    rm -f src/modules/TvPanel/AdPlayer.tsx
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
