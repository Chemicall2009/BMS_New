// ADS_MODULE_V2: forceAd в корне + громкость видео из настроек
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Ad = {
  id: string;
  name: string;
  ad_type: "video" | "css_template" | "html";
  url: string | null;
  raw_url?: string | null;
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
    const t = setInterval(() => setLeft((v) => (v > 0 ? v - 1 : 0)), 1000);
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
}: {
  lane?: any;
  settings?: any;
  activeThemeId?: string;
  tvMode?: string;
}) {
  const [ads, setAds] = useState<Ad[]>([]);
  const [adsSettings, setAdsSettings] = useState<AdsSettings>({
    enabled: true, showOnIdle: true, showOnSleep: true,
    idleIntervalSec: 30, sleepIntervalSec: 15, volume: 0,
  });
  const [playing, setPlaying] = useState<Ad | null>(null);
  const [adIndex, setAdIndex] = useState(0);

  const lastShownAtRef = useRef<number>(Date.now() / 1000);
  const adsRef = useRef<Ad[]>([]);
  const settingsRef = useRef<AdsSettings>(adsSettings);
  const playingRef = useRef<Ad | null>(null);
  const adIndexRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => { adsRef.current = ads; }, [ads]);
  useEffect(() => { settingsRef.current = adsSettings; }, [adsSettings]);
  useEffect(() => { playingRef.current = playing; }, [playing]);
  useEffect(() => { adIndexRef.current = adIndex; }, [adIndex]);

  // Ручной показ по команде из админки (bowsys:forceAd) — в КОРНЕ компонента
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail || {};
      const rawUrl = detail.rawUrl as string | undefined;
      const fileUrl = detail.url as string | undefined;
      if (!rawUrl && !fileUrl) return;
      const durMs = Math.max(3000, Number(detail.durationMs || 10000));
      const forcedId = "__force__" + Date.now();
      const isVid = detail.ad_type === "video" || detail.kind === "video" || (!rawUrl && Boolean(fileUrl));
      const forced: any = {
        id: forcedId,
        name: detail.name || "Ручной показ",
        ad_type: isVid ? "video" : "html",
        kind: isVid ? (detail.kind || "video") : "html",
        url: fileUrl || null,
        raw_url: rawUrl || null,
        duration_sec: Math.round(durMs / 1000),
        target: "both",
        enabled: true,
      };
      setPlaying(forced);
      setTimeout(() => {
        setPlaying((cur: any) => (cur?.id === forcedId ? null : cur));
      }, durMs);
    };
    window.addEventListener("bowsys:forceAd", handler);
    return () => window.removeEventListener("bowsys:forceAd", handler);
  }, []);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/ads");
      const j = await r.json();
      const arr = Array.isArray(j.ads) ? j.ads : [];
      setAds(arr);
      if (j.settings) setAdsSettings((prev) => ({ ...prev, ...j.settings }));
      if (!(window as any).__adPlayerLogged) {
        (window as any).__adPlayerLogged = true;
        console.log("[AdPlayer] loaded", arr.length, "ads");
      }
    } catch (e: any) {
      console.warn("[AdPlayer] load failed:", e?.message || e);
    }
  }, []);

  useEffect(() => {
    load();
    const iv = setInterval(load, 15000);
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
    lane?.status === "free" ? "idle"
    : lane?.status === "time_expired" || lane?.status === "finished" ? "idle"
    : tvMode === "sleep" ? "sleep"
    : null;

  const isForced = Boolean(playing?.id?.startsWith("__force__"));
  const canShow =
    isForced ||
    (adsSettings.enabled && mode !== null &&
      ((mode === "idle" && adsSettings.showOnIdle) || (mode === "sleep" && adsSettings.showOnSleep)));

  useEffect(() => {
    const tick = setInterval(() => {
      const s = settingsRef.current;
      const a = adsRef.current;
      const nowSec = Date.now() / 1000;
      if (playingRef.current?.id?.startsWith("__force__")) return;

      const curMode: "idle" | "sleep" | null =
        lane?.status === "free" ? "idle"
        : lane?.status === "time_expired" || lane?.status === "finished" ? "idle"
        : tvMode === "sleep" ? "sleep"
        : null;
      const curCan = s.enabled && curMode !== null &&
        ((curMode === "idle" && s.showOnIdle) || (curMode === "sleep" && s.showOnSleep));

      if (!curCan) {
        if (playingRef.current) setPlaying(null);
        return;
      }
      if (playingRef.current) return;

      const delay = curMode === "idle" ? Math.max(5, s.idleIntervalSec) : Math.max(3, s.sleepIntervalSec);
      if (nowSec - lastShownAtRef.current < delay) return;

      const list = a.filter((x) => x.enabled && (x.target === curMode || x.target === "both"));
      if (list.length === 0) return;
      const idx = adIndexRef.current % list.length;
      setPlaying(list[idx]);
    }, 1000);
    return () => clearInterval(tick);
  }, [lane?.status, tvMode]);

  const finish = useCallback(() => {
    lastShownAtRef.current = Date.now() / 1000;
    setPlaying(null);
    setAdIndex((i) => i + 1);
  }, []);

  useEffect(() => {
    setPlaying((cur) => (cur?.id?.startsWith("__force__") ? cur : null));
    setAdIndex(0);
    lastShownAtRef.current = Date.now() / 1000 - 5;
  }, [lane?.id, tvMode]);

  // Громкость видео из настроек
  useEffect(() => {
    if (videoRef.current) {
      const vol = Math.max(0, Math.min(100, Number(adsSettings.volume || 0))) / 100;
      videoRef.current.volume = vol;
      videoRef.current.muted = vol === 0;
    }
  }, [playing, adsSettings.volume]);

  const stableIframeSrc = React.useMemo(() => {
    const rawUrl = (playing as any)?.raw_url;
    if (!rawUrl || !playing?.id) return "";
    return `${rawUrl}${rawUrl.includes("?") ? "&" : "?"}play=${encodeURIComponent(playing.id)}_${Math.floor(Date.now() / 1000)}`;
  }, [playing?.id, (playing as any)?.raw_url]);

  if (!playing || !canShow) return null;

  let content: React.ReactNode = null;
  let needTimer = false;
  if (playing.ad_type === "css_template" && playing.css_template) {
    content = <CssTemplateAd ad={playing} onFinish={finish} />;
  } else if (playing.ad_type === "html") {
    const rawUrl = (playing as any).raw_url;
    const durMs = Math.max(3000, (playing.duration_sec || 10) * 1000);
    content = stableIframeSrc ? (
      <>
        <iframe
          key={playing.id}
          src={stableIframeSrc}
          className="tv-ad-html-frame"
          sandbox="allow-scripts"
          title={playing.name}
        />
        <ImageTimer ms={durMs} onFire={finish} />
      </>
    ) : null;
  } else if (playing.kind === "video") {
    const soundOn = (adsSettings as any)?.videoSoundEnabled !== undefined
      ? Boolean((adsSettings as any).videoSoundEnabled)
      : Number(adsSettings.volume || 0) > 0;
    const vol = soundOn ? Math.max(0.05, Math.min(1, Number(adsSettings.volume || 75) / 100)) : 0;
    content = (
      <video
        ref={(el) => {
          videoRef.current = el;
          if (el) {
            el.volume = vol;
            el.muted = !soundOn;
            const pr = el.play();
            if (pr && typeof pr.catch === "function") {
              pr.catch(() => {
                el.muted = true;
                el.play().catch(() => {});
              });
            }
          }
        }}
        key={playing.id}
        src={playing.url || ""}
        poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        preload="auto"
        autoPlay
        muted={!soundOn}
        playsInline
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        onPlaying={(e) => {
          e.currentTarget.style.opacity = "1";
        }}
        onEnded={finish}
        onError={finish}
        style={{ opacity: 0, transition: "opacity 0.28s ease-out" }}
        className="tv-ad-video"
      />
    );
  } else if (playing.kind === "image") {
    content = <img src={playing.url || ""} alt={playing.name} className="tv-ad-image" onError={finish} />;
    needTimer = true;
  }

  const card = (
    <div className={`tv-ad-overlay tv-theme-${activeThemeId || "modern-dark"}`}>
      <div className="tv-ad-label">{isForced ? `Показ: ${playing.name}` : "Реклама"}</div>
      {content}
      {needTimer && <ImageTimer ms={Math.max(3000, (playing.duration_sec || 10) * 1000)} onFire={finish} />}
    </div>
  );
  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}
