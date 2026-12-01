/**
 * TV SOUND ENGINE V5.2 ULTRA — Bowling Lane Sound System
 * 41 тема × 4 вариации × 4 уровня качества
 * Q4 Ultra: стерео-хорус ±9¢ + октавный shimmer + filter sweep + sub-bass + реверберация
 */

type NoteEvent = [freq: number, startSec: number, durSec: number, vel?: number];
type FxStyle = "mario_coin"|"zohan_disco"|"vice_synth"|"katana_taiko"|"jdm_turbo"|
  "mk_gong"|"pacman_waka"|"tank_cannon"|"persia_sands"|"japan_koto"|
  "craft_xp"|"stadium_horn"|"royal_brass"|"cosmic_pad"|"cartoon_boing"|
  "bubble_pop"|"gear_click"|"sleigh_bell"|"arcade_fanfare"|"wood_knock"|
  "crystal_chime"|"laser_zap"|"matrix_blip"|"radar_ping"|"crowd_roar";
type RhythmStyle = "arcade"|"disco"|"synth"|"action"|"oriental"|"royal"|"playful"|"warm";
type SoundQuality = 1|2|3|4;

interface ThemeProfile {
  leadWave: OscillatorType; subWave: OscillatorType; fx: FxStyle;
  reverbMix: number; scale: number[]; rhythmStyle: RhythmStyle;
}

const NEG_EVENTS = new Set(["FOUL","GUTTER","MISS","SPLIT","CAMERA_FAILED","PIN_FLYOUT","BOUNCE"]);
const BIG_EVENTS = new Set(["TURKEY","QUAD","FIVE_PLUS","PERFECT","TRIPLE"]);

