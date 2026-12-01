// TV_SOUNDS_V3 — 41 тема × 4 вариации × 4 качества + reverb + noise + pinAction
type SoundFamily = "synthwave"|"katana"|"turbo"|"oriental"|"tank"|"mario"|"arcade"|"mk"|"industrial"|"royal"|"stadium"|"playful"|"cosmic"|"warm";

const THEME_FAMILY: Record<string, SoundFamily> = {
  "gta6":"synthwave","cyber-neon":"synthwave","neon-night":"synthwave",
  "kill-bill":"katana","jdm":"turbo",
  "japan":"oriental","prince-of-persia":"oriental","zohan":"oriental",
  "wot":"tank","military":"tank",
  "mario":"mario","lego-classic":"mario",
  "pacman":"arcade","retro-8bit":"arcade","minecraft":"arcade",
  "mortal-kombat":"mk",
  "mechanism":"industrial","circuit":"industrial","matrix-green":"industrial",
  "royal-gold":"royal","kuban":"royal","russia":"royal",
  "football":"stadium","handoff":"stadium","pro-league":"stadium",
  "kids-pop":"playful","kids-cartoon":"playful","cartoon-modern":"playful",
  "labubu":"playful","popit":"playful","fixies":"playful","kolobok":"playful","new-year":"playful",
  "cosmic":"cosmic","avatar":"cosmic","ocean":"cosmic",
  "classic-wood":"warm","leather":"warm","paper":"warm","modern-dark":"warm","minimal-light":"warm",
};

const NEG_EVENTS = new Set(["FOUL","GUTTER","MISS","SPLIT","CAMERA_FAILED","PIN_FLYOUT","BOUNCE"]);
const BIG_EVENTS = new Set(["TURKEY","QUAD","FIVE_PLUS","PERFECT","TRIPLE"]);