const PROFILES: Record<string, ThemeProfile> = {
  "mario":            { leadWave:"square",   subWave:"triangle", fx:"mario_coin",     reverbMix:0.12, rhythmStyle:"arcade",   scale:[523,659,784,1047,1319,1568,2093,2637] },
  "pacman":           { leadWave:"triangle", subWave:"square",   fx:"pacman_waka",    reverbMix:0.10, rhythmStyle:"arcade",   scale:[494,523,622,659,740,784,988,1046] },
  "zohan":            { leadWave:"sawtooth", subWave:"sine",     fx:"zohan_disco",    reverbMix:0.24, rhythmStyle:"disco",    scale:[330,349,415,440,494,523,622,659] },
  "kill-bill":        { leadWave:"sawtooth", subWave:"triangle", fx:"katana_taiko",   reverbMix:0.26, rhythmStyle:"action",   scale:[247,262,294,330,392,440,494,587] },
  "gta6":             { leadWave:"sawtooth", subWave:"sine",     fx:"vice_synth",     reverbMix:0.30, rhythmStyle:"synth",    scale:[261,329,392,523,659,784,988,1175] },
  "mortal-kombat":    { leadWave:"sawtooth", subWave:"sawtooth", fx:"mk_gong",        reverbMix:0.25, rhythmStyle:"action",   scale:[220,247,262,294,330,349,392,440] },
  "wot":              { leadWave:"square",   subWave:"sawtooth", fx:"tank_cannon",    reverbMix:0.20, rhythmStyle:"action",   scale:[196,262,330,392,440,523,659,784] },
  "military":         { leadWave:"triangle", subWave:"sine",     fx:"tank_cannon",    reverbMix:0.16, rhythmStyle:"action",   scale:[262,330,349,392,440,523,659,698] },
  "jdm":              { leadWave:"sawtooth", subWave:"sawtooth", fx:"jdm_turbo",      reverbMix:0.18, rhythmStyle:"synth",    scale:[330,440,554,659,740,880,988,1109] },
  "japan":            { leadWave:"sine",     subWave:"sine",     fx:"japan_koto",     reverbMix:0.22, rhythmStyle:"oriental", scale:[294,330,349,440,494,587,659,740] },
  "prince-of-persia": { leadWave:"sine",     subWave:"triangle", fx:"persia_sands",   reverbMix:0.24, rhythmStyle:"oriental", scale:[294,311,370,392,440,466,587,740] },
  "minecraft":        { leadWave:"sine",     subWave:"triangle", fx:"craft_xp",       reverbMix:0.16, rhythmStyle:"playful",  scale:[370,440,554,659,740,880,988,1109] },
  "football":         { leadWave:"triangle", subWave:"sine",     fx:"stadium_horn",   reverbMix:0.22, rhythmStyle:"royal",    scale:[392,523,659,784,880,1047,1175,1319] },
  "handoff":          { leadWave:"sawtooth", subWave:"triangle", fx:"stadium_horn",   reverbMix:0.18, rhythmStyle:"royal",    scale:[440,554,659,880,988,1109,1319,1480] },
  "pro-league":       { leadWave:"triangle", subWave:"sine",     fx:"stadium_horn",   reverbMix:0.20, rhythmStyle:"royal",    scale:[330,440,587,659,784,880,988,1175] },
  "kuban":            { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.18, rhythmStyle:"disco",    scale:[392,494,587,659,784,880,988,1175] },
  "russia":           { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.20, rhythmStyle:"royal",    scale:[262,330,349,392,440,494,523,659] },
  "royal-gold":       { leadWave:"triangle", subWave:"sine",     fx:"royal_brass",    reverbMix:0.26, rhythmStyle:"royal",    scale:[392,494,587,784,988,1175,1319,1568] },
  "cyber-neon":       { leadWave:"sawtooth", subWave:"sine",     fx:"laser_zap",      reverbMix:0.22, rhythmStyle:"synth",    scale:[330,392,494,659,784,988,1175,1318] },
  "neon-night":       { leadWave:"triangle", subWave:"sine",     fx:"vice_synth",     reverbMix:0.20, rhythmStyle:"disco",    scale:[294,330,440,587,740,880,988,1175] },
  "matrix-green":     { leadWave:"sawtooth", subWave:"sine",     fx:"matrix_blip",    reverbMix:0.14, rhythmStyle:"synth",    scale:[220,262,330,392,440,523,659,784] },
  "cosmic":           { leadWave:"sine",     subWave:"sine",     fx:"cosmic_pad",     reverbMix:0.28, rhythmStyle:"warm",     scale:[261,330,440,523,659,784,988,1318] },
  "avatar":           { leadWave:"sine",     subWave:"triangle", fx:"cosmic_pad",     reverbMix:0.26, rhythmStyle:"oriental", scale:[330,370,494,659,740,880,988,1175] },
  "ocean":            { leadWave:"sine",     subWave:"sine",     fx:"bubble_pop",     reverbMix:0.24, rhythmStyle:"warm",     scale:[262,330,392,494,587,659,784,988] },
  "fixies":           { leadWave:"square",   subWave:"triangle", fx:"gear_click",     reverbMix:0.12, rhythmStyle:"playful",  scale:[587,659,784,880,988,1047,1175,1318] },
  "kolobok":          { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.14, rhythmStyle:"playful",  scale:[392,440,494,523,587,659,784,880] },
  "labubu":           { leadWave:"sine",     subWave:"triangle", fx:"bubble_pop",     reverbMix:0.16, rhythmStyle:"playful",  scale:[659,784,988,1175,1318,1397,1568,1760] },
  "popit":            { leadWave:"sine",     subWave:"triangle", fx:"bubble_pop",     reverbMix:0.12, rhythmStyle:"playful",  scale:[523,587,659,698,784,880,988,1046] },
  "new-year":         { leadWave:"sine",     subWave:"triangle", fx:"sleigh_bell",    reverbMix:0.20, rhythmStyle:"royal",    scale:[523,587,659,698,784,880,988,1047] },
  "kids-pop":         { leadWave:"sine",     subWave:"triangle", fx:"cartoon_boing",  reverbMix:0.12, rhythmStyle:"playful",  scale:[523,587,659,784,880,1047,1175,1318] },
  "kids-cartoon":     { leadWave:"triangle", subWave:"sine",     fx:"cartoon_boing",  reverbMix:0.12, rhythmStyle:"playful",  scale:[587,659,740,784,880,988,1047,1175] },
  "cartoon-modern":   { leadWave:"triangle", subWave:"sine",     fx:"arcade_fanfare", reverbMix:0.14, rhythmStyle:"arcade",   scale:[440,494,587,740,880,988,1175,1318] },
  "lego-classic":     { leadWave:"square",   subWave:"triangle", fx:"mario_coin",     reverbMix:0.12, rhythmStyle:"arcade",   scale:[523,659,784,880,1047,1175,1319,1568] },
  "retro-8bit":       { leadWave:"square",   subWave:"square",   fx:"arcade_fanfare", reverbMix:0.10, rhythmStyle:"arcade",   scale:[262,294,330,392,440,523,587,659] },
  "classic-wood":     { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.16, rhythmStyle:"warm",     scale:[330,370,415,494,554,659,740,831] },
  "leather":          { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.18, rhythmStyle:"warm",     scale:[294,330,370,440,494,554,659,740] },
  "paper":            { leadWave:"sine",     subWave:"sine",     fx:"crystal_chime",  reverbMix:0.12, rhythmStyle:"warm",     scale:[523,587,659,698,784,880,988,1047] },
  "circuit":          { leadWave:"square",   subWave:"sine",     fx:"matrix_blip",    reverbMix:0.14, rhythmStyle:"synth",    scale:[440,523,659,880,1046,1318,1568,1760] },
  "mechanism":        { leadWave:"square",   subWave:"sawtooth", fx:"gear_click",     reverbMix:0.16, rhythmStyle:"action",   scale:[220,277,330,440,554,659,880,1109] },
  "modern-dark":      { leadWave:"triangle", subWave:"sine",     fx:"arcade_fanfare", reverbMix:0.15, rhythmStyle:"synth",    scale:[440,494,554,659,740,880,988,1109] },
  "minimal-light":    { leadWave:"sine",     subWave:"sine",     fx:"crystal_chime",  reverbMix:0.10, rhythmStyle:"warm",     scale:[587,659,740,880,988,1175,1318,1480] },
};

function getProfile(id: string): ThemeProfile { return PROFILES[id] || PROFILES["modern-dark"]; }

// ─── 4 уникальных вариации по ритмическому стилю (без reverse!) ───
function makeWinVariants(p: ThemeProfile): NoteEvent[][] {
  const s = p.scale;
  switch (p.rhythmStyle) {
    case "arcade": return [
      [[s[0],0,.07,.8],[s[2],.08,.07,.85],[s[4],.16,.07,.9],[s[7],.25,.14,.95],[s[5],.41,.09,.9],[s[7],.52,.36,1]],
      [[s[2],0,.06,.8],[s[4],.07,.06,.85],[s[5],.14,.06,.9],[s[6],.21,.06,.95],[s[7],.28,.40,1]],
      [[s[4],0,.08,.85],[s[2],.09,.07,.8],[s[4],.18,.08,.9],[s[6],.28,.09,.95],[s[7],.39,.38,1]],
      [[s[0],0,.06,.8],[s[1],.07,.06,.82],[s[2],.14,.06,.85],[s[4],.21,.07,.9],[s[5],.29,.08,.95],[s[7],.38,.40,1]],
    ];
    case "disco": return [
      [[s[0],0,.08,.85],[s[1],.09,.07,.85],[s[2],.17,.09,.9],[s[4],.28,.08,.92],[s[6],.38,.10,.96],[s[7],.50,.42,1]],
      [[s[2],0,.07,.85],[s[4],.08,.07,.9],[s[6],.16,.09,.95],[s[4],.27,.07,.88],[s[7],.36,.44,1]],
      [[s[0],0,.09,.85],[s[2],.11,.08,.9],[s[3],.20,.08,.92],[s[5],.30,.09,.95],[s[7],.41,.44,1]],
      [[s[4],0,.07,.88],[s[5],.08,.07,.9],[s[6],.16,.08,.94],[s[7],.26,.14,.98],[s[6],.42,.08,.9],[s[7],.52,.42,1]],
    ];
    case "action": return [
      [[s[0],0,.09,.9],[s[0],.11,.08,.88],[s[3],.21,.10,.95],[s[4],.33,.11,.96],[s[7],.46,.44,1]],
      [[s[0],0,.08,.9],[s[2],.09,.08,.9],[s[4],.18,.09,.95],[s[3],.29,.08,.9],[s[7],.39,.46,1]],
      [[s[1],0,.08,.88],[s[3],.10,.08,.92],[s[5],.20,.10,.96],[s[7],.32,.46,1]],
      [[s[0],0,.07,.9],[s[3],.08,.07,.92],[s[4],.16,.07,.94],[s[5],.24,.08,.96],[s[7],.34,.46,1]],
    ];
    case "oriental": return [
      [[s[0],0,.09,.82],[s[1],.10,.08,.85],[s[3],.19,.10,.9],[s[4],.31,.11,.94],[s[6],.44,.12,.96],[s[7],.58,.44,1]],
      [[s[2],0,.08,.84],[s[3],.09,.08,.88],[s[5],.19,.10,.92],[s[6],.31,.11,.96],[s[7],.44,.44,1]],
      [[s[0],0,.08,.82],[s[2],.10,.08,.86],[s[4],.20,.09,.9],[s[5],.31,.10,.94],[s[7],.43,.45,1]],
      [[s[3],0,.08,.85],[s[4],.09,.08,.88],[s[6],.19,.10,.94],[s[5],.31,.08,.9],[s[7],.41,.46,1]],
    ];
    case "royal": return [
      [[s[0],0,.10,.85],[s[2],.12,.09,.88],[s[4],.23,.11,.92],[s[5],.36,.10,.95],[s[7],.48,.48,1]],
      [[s[1],0,.09,.84],[s[3],.11,.09,.88],[s[5],.22,.10,.92],[s[7],.34,.48,1]],
      [[s[0],0,.08,.82],[s[4],.10,.09,.90],[s[6],.21,.10,.94],[s[7],.33,.50,1]],
      [[s[2],0,.09,.85],[s[4],.10,.08,.88],[s[5],.20,.10,.92],[s[7],.32,.12,.96],[s[6],.46,.08,.90],[s[7],.56,.48,1]],
    ];
    case "playful": return [
      [[s[0],0,.07,.80],[s[2],.08,.07,.84],[s[4],.16,.08,.90],[s[6],.26,.07,.94],[s[7],.35,.38,1]],
      [[s[1],0,.08,.82],[s[3],.09,.07,.86],[s[5],.18,.08,.92],[s[7],.28,.40,1]],
      [[s[0],0,.06,.78],[s[2],.07,.06,.82],[s[4],.14,.07,.88],[s[5],.22,.08,.92],[s[7],.32,.42,1]],
      [[s[3],0,.07,.82],[s[5],.08,.07,.86],[s[6],.16,.08,.90],[s[7],.26,.10,.95],[s[5],.38,.07,.88],[s[7],.47,.40,1]],
    ];
    default: return [ // warm, synth
      [[s[0],0,.09,.80],[s[2],.10,.09,.85],[s[4],.21,.11,.92],[s[5],.34,.11,.96],[s[7],.47,.44,1]],
      [[s[1],0,.08,.80],[s[3],.09,.09,.86],[s[5],.20,.10,.92],[s[7],.32,.44,1]],
      [[s[2],0,.08,.82],[s[4],.10,.08,.88],[s[6],.20,.10,.94],[s[7],.32,.44,1]],
      [[s[0],0,.08,.82],[s[4],.10,.09,.90],[s[5],.21,.09,.94],[s[6],.32,.10,.96],[s[7],.44,.44,1]],
    ];
  }
}