// Уникальные мотивы для каждой темы (4 вариации win + 4 вариации lose)
const THEME_MOTIFS: Record<string, { win: number[][]; lose: number[][] }> = {
  "zohan":            { win: [[330,440,523,659],[349,494,587,740],[415,523,659,831],[440,554,698,880]], lose: [[330,294,262,220],[349,311,277,247],[294,262,220,196],[262,220,196,165]] },
  "mortal-kombat":    { win: [[220,262,330,440],[247,294,370,494],[262,330,392,523],[294,349,440,587]], lose: [[220,196,165,147],[247,220,196,165],[196,165,147,131],[165,147,131,110]] },
  "gta6":             { win: [[261,329,392,523],[294,370,440,587],[329,415,494,659],[349,440,523,698]], lose: [[261,220,196,165],[294,247,220,185],[220,196,165,147],[196,165,147,131]] },
  "wot":              { win: [[196,262,330,392],[220,294,370,440],[262,330,415,494],[294,370,440,523]], lose: [[196,165,147,131],[220,185,165,147],[165,147,131,110],[147,131,110,98]] },
  "jdm":              { win: [[330,440,554,659],[370,494,622,740],[415,554,698,831],[440,587,740,880]], lose: [[330,277,220,185],[370,311,247,207],[277,220,185,155],[220,185,155,131]] },
  "japan":            { win: [[294,330,440,494],[330,370,494,554],[370,415,554,622],[440,494,659,740]], lose: [[294,262,220,196],[330,294,247,220],[262,220,196,165],[220,196,165,147]] },
  "kill-bill":        { win: [[220,330,440,554],[247,370,494,622],[262,415,554,698],[294,440,587,740]], lose: [[220,185,155,131],[247,207,174,147],[185,155,131,110],[155,131,110,98]] },
  "prince-of-persia": { win: [[294,370,440,587],[330,415,494,659],[370,466,554,740],[440,554,659,880]], lose: [[294,247,207,174],[330,277,233,196],[247,207,174,147],[207,174,147,123]] },
  "mario":            { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
  "pacman":           { win: [[494,659,784,988],[523,698,831,1046],[587,740,880,1175],[659,784,988,1318]], lose: [[494,392,330,262],[523,415,349,277],[392,330,262,220],[330,262,220,185]] },
  "minecraft":        { win: [[370,440,554,659],[415,494,622,740],[440,523,659,784],[494,587,740,880]], lose: [[370,311,262,220],[415,349,294,247],[311,262,220,185],[262,220,185,155]] },
  "football":         { win: [[392,523,659,784],[440,587,740,880],[494,659,784,988],[523,698,831,1046]], lose: [[392,330,277,233],[440,370,311,262],[330,277,233,196],[277,233,196,165]] },
  "kuban":            { win: [[392,494,587,784],[440,554,659,880],[494,622,740,988],[523,659,784,1046]], lose: [[392,330,277,233],[440,370,311,262],[330,277,233,196],[277,233,196,165]] },
  "russia":           { win: [[262,330,392,523],[294,370,440,587],[330,415,494,659],[349,440,523,698]], lose: [[262,220,185,155],[294,247,207,174],[220,185,155,131],[185,155,131,110]] },
  "royal-gold":       { win: [[392,494,587,784],[440,554,659,880],[494,622,740,988],[523,659,784,1046]], lose: [[392,330,277,233],[440,370,311,262],[330,277,233,196],[277,233,196,165]] },
  "cyber-neon":       { win: [[330,440,554,659],[370,494,622,740],[415,554,698,831],[440,587,740,880]], lose: [[330,277,233,196],[370,311,262,220],[277,233,196,165],[233,196,165,139]] },
  "neon-night":       { win: [[294,392,494,587],[330,440,554,659],[370,494,622,740],[415,554,698,831]], lose: [[294,247,207,174],[330,277,233,196],[247,207,174,147],[207,174,147,123]] },
  "matrix-green":     { win: [[330,440,554,659],[370,494,622,740],[415,554,698,831],[440,587,740,880]], lose: [[330,277,233,196],[370,311,262,220],[277,233,196,165],[233,196,165,139]] },
  "retro-8bit":       { win: [[262,330,392,523],[294,370,440,587],[330,415,494,659],[349,440,523,698]], lose: [[262,220,185,155],[294,247,207,174],[220,185,155,131],[185,155,131,110]] },
  "lego-classic":     { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
  "new-year":         { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
  "labubu":           { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
  "popit":            { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
  "ocean":            { win: [[262,330,392,523],[294,370,440,587],[330,415,494,659],[349,440,523,698]], lose: [[262,220,185,155],[294,247,207,174],[220,185,155,131],[185,155,131,110]] },
  "cosmic":           { win: [[261,329,392,523],[294,370,440,587],[329,415,494,659],[349,440,523,698]], lose: [[261,220,185,155],[294,247,207,174],[220,185,155,131],[185,155,131,110]] },
  "avatar":           { win: [[330,440,554,659],[370,494,622,740],[415,554,698,831],[440,587,740,880]], lose: [[330,277,233,196],[370,311,262,220],[277,233,196,165],[233,196,165,139]] },
  "fixies":           { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
  "kolobok":          { win: [[392,494,587,784],[440,554,659,880],[494,622,740,988],[523,659,784,1046]], lose: [[392,330,277,233],[440,370,311,262],[330,277,233,196],[277,233,196,165]] },
  "military":         { win: [[196,262,330,392],[220,294,370,440],[262,330,415,494],[294,370,440,523]], lose: [[196,165,147,131],[220,185,165,147],[165,147,131,110],[147,131,110,98]] },
  "handoff":          { win: [[392,523,659,784],[440,587,740,880],[494,659,784,988],[523,698,831,1046]], lose: [[392,330,277,233],[440,370,311,262],[330,277,233,196],[277,233,196,165]] },
  "pro-league":       { win: [[392,523,659,784],[440,587,740,880],[494,659,784,988],[523,698,831,1046]], lose: [[392,330,277,233],[440,370,311,262],[330,277,233,196],[277,233,196,165]] },
  "classic-wood":     { win: [[330,415,494,659],[370,466,554,740],[415,523,622,831],[440,554,659,880]], lose: [[330,277,233,196],[370,311,262,220],[277,233,196,165],[233,196,165,139]] },
  "leather":          { win: [[294,370,440,587],[330,415,494,659],[370,466,554,740],[415,523,622,831]], lose: [[294,247,207,174],[330,277,233,196],[247,207,174,147],[207,174,147,123]] },
  "paper":            { win: [[392,494,587,784],[440,554,659,880],[494,622,740,988],[523,659,784,1046]], lose: [[392,330,277,233],[440,370,311,262],[330,277,233,196],[277,233,196,165]] },
  "circuit":          { win: [[440,554,659,880],[494,622,740,988],[523,659,784,1046],[587,740,880,1175]], lose: [[440,370,311,262],[494,415,349,294],[370,311,262,220],[311,262,220,185]] },
  "mechanism":        { win: [[220,330,440,554],[247,370,494,622],[262,415,554,698],[294,440,587,740]], lose: [[220,185,155,131],[247,207,174,147],[185,155,131,110],[155,131,110,98]] },
  "modern-dark":      { win: [[440,554,659,880],[494,622,740,988],[523,659,784,1046],[587,740,880,1175]], lose: [[440,370,311,262],[494,415,349,294],[370,311,262,220],[311,262,220,185]] },
  "minimal-light":    { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
  "kids-pop":         { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
  "kids-cartoon":     { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
  "cartoon-modern":   { win: [[523,659,784,1046],[587,740,880,1175],[659,784,988,1318],[784,988,1175,1568]], lose: [[523,440,370,330],[587,494,415,370],[440,370,330,294],[370,330,294,262]] },
};

class TVSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private enabled = true;
  private _volume = 0.55;
  private unlocked = false;
  private _theme = "modern-dark";
  private _quality: 1|2|3|4 = 3;
  private lastVarByKey: Record<string, number> = {};

  private makeReverb(ctx: AudioContext, seconds = 1.5, decay = 3.0): ConvolverNode {
    const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const imp = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = imp.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    const conv = ctx.createConvolver(); conv.buffer = imp; return conv;
  }

  init() {
    if (this.ctx) return this.ctx;
    try {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
    } catch { return null; }
    try {
      if (localStorage.getItem("tv_sound_muted") === "1") this.enabled = false;
      const qSaved = Number(localStorage.getItem("tv_sound_quality"));
      if (qSaved >= 1 && qSaved <= 4) this._quality = qSaved as 1|2|3|4;
    } catch {}
    if (this.ctx) {
      try {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.enabled ? this._volume : 0;
        this.masterGain.connect(this.ctx.destination);
        const conv = this.makeReverb(this.ctx, 1.5, 3.0);
        this.wetGain = this.ctx.createGain();
        this.wetGain.gain.value = 0.16;
        this.masterGain.connect(conv);
        conv.connect(this.wetGain);
        this.wetGain.connect(this.ctx.destination);
      } catch {}
    }
    return this.ctx;
  }

  async unlock() {
    const ctx = this.init(); if (!ctx) return;
    if (ctx.state === "suspended") { try { await ctx.resume(); } catch {} }
    this.unlocked = ctx.state === "running";
  }

  setTheme(themeId?: string) {
    if (!themeId) return; this._theme = themeId;
    if (this.ctx && this.wetGain) {
      const fam = THEME_FAMILY[themeId] || "warm";
      const wet = this._quality < 3 ? 0 : (fam === "royal" || fam === "cosmic" || fam === "stadium" ? 0.24 : 0.12);
      try { this.wetGain.gain.setTargetAtTime(wet, this.ctx.currentTime, 0.05); } catch {}
    }
  }
  get currentTheme() { return this._theme; }
  get isEnabled() { return this.enabled; }
  setEnabled(v: boolean) {
    this.enabled = v;
    try { localStorage.setItem("tv_sound_muted", v ? "0" : "1"); } catch {}
    if (this.ctx && this.masterGain) {
      try { this.masterGain.gain.setTargetAtTime(v ? this._volume : 0, this.ctx.currentTime, 0.015); } catch {}
    }
  }
  setVolume(v: number) {
    this._volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain) {
      try { this.masterGain.gain.setTargetAtTime(this.enabled ? this._volume : 0, this.ctx.currentTime, 0.015); } catch {}
    }
  }
  get quality() { return this._quality; }
  setQuality(q: number) {
    const clamped = Math.max(1, Math.min(4, Math.round(Number(q) || 3))) as 1|2|3|4;
    this._quality = clamped;
    try { localStorage.setItem("tv_sound_quality", String(clamped)); } catch {}
    this.setTheme(this._theme);
  }

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    const ctx = this.init(); if (!ctx) return null;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  private outNode(ctx: AudioContext): AudioNode { return this.masterGain || ctx.destination; }

  private noise(dur: number, when: number, gain: number, filterType: BiquadFilterType, f1: number, f2: number, qVal = 1.2) {
    const ctx = this.ensure(); if (!ctx || this._quality === 1) return;
    if (!this.noiseBuf) {
      const len = ctx.sampleRate;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const flt = ctx.createBiquadFilter(); flt.type = filterType; flt.Q.value = qVal;
    flt.frequency.setValueAtTime(Math.max(30, f1), when);
    flt.frequency.exponentialRampToValueAtTime(Math.max(30, f2), when + dur);
    const g = ctx.createGain();
    const peak = Math.max(0.001, gain * 0.65);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(peak, when + Math.min(0.03, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(flt); flt.connect(g); g.connect(this.outNode(ctx));
    src.start(when); src.stop(when + dur + 0.05);
  }

  private tone(freq: number, dur: number, when: number, type: OscillatorType = "sine", gain = 1) {
    const ctx = this.ensure(); if (!ctx || freq <= 0) return;
    const f = Math.max(30, freq); const q = this._quality; const dest = this.outNode(ctx);
    if (q === 1) {
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.type = "square"; osc.frequency.value = f;
      const d = Math.max(0.04, dur * 0.78);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(Math.max(0.001, gain * 0.65), when + 0.005);
      g.gain.setValueAtTime(Math.max(0.001, gain * 0.65), when + d * 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, when + d);
      osc.connect(g); g.connect(dest); osc.start(when); osc.stop(when + d + 0.03);
      return;
    }
    if (q === 2) {
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.type = type === "sine" ? "triangle" : type; osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain * 0.85), when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      osc.connect(g); g.connect(dest); osc.start(when); osc.stop(when + dur + 0.04);
      return;
    }
    const voices = q === 3
      ? [{ mult:1, detune:0, wave:type, vol:0.75, delay:0 },
         { mult:2, detune:3, wave:"sine" as OscillatorType, vol:0.22, delay:0.005 }]
      : [{ mult:1, detune:-7, wave:type, vol:0.55, delay:0 },
         { mult:1, detune:7, wave:(type==="sawtooth"?"triangle":type) as OscillatorType, vol:0.5, delay:0.006 },
         { mult:0.5, detune:0, wave:"sine" as OscillatorType, vol:0.32, delay:0 },
         { mult:2, detune:5, wave:"sine" as OscillatorType, vol:0.22, delay:0.012 },
         { mult:1, detune:0, wave:"sine" as OscillatorType, vol:0.18, delay:0.11 }];
    for (const v of voices) {
      const vFreq = f * v.mult; if (vFreq < 28 || vFreq > 12000) continue;
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.type = v.wave; osc.frequency.value = vFreq; osc.detune.value = v.detune;
      const startAt = when + v.delay; const vDur = q === 4 ? dur * 1.18 : dur;
      g.gain.setValueAtTime(0.0001, startAt);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain * v.vol), startAt + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + vDur);
      osc.connect(g); g.connect(dest); osc.start(startAt); osc.stop(startAt + vDur + 0.06);
    }
  }

  private slide(from: number, to: number, dur: number, when: number, type: OscillatorType = "sine", gain = 1) {
    const ctx = this.ensure(); if (!ctx) return;
    const osc = ctx.createOscillator(); const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, from), when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g); g.connect(this.outNode(ctx));
    osc.start(when); osc.stop(when + dur + 0.05);
  }

  private thump(when: number, gain = 0.75) {
    this.slide(175, 50, 0.22, when, "sine", gain);
    this.tone(72, 0.16, when, "sine", gain * 0.5);
  }

  private t(): number | null { const c = this.ensure(); return c ? c.currentTime : null; }

  private nextVariant(themeId: string, eventType: string, hint = 0): number {
    const key = `${themeId}:${eventType}`;
    const prev = this.lastVarByKey[key];
    let v = ((hint % 4) + 4) % 4;
    if (prev !== undefined && prev === v) v = (prev + 1) % 4;
    this.lastVarByKey[key] = v;
    return v;
  }

  // ─── Welcome melody (4.5–7.5s per theme) ───
  welcome(themeId?: string) {
    const tid = themeId || this._theme || "modern-dark";
    this._theme = tid;
    const t = this.t(); if (t === null) return;
    const motifs = THEME_MOTIFS[tid];
    const fam = THEME_FAMILY[tid] || "warm";
    const w: OscillatorType = (fam === "mario" || fam === "arcade") ? "square" : (fam === "synthwave" || fam === "mk" || fam === "oriental") ? "sawtooth" : "triangle";
    if (motifs) {
      const seq = [
        ...motifs.win[0],
        ...motifs.win[1],
        ...motifs.win[2],
        motifs.win[3][0],
        motifs.win[3][2],
        motifs.win[3][3],
      ];
      seq.forEach((f, i) => {
        const isLast = i === seq.length - 1;
        this.tone(f, isLast ? 0.65 : 0.28, t + i * 0.28, w, isLast ? 0.56 : 0.46);
        if (this._quality >= 2 && i % 2 === 0) {
          this.tone(f / 2, isLast ? 0.75 : 0.36, t + i * 0.28, "sine", 0.30);
        }
      });
      if (this._quality >= 2) {
        if (fam === "turbo") this.noise(0.55, t + 0.1, 0.32, "bandpass", 600, 2600, 2.0);
        else if (fam === "katana") this.noise(0.32, t + 0.05, 0.38, "highpass", 2800, 700, 1.5);
        else if (fam === "stadium") this.noise(1.8, t + 0.2, 0.26, "bandpass", 420, 760, 0.8);
      }
      this.thump(t + seq.length * 0.28 * 0.88, 0.90);
    } else {
      [440, 554, 659, 880, 659, 554, 494, 659, 880, 1109].forEach((f, i) => {
        this.tone(f, 0.38, t + i * 0.34, "triangle", 0.48);
        if (this._quality >= 2 && i % 2 === 0) this.tone(f / 2, 0.42, t + i * 0.34, "sine", 0.28);
      });
      this.thump(t + 3.4, 0.85);
    }
  }
  gameStart(themeId?: string) { this.welcome(themeId); }

  // ─── Event sounds (4 variants × theme × quality) ───
  event(type: string, variantIndex = 0, themeId?: string) {
    const tid = themeId || this._theme || "modern-dark";
    const t = this.t(); if (t === null) return;
    const v = this.nextVariant(tid, type, variantIndex);
    const neg = NEG_EVENTS.has(type);
    const big = BIG_EVENTS.has(type);
    const spare = type === "SPARE";
    const pitchMul = type === "PERFECT" ? 1.25 : big ? 1.12 : spare ? 0.94 : 1.0;
    const motifs = THEME_MOTIFS[tid];
    const pool = neg ? motifs?.lose : motifs?.win;
    const notes = pool ? pool[v % pool.length] : [440, 554, 659, 880];

    if (neg) {
      this.thump(t, 0.7);
      notes.forEach((f, i) => this.tone(f * pitchMul, 0.18, t + i * 0.09, "triangle", 0.4));
      return;
    }

    // Pin action noise for non-arcade themes
    const fam = THEME_FAMILY[tid] || "warm";
    if (fam !== "mario" && fam !== "arcade" && this._quality >= 2) {
      this.noise(0.18, t, 0.35, "bandpass", 1400, 420, 1.5);
    }

    notes.forEach((f, i) => {
      this.tone(f * pitchMul, big ? 0.22 : 0.16, t + i * (big ? 0.1 : 0.085), fam === "synthwave" ? "sawtooth" : fam === "mk" ? "sawtooth" : "triangle", big ? 0.55 : 0.45);
      if (this._quality >= 3 && i % 2 === 0) {
        this.tone(f * pitchMul / 2, (big ? 0.22 : 0.16) * 1.35, t + i * (big ? 0.1 : 0.085), "sine", 0.28);
      }
    });

    if (big) this.thump(t + notes.length * 0.1 * 0.8, 0.9);
  }

  // ─── Bowling acoustic layers ───
  ballRoll(durationSec = 1.4) {
    const t = this.t(); if (t === null) return;
    this.noise(durationSec, t, 0.28, "lowpass", 190, 120, 0.9);
    this.slide(95, 78, durationSec, t, "sine", 0.16);
  }

  pinAction(pinsDown = 10, startTime?: number) {
    const t = startTime ?? this.t(); if (t === null) return;
    const count = Math.max(2, Math.min(5, Math.ceil(pinsDown / 2)));
    this.noise(0.18, t, 0.45, "bandpass", 1400, 420, 1.5);
    for (let i = 0; i < count; i++) {
      const at = t + i * 0.045;
      const pitch = 780 + ((i * 237) % 520);
      this.tone(pitch, 0.06, at, "triangle", 0.34);
      this.noise(0.065, at, 0.26, "highpass", 1800, 900, 1.0);
    }
  }

  countdown() {
    const t = this.t(); if (t === null) return;
    [523, 523, 523, 1046].forEach((f, i) => {
      this.tone(f, i === 3 ? 0.32 : 0.14, t + i * 0.55, "triangle", i === 3 ? 0.6 : 0.45);
    });
  }

  turnChange(themeId?: string) {
    const tid = themeId || this._theme || "modern-dark";
    const t = this.t(); if (t === null) return;
    const motifs = THEME_MOTIFS[tid];
    const notes = motifs?.win?.[0] || [587, 880];
    this.tone(notes[0] || 587, 0.08, t, "triangle", 0.34);
    this.tone(notes[1] || 880, 0.12, t + 0.08, "triangle", 0.36);
  }

  gameOver(themeId?: string) {
    const tid = themeId || this._theme || "modern-dark";
    const t = this.t(); if (t === null) return;
    const motifs = THEME_MOTIFS[tid];
    const notes = motifs?.win?.[3] || [392, 494, 587, 784, 988, 1175];
    notes.forEach((f, i) => {
      this.tone(f, 0.28, t + i * 0.15, "triangle", 0.48);
      if (this._quality >= 3) this.tone(f / 2, 0.34, t + i * 0.15, "sine", 0.28);
    });
  }

  tvMessage(kind = "info") {
    const t = this.t(); if (t === null) return;
    if (kind === "urgent" || kind === "warning") {
      [880, 659, 880, 1175].forEach((f, i) => {
        this.tone(f, 0.14, t + i * 0.14, "sawtooth", 0.46);
      });
    } else if (kind === "celebrate") {
      [523, 659, 784, 1046, 1318].forEach((f, i) => {
        this.tone(f, 0.2, t + i * 0.11, "triangle", 0.48);
      });
    } else {
      this.tone(587, 0.11, t, "triangle", 0.38);
      this.tone(880, 0.18, t + 0.11, "triangle", 0.42);
    }
  }
}

export const tvSounds = new TVSoundEngine();