function makeSpareVariants(s: number[]): NoteEvent[][] {
  return [
    [[s[1],0,.10,.78],[s[3],.11,.10,.86],[s[5],.23,.34,.94]],
    [[s[0],0,.09,.78],[s[2],.10,.10,.85],[s[4],.22,.34,.92]],
    [[s[2],0,.09,.80],[s[4],.10,.10,.88],[s[6],.22,.34,.94]],
    [[s[1],0,.08,.78],[s[4],.10,.10,.86],[s[6],.22,.34,.94]],
  ];
}

function makeNegativeVariants(s: number[]): NoteEvent[][] {
  return [
    [[s[5],0,.13,.84],[s[3],.14,.14,.76],[s[1],.30,.16,.72],[s[0],.48,.38,.78]],
    [[s[4],0,.12,.82],[s[2],.13,.13,.75],[s[1],.28,.15,.70],[s[0],.45,.38,.76]],
    [[s[6],0,.11,.84],[s[4],.12,.12,.76],[s[2],.26,.15,.72],[s[0],.43,.40,.78]],
    [[s[3],0,.13,.82],[s[2],.14,.13,.76],[s[1],.29,.15,.72],[s[0],.46,.38,.76]],
  ];
}

function makeWelcome(p: ThemeProfile): NoteEvent[] {
  const s = p.scale;
  return [
    [s[0],0.00,0.16,0.75],[s[2],0.18,0.16,0.80],[s[4],0.36,0.18,0.88],[s[5],0.56,0.20,0.92],[s[7],0.78,0.44,0.98],
    [s[6],1.28,0.16,0.84],[s[5],1.46,0.16,0.82],[s[4],1.64,0.18,0.86],[s[2],1.84,0.22,0.80],
    [s[1],2.14,0.16,0.82],[s[3],2.32,0.16,0.86],[s[5],2.50,0.18,0.92],[s[6],2.70,0.20,0.95],[s[7],2.92,0.58,1.00],
  ];
}

function makeGameOver(s: number[]): NoteEvent[] {
  return [
    [s[0],0.00,0.20,0.76],[s[2],0.22,0.20,0.80],[s[4],0.44,0.22,0.84],
    [s[5],0.68,0.22,0.86],[s[6],0.92,0.24,0.90],[s[7],1.18,0.62,0.96],
  ];
}

// ═══════════════════════════════════════════════════════════════
class TVSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private enabled = true;
  private _volume = 0.58;
  private _theme = "modern-dark";
  private _quality: SoundQuality = 3;
  private _reverb = 0.48;
  private unlocked = false;
  private lastVarByKey: Record<string, number> = {};

  init(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
    } catch { return null; }
    try {
      if (localStorage.getItem("tv_sound_muted") === "1") this.enabled = false;
      const q = Number(localStorage.getItem("tv_sound_quality"));
      if (q >= 1 && q <= 4) this._quality = q as SoundQuality;
    } catch {}
    if (this.ctx) {
      try {
        // Master chain: voices → compressor → dry/wet split → limiter → destination
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -18;
        this.compressor.knee.value = 12;
        this.compressor.ratio.value = 3.2;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.20;

        this.dryGain = this.ctx.createGain();
        this.dryGain.gain.value = 0.88;

        // Reverb bus
        this.convolver = this.ctx.createConvolver();
        this.convolver.buffer = this.makeImpulse(1.65, 2.3);
        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.28;
        this.wetGain = this.ctx.createGain();
        this.wetGain.gain.value = this._reverb;

        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? this._volume : 0;

        this.limiter = this.ctx.createDynamicsCompressor();
        this.limiter.threshold.value = -6;
        this.limiter.knee.value = 4;
        this.limiter.ratio.value = 10;
        this.limiter.attack.value = 0.001;
        this.limiter.release.value = 0.10;

        // Routing
        this.compressor.connect(this.dryGain);
        this.dryGain.connect(this.master);
        this.compressor.connect(this.reverbSend);
        this.reverbSend.connect(this.convolver);
        this.convolver.connect(this.wetGain);
        this.wetGain.connect(this.master);
        this.master.connect(this.limiter);
        this.limiter.connect(this.ctx.destination);
      } catch {}
    }
    return this.ctx;
  }

  private makeImpulse(seconds: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  async unlock(): Promise<boolean> {
    const ctx = this.init();
    if (!ctx) return false;
    try {
      if (ctx.state === "suspended") await ctx.resume();
      this.unlocked = ctx.state === "running";
      return this.unlocked;
    } catch { return false; }
  }

  setTheme(id?: string) {
    if (!id) return; this._theme = id;
    if (this.ctx && this.wetGain) {
      const p = getProfile(id);
      const wet = this._quality < 3 ? 0 : p.reverbMix;
      try { this.wetGain.gain.setTargetAtTime(wet, this.ctx.currentTime, 0.05); } catch {}
    }
  }
  get currentTheme() { return this._theme; }
  get isEnabled() { return this.enabled; }
  setEnabled(v: boolean) {
    this.enabled = v;
    try { localStorage.setItem("tv_sound_muted", v ? "0" : "1"); } catch {}
    if (this.ctx && this.master) {
      try { this.master.gain.setTargetAtTime(v ? this._volume : 0, this.ctx.currentTime, 0.015); } catch {}
    }
  }
  setVolume(v: number) {
    this._volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.master) {
      try { this.master.gain.setTargetAtTime(this.enabled ? this._volume : 0, this.ctx.currentTime, 0.015); } catch {}
    }
  }
  get quality() { return this._quality; }
  setQuality(q: number) {
    this._quality = Math.max(1, Math.min(4, Math.round(Number(q) || 3))) as SoundQuality;
    try { localStorage.setItem("tv_sound_quality", String(this._quality)); } catch {}
    this.setTheme(this._theme);
  }

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    const ctx = this.init(); if (!ctx) return null;
    if (ctx.state === "suspended") {
      // Не пытаемся играть до разблокировки — избегаем console warnings
      return null;
    }
    return ctx;
  }

  private dest(): AudioNode {
    return this.compressor || this.master || (this.ctx?.destination as AudioNode);
  }

  // ─── Core synthesis with Q4 Ultra layers ───
  private scheduleNotes(profile: ThemeProfile, notes: NoteEvent[], quality: SoundQuality) {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    const speedScale = quality === 1 ? 0.95 : quality === 2 ? 1.0 : quality === 3 ? 1.04 : 1.08;
    const d = this.dest();

    for (let idx = 0; idx < notes.length; idx++) {
      const [freq, delay, dur, vel] = notes[idx];
      if (freq <= 0) continue;
      const st = now + delay / speedScale;
      const dt = dur / speedScale;
      const v = vel ?? 1.0;
      const isLast = idx === notes.length - 1;

      // Q1: pure square
      if (quality === 1) {
        const osc = ctx.createOscillator(); const g = ctx.createGain();
        osc.type = "square"; osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(Math.max(0.001, 0.22 * v), st + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, st + dt);
        osc.connect(g); g.connect(d); osc.start(st); osc.stop(st + dt + 0.02);
        continue;
      }

      // Main voice
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.type = quality === 2 && profile.leadWave === "sine" ? "triangle" : profile.leadWave;
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(Math.max(0.001, 0.24 * v * (quality === 4 ? 1.15 : 1)), st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, st + dt);
      osc.connect(g); g.connect(d); osc.start(st); osc.stop(st + dt + 0.02);

      // Sub-bass (Q2+)
      if (quality >= 2 && idx % 2 === 0) {
        const bO = ctx.createOscillator(); const bG = ctx.createGain();
        bO.type = profile.subWave; bO.frequency.setValueAtTime(freq / 2, st);
        bG.gain.setValueAtTime(0.0001, st);
        bG.gain.linearRampToValueAtTime(0.12 * v, st + 0.01);
        bG.gain.exponentialRampToValueAtTime(0.0001, st + dt * 1.2);
        bO.connect(bG); bG.connect(d); bO.start(st); bO.stop(st + dt * 1.2 + 0.02);
      }

      // Q3: second voice +3 cents
      if (quality === 3) {
        const cO = ctx.createOscillator(); const cG = ctx.createGain();
        cO.type = profile.leadWave; cO.frequency.setValueAtTime(freq, st);
        cO.detune.value = 3;
        cG.gain.setValueAtTime(0.0001, st + 0.005);
        cG.gain.linearRampToValueAtTime(0.10 * v, st + 0.02);
        cG.gain.exponentialRampToValueAtTime(0.0001, st + dt);
        cO.connect(cG); cG.connect(d); cO.start(st + 0.005); cO.stop(st + dt + 0.02);
      }

      // Q4 ULTRA: 5-layer studio sound
      if (quality === 4) {
        // Layer 1: Stereo chorus -9 cents
        const chL = ctx.createOscillator(); const chLG = ctx.createGain();
        chL.type = profile.leadWave; chL.frequency.setValueAtTime(freq, st);
        chL.detune.value = -9;
        chLG.gain.setValueAtTime(0.0001, st + 0.004);
        chLG.gain.linearRampToValueAtTime(0.09 * v, st + 0.018);
        chLG.gain.exponentialRampToValueAtTime(0.0001, st + dt * 1.05);
        chL.connect(chLG); chLG.connect(d); chL.start(st + 0.004); chL.stop(st + dt * 1.05 + 0.02);

        // Layer 2: Stereo chorus +9 cents
        const chR = ctx.createOscillator(); const chRG = ctx.createGain();
        chR.type = profile.leadWave; chR.frequency.setValueAtTime(freq, st);
        chR.detune.value = 9;
        chRG.gain.setValueAtTime(0.0001, st + 0.006);
        chRG.gain.linearRampToValueAtTime(0.09 * v, st + 0.020);
        chRG.gain.exponentialRampToValueAtTime(0.0001, st + dt * 1.05);
        chR.connect(chRG); chRG.connect(d); chR.start(st + 0.006); chR.stop(st + dt * 1.05 + 0.02);

        // Layer 3: Octave shimmer on last notes
        if (isLast || idx >= notes.length - 3) {
          const shO = ctx.createOscillator(); const shG = ctx.createGain();
          const shF = ctx.createBiquadFilter();
          shO.type = "sine"; shO.frequency.setValueAtTime(freq * 2, st);
          shF.type = "lowpass"; shF.Q.value = 3;
          shF.frequency.setValueAtTime(freq * 4, st);
          shF.frequency.exponentialRampToValueAtTime(freq * 0.6, st + dt * 1.3);
          shG.gain.setValueAtTime(0.0001, st);
          shG.gain.linearRampToValueAtTime(0.06 * v, st + 0.025);
          shG.gain.exponentialRampToValueAtTime(0.0001, st + dt * 1.3);
          shO.connect(shF); shF.connect(shG); shG.connect(d);
          shO.start(st); shO.stop(st + dt * 1.3 + 0.02);
        }

        // Layer 4: Warm sub-bass with filter envelope
        if (idx % 2 === 0) {
          const sbO = ctx.createOscillator(); const sbG = ctx.createGain();
          const sbF = ctx.createBiquadFilter();
          sbO.type = profile.subWave; sbO.frequency.setValueAtTime(freq / 2, st);
          sbF.type = "lowpass"; sbF.Q.value = 1.5;
          sbF.frequency.setValueAtTime(freq * 1.5, st);
          sbF.frequency.exponentialRampToValueAtTime(freq * 0.3, st + dt * 1.4);
          sbG.gain.setValueAtTime(0.0001, st);
          sbG.gain.linearRampToValueAtTime(0.14 * v, st + 0.012);
          sbG.gain.exponentialRampToValueAtTime(0.0001, st + dt * 1.4);
          sbO.connect(sbF); sbF.connect(sbG); sbG.connect(d);
          sbO.start(st); sbO.stop(st + dt * 1.4 + 0.02);
        }

        // Layer 5: Detuned fifth harmony
        const hO = ctx.createOscillator(); const hG = ctx.createGain();
        hO.type = "sine"; hO.frequency.setValueAtTime(freq * 1.5, st);
        hO.detune.value = 5;
        hG.gain.setValueAtTime(0.0001, st + 0.01);
        hG.gain.linearRampToValueAtTime(0.05 * v, st + 0.03);
        hG.gain.exponentialRampToValueAtTime(0.0001, st + dt * 0.9);
        hO.connect(hG); hG.connect(d); hO.start(st + 0.01); hO.stop(st + dt * 0.9 + 0.02);
      }
    }
  }

  private triggerFx(profile: ThemeProfile) {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    const d = this.dest();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.connect(g); g.connect(d);

    switch (profile.fx) {
      case "mario_coin":
        osc.type = "square"; osc.frequency.setValueAtTime(988, now);
        osc.frequency.setValueAtTime(1319, now + 0.09);
        g.gain.setValueAtTime(0.2, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now); osc.stop(now + 0.28); break;
      case "zohan_disco":
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now); osc.stop(now + 0.35); break;
      case "vice_synth":
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(200, now);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.3);
        g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now); osc.stop(now + 0.4); break;
      case "katana_taiko":
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(2400, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.22);
        g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now); osc.stop(now + 0.3); break;
      case "jdm_turbo":
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(480, now + 0.3);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now); osc.stop(now + 0.4); break;
      case "mk_gong":
        osc.type = "sine"; osc.frequency.setValueAtTime(120, now);
        g.gain.setValueAtTime(0.28, now); g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc.start(now); osc.stop(now + 1.2); break;
      case "pacman_waka":
        osc.type = "triangle"; osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(750, now + 0.12);
        g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now); osc.stop(now + 0.16); break;
      case "tank_cannon":
        osc.type = "sine"; osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
        g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now); osc.stop(now + 0.4); break;
      case "persia_sands":
        osc.type = "sine"; osc.frequency.setValueAtTime(1500, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.4);
        g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now); osc.stop(now + 0.5); break;
      case "japan_koto":
        osc.type = "triangle"; osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.3);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now); osc.stop(now + 0.4); break;
      case "craft_xp":
        osc.type = "sine"; osc.frequency.setValueAtTime(523, now);
        osc.frequency.setValueAtTime(659, now + 0.08);
        osc.frequency.setValueAtTime(784, now + 0.16);
        g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now); osc.stop(now + 0.35); break;
      case "stadium_horn":
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(440, now + 0.15);
        g.gain.setValueAtTime(0.2, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now); osc.stop(now + 0.5); break;
      case "royal_brass":
        osc.type = "triangle"; osc.frequency.setValueAtTime(392, now);
        osc.frequency.setValueAtTime(523, now + 0.1);
        osc.frequency.setValueAtTime(659, now + 0.2);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now); osc.stop(now + 0.6); break;
      case "cosmic_pad":
        osc.type = "sine"; osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(440, now + 0.6);
        g.gain.setValueAtTime(0.12, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.start(now); osc.stop(now + 0.8); break;
      case "cartoon_boing":
        osc.type = "sine"; osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(900, now + 0.08);
        osc.frequency.linearRampToValueAtTime(400, now + 0.2);
        g.gain.setValueAtTime(0.2, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now); osc.stop(now + 0.25); break;
      case "bubble_pop":
        osc.type = "sine"; osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
        g.gain.setValueAtTime(0.2, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now); osc.stop(now + 0.15); break;
      case "gear_click":
        osc.type = "square"; osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.06);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now); osc.stop(now + 0.08); break;
      case "sleigh_bell":
        osc.type = "triangle"; osc.frequency.setValueAtTime(2000, now);
        g.gain.setValueAtTime(0.12, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now); osc.stop(now + 0.3); break;
      case "arcade_fanfare":
        osc.type = "square"; osc.frequency.setValueAtTime(523, now);
        osc.frequency.setValueAtTime(659, now + 0.08);
        osc.frequency.setValueAtTime(784, now + 0.16);
        osc.frequency.setValueAtTime(1047, now + 0.24);
        g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now); osc.stop(now + 0.5); break;
      case "wood_knock":
        osc.type = "triangle"; osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);
        g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now); osc.stop(now + 0.12); break;
      case "crystal_chime":
        osc.type = "sine"; osc.frequency.setValueAtTime(1319, now);
        g.gain.setValueAtTime(0.15, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.start(now); osc.stop(now + 0.8); break;
      case "laser_zap":
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(1800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.18);
        g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.22); break;
      case "matrix_blip":
        osc.type = "square"; osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(440, now + 0.06);
        g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now); osc.stop(now + 0.12); break;
      case "radar_ping":
        osc.type = "sine"; osc.frequency.setValueAtTime(1200, now);
        g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now); osc.stop(now + 0.5); break;
      case "crowd_roar":
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(320, now + 0.4);
        g.gain.setValueAtTime(0.12, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now); osc.stop(now + 0.6); break;
      default:
        osc.type = "sine"; osc.frequency.setValueAtTime(523, now);
        g.gain.setValueAtTime(0.15, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now); osc.stop(now + 0.25); break;
    }
  }

  // ─── Public API (compatible with TvPanel.tsx) ───
  event(type: string, variantIndex = 0, themeId?: string) {
    const tid = themeId || this._theme;
    const prof = getProfile(tid);
    const isNeg = NEG_EVENTS.has(type);
    const isBig = BIG_EVENTS.has(type);

    let pool: NoteEvent[][];
    if (isNeg) pool = makeNegativeVariants(prof.scale);
    else if (type === "SPARE") pool = makeSpareVariants(prof.scale);
    else pool = makeWinVariants(prof);

    const key = `${tid}:${type}`;
    const prev = this.lastVarByKey[key];
    let vIdx = variantIndex !== undefined ? ((variantIndex % 4) + 4) % 4 : ((prev ?? -1) + 1) % 4;
    if (variantIndex === undefined && prev === vIdx) vIdx = (vIdx + 1) % 4;
    this.lastVarByKey[key] = vIdx;

    const chosen = pool[vIdx] || pool[0];
    this.scheduleNotes(prof, chosen, this._quality);
    this.triggerFx(prof);

    if (isBig) {
      setTimeout(() => {
        const extra = pool[Math.floor(Math.random() * pool.length)];
        this.scheduleNotes(prof, extra, this._quality);
      }, 350);
    }
  }

  welcome(themeId?: string) {
    const tid = themeId || this._theme;
    this._theme = tid;
    const prof = getProfile(tid);
    this.scheduleNotes(prof, makeWelcome(prof), this._quality);
    this.triggerFx(prof);
  }

  gameStart(themeId?: string) { this.welcome(themeId); }

  gameOver(themeId?: string) {
    const tid = themeId || this._theme;
    const prof = getProfile(tid);
    this.scheduleNotes(prof, makeGameOver(prof.scale), this._quality);
  }

  strike() { this.event("STRIKE"); }
  spare() { this.event("SPARE"); }
  double() { this.event("DOUBLE"); }
  triple() { this.event("TRIPLE"); }
  turkey() { this.event("TURKEY"); }
  quad() { this.event("QUAD"); }
  fivePlus() { this.event("FIVE_PLUS"); }
  perfect() { this.event("PERFECT"); }
  foul() { this.event("FOUL"); }
  gutter() { this.event("GUTTER"); }
  miss() { this.event("MISS"); }
  split() { this.event("SPLIT"); }
  cameraFailed() { this.event("CAMERA_FAILED"); }
  ballRoll() {}
  pinAction() {}
  countdown() {}
  turnChange() {}
  tvMessage() {}
  button() {}
}

export const tvSounds = new TVSoundEngine();
