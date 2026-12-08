import { PLUGIN_THEMES } from "./themes";
/**
 * TV SOUND ENGINE V5 — Bowling Lane Sound System
 * Modular synthesized sound engine for TV/scoreboard interfaces.
 * No external audio files required. Browser Web Audio API.
 *
 * Public API remains compatible with the original tvSounds singleton.
 */

type NoteEvent = [freq: number, startSec: number, durSec: number, vel?: number];
type FxStyle = "mario_coin"|"zohan_disco"|"vice_synth"|"katana_taiko"|"jdm_turbo"|
  "mk_gong"|"pacman_waka"|"tank_cannon"|"persia_sands"|"japan_koto"|
  "craft_xp"|"stadium_horn"|"royal_brass"|"cosmic_pad"|"cartoon_boing"|
  "bubble_pop"|"gear_click"|"sleigh_bell"|"arcade_fanfare"|"wood_knock"|
  "crystal_chime"|"laser_zap"|"matrix_blip"|"radar_ping"|"crowd_roar";
type SoundCategory = "music"|"gameplay"|"fx"|"ui";
type SoundQuality = 1|2|3|4;
interface ThemeProfile { leadWave: OscillatorType; subWave: OscillatorType; fx: FxStyle; reverbMix: number; scale: number[]; }
interface TVSoundSettings { enabled: boolean; volume: number; quality: SoundQuality; categoryVolumes: Record<SoundCategory,number>; reverb: number; cooldownMs: number; maxVoices: number; }
const NEG_EVENTS = new Set(["FOUL","GUTTER","MISS","CAMERA_FAILED","PIN_FLYOUT"]);
const BIG_EVENTS = new Set(["TURKEY","QUAD","FIVE_PLUS","PERFECT","TRIPLE"]);
const EVENT_ALIASES: Record<string,string> = { "5PLUS":"FIVE_PLUS", "FIVEPLUS":"FIVE_PLUS", "CAMERAFAIL":"CAMERA_FAILED", "GAME_START":"GAMESTART", "GAME_OVER":"GAMEOVER", "TURN_CHANGE":"TURNCHANGE" };
const clamp=(v:number,min=0,max=1)=>Math.max(min,Math.min(max,Number.isFinite(v)?v:min));
const safeStorage={ get:(k:string)=>{try{return localStorage.getItem(k)}catch{return null}}, set:(k:string,v:string)=>{try{localStorage.setItem(k,v)}catch{}} };
const DEFAULT_SETTINGS: TVSoundSettings={ enabled:true, volume:0.55, quality:3, categoryVolumes:{music:0.75,gameplay:1,fx:0.85,ui:0.65}, reverb:0.45, cooldownMs:45, maxVoices:36 };

const PROFILES: Record<string, ThemeProfile> = {
  "mario":            { leadWave:"square",   subWave:"triangle", fx:"mario_coin",     reverbMix:0.10, scale:[523,659,784,1047,1319,1568,2093,2637] },
  "pacman":           { leadWave:"triangle", subWave:"square",   fx:"pacman_waka",    reverbMix:0.08, scale:[494,523,622,659,740,784,988,1046] },
  "zohan":            { leadWave:"sawtooth", subWave:"sine",     fx:"zohan_disco",    reverbMix:0.22, scale:[330,349,415,440,494,523,622,659] },
  "kill-bill":        { leadWave:"sawtooth", subWave:"triangle", fx:"katana_taiko",   reverbMix:0.25, scale:[247,262,294,330,392,440,494,587] },
  "gta6":             { leadWave:"sawtooth", subWave:"sine",     fx:"vice_synth",     reverbMix:0.28, scale:[261,329,392,523,659,784,988,1175] },
  "mortal-kombat":    { leadWave:"sawtooth", subWave:"sawtooth", fx:"mk_gong",        reverbMix:0.24, scale:[220,247,262,294,330,349,392,440] },
  "wot":              { leadWave:"square",   subWave:"sawtooth", fx:"tank_cannon",    reverbMix:0.18, scale:[196,262,330,392,440,523,659,784] },
  "military":         { leadWave:"triangle", subWave:"sine",     fx:"tank_cannon",    reverbMix:0.14, scale:[262,330,349,392,440,523,659,698] },
  "jdm":              { leadWave:"sawtooth", subWave:"sawtooth", fx:"jdm_turbo",      reverbMix:0.16, scale:[330,440,554,659,740,880,988,1109] },
  "japan":            { leadWave:"sine",     subWave:"sine",     fx:"japan_koto",     reverbMix:0.20, scale:[294,330,349,440,494,587,659,740] },
  "prince-of-persia": { leadWave:"sine",     subWave:"triangle", fx:"persia_sands",   reverbMix:0.22, scale:[294,311,370,392,440,466,587,740] },
  "minecraft":        { leadWave:"sine",     subWave:"triangle", fx:"craft_xp",       reverbMix:0.14, scale:[370,440,554,659,554,440,370,740] },
  "football":         { leadWave:"triangle", subWave:"sine",     fx:"stadium_horn",   reverbMix:0.20, scale:[392,523,659,784,880,1047,1175,1319] },
  "handoff":          { leadWave:"sawtooth", subWave:"triangle", fx:"stadium_horn",   reverbMix:0.16, scale:[440,554,659,880,988,1109,1319,1480] },
  "pro-league":       { leadWave:"triangle", subWave:"sine",     fx:"stadium_horn",   reverbMix:0.18, scale:[330,440,659,587,659,880,784,988] },
  "kuban":            { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.16, scale:[392,494,587,659,587,494,392,784] },
  "russia":           { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.18, scale:[262,349,330,392,440,523,494,659] },
  "royal-gold":       { leadWave:"triangle", subWave:"sine",     fx:"royal_brass",    reverbMix:0.22, scale:[392,494,587,784,988,1175,1319,1568] },
  "cyber-neon":       { leadWave:"sawtooth", subWave:"sine",     fx:"laser_zap",      reverbMix:0.20, scale:[330,494,659,988,659,494,392,784] },
  "neon-night":       { leadWave:"triangle", subWave:"sine",     fx:"vice_synth",     reverbMix:0.18, scale:[294,440,587,740,587,440,330,880] },
  "matrix-green":     { leadWave:"sawtooth", subWave:"sine",     fx:"matrix_blip",    reverbMix:0.12, scale:[220,262,330,392,440,523,659,784] },
  "cosmic":           { leadWave:"sine",     subWave:"sine",     fx:"cosmic_pad",     reverbMix:0.26, scale:[261,330,440,523,659,784,988,1318] },
  "avatar":           { leadWave:"sine",     subWave:"triangle", fx:"cosmic_pad",     reverbMix:0.24, scale:[330,494,659,740,659,494,370,988] },
  "ocean":            { leadWave:"sine",     subWave:"sine",     fx:"bubble_pop",     reverbMix:0.22, scale:[262,330,392,494,587,659,784,988] },
  "fixies":           { leadWave:"square",   subWave:"triangle", fx:"gear_click",     reverbMix:0.10, scale:[659,784,659,880,784,659,587,988] },
  "kolobok":          { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.12, scale:[392,494,587,494,392,440,523,784] },
  "labubu":           { leadWave:"sine",     subWave:"triangle", fx:"bubble_pop",     reverbMix:0.14, scale:[784,988,1175,988,784,659,784,1318] },
  "popit":            { leadWave:"sine",     subWave:"triangle", fx:"bubble_pop",     reverbMix:0.10, scale:[523,587,659,698,784,880,988,1046] },
  "new-year":         { leadWave:"sine",     subWave:"triangle", fx:"sleigh_bell",    reverbMix:0.16, scale:[659,659,784,523,587,659,698,880] },
  "kids-pop":         { leadWave:"sine",     subWave:"triangle", fx:"cartoon_boing",  reverbMix:0.10, scale:[523,659,784,1047,784,659,587,880] },
  "kids-cartoon":     { leadWave:"triangle", subWave:"sine",     fx:"cartoon_boing",  reverbMix:0.10, scale:[587,740,880,740,587,659,784,988] },
  "cartoon-modern":   { leadWave:"triangle", subWave:"sine",     fx:"arcade_fanfare", reverbMix:0.12, scale:[440,587,740,880,740,587,494,988] },
  "lego-classic":     { leadWave:"square",   subWave:"triangle", fx:"mario_coin",       reverbMix:0.10, scale:[523,659,784,659,784,1047,784,1319] },
  "retro-8bit":       { leadWave:"square",   subWave:"square",   fx:"arcade_fanfare", reverbMix:0.08, scale:[262,330,392,523,392,330,294,440] },
  "classic-wood":     { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.14, scale:[330,415,494,659,494,415,370,554] },
  "leather":          { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.16, scale:[294,370,440,554,440,370,330,494] },
  "paper":            { leadWave:"sine",     subWave:"sine",     fx:"crystal_chime",  reverbMix:0.10, scale:[523,659,784,659,523,587,698,880] },
  "circuit":          { leadWave:"square",   subWave:"sine",     fx:"matrix_blip",    reverbMix:0.12, scale:[440,880,659,1318,880,659,523,1046] },
  "mechanism":        { leadWave:"square",   subWave:"sawtooth", fx:"gear_click",     reverbMix:0.14, scale:[220,330,440,330,220,330,554,440] },
  "modern-dark":      { leadWave:"triangle", subWave:"sine",     fx:"arcade_fanfare", reverbMix:0.12, scale:[440,554,659,880,659,554,494,659] },
  "minimal-light":    { leadWave:"sine",     subWave:"sine",     fx:"crystal_chime",  reverbMix:0.08, scale:[587,740,880,740,587,659,880,1175] },
};
function getProfile(id:string):ThemeProfile{return PROFILES[id]||PROFILES["modern-dark"]; }

function makeWin(scale:number[]):NoteEvent[] { const s=scale; return [[s[0],0,.09,.75],[s[2],.10,.09,.8],[s[4],.20,.12,.9],[s[5],.34,.12,.95],[s[7],.49,.42,1]]; }
function makeSpare(scale:number[]):NoteEvent[] { return [[scale[1],0,.11,.72],[scale[3],.12,.11,.82],[scale[5],.25,.32,.9]]; }
function makeNegative(scale:number[]):NoteEvent[] { return [[scale[5],0,.13,.8],[scale[3],.14,.14,.72],[scale[1],.30,.16,.68],[scale[0],.48,.35,.72]]; }
function makeWelcome(scale:number[]):NoteEvent[] { return [[scale[0],0,.14,.65],[scale[2],.16,.14,.72],[scale[4],.32,.16,.82],[scale[5],.50,.18,.88],[scale[7],.70,.42,.95],[scale[5],1.18,.15,.78],[scale[4],1.35,.15,.72],[scale[2],1.53,.18,.68],[scale[0],1.75,.4,.8]]; }
function makeGameOver(scale:number[]):NoteEvent[] { return [[scale[0],0,.18,.68],[scale[2],.21,.18,.72],[scale[4],.43,.2,.72],[scale[3],.68,.22,.68],[scale[1],.94,.26,.7],[scale[0],1.25,.55,.72]]; }
function choosePattern(type:string,scale:number):NoteEvent[] { return []; }
class TVSoundEngine {
  private ctx: AudioContext|null=null;
  private master: GainNode|null=null;
  private dryGain: GainNode|null=null;
  private wetGain: GainNode|null=null;
  private reverbSend: GainNode|null=null;
  private convolver: ConvolverNode|null=null;
  private compressor: DynamicsCompressorNode|null=null;
  private outputLimiter: DynamicsCompressorNode|null=null;
  private categoryNodes: Record<SoundCategory,GainNode>|null=null;
  private enabled=true;
  private _volume=DEFAULT_SETTINGS.volume;
  private _theme="modern-dark";
  private _quality:SoundQuality=3;
  private _reverb=DEFAULT_SETTINGS.reverb;
  private _categoryVolumes={...DEFAULT_SETTINGS.categoryVolumes};
  private cooldownMs=DEFAULT_SETTINGS.cooldownMs;
  private maxVoices=DEFAULT_SETTINGS.maxVoices;
  private voiceCount=0;
  private activeSources:Set<AudioScheduledSourceNode>=new Set();
  private lastEventAt:Record<string,number>={};
  private lastVarByKey:Record<string,number>={};
  private pendingTimers:Set<ReturnType<typeof setTimeout>>=new Set();
  private initialized=false;
  private unlocked=false;

  init():AudioContext|null {
    if(this.ctx) return this.ctx;
    if(typeof window==="undefined") return null;
    try {
      const W=window as Window & {webkitAudioContext?:typeof AudioContext};
      const Ctor=window.AudioContext||W.webkitAudioContext;
      if(!Ctor) return null;
      this.ctx=new Ctor();
    } catch { return null; }
    this.loadSettings();
    const ctx=this.ctx;
    try {
      this.compressor=ctx.createDynamicsCompressor();
      this.compressor.threshold.value=-20; this.compressor.knee.value=10; this.compressor.ratio.value=3.5;
      this.compressor.attack.value=.004; this.compressor.release.value=.18;
      this.dryGain=ctx.createGain(); this.dryGain.gain.value=.88;
      this.reverbSend=ctx.createGain(); this.reverbSend.gain.value=.25;
      this.convolver=ctx.createConvolver(); this.convolver.buffer=this.makeImpulse(1.45,2.4);
      this.wetGain=ctx.createGain(); this.wetGain.gain.value=this._reverb;
      this.master=ctx.createGain(); this.master.gain.value=this.enabled?this._volume:0;
      this.outputLimiter=ctx.createDynamicsCompressor();
      this.outputLimiter.threshold.value=-8; this.outputLimiter.knee.value=3; this.outputLimiter.ratio.value=12;
      this.outputLimiter.attack.value=.001; this.outputLimiter.release.value=.09;
      this.categoryNodes={ music:ctx.createGain(), gameplay:ctx.createGain(), fx:ctx.createGain(), ui:ctx.createGain() };
      for(const [key,node] of Object.entries(this.categoryNodes) as [SoundCategory,GainNode][]) {
        node.gain.value=this._categoryVolumes[key];
        node.connect(this.compressor);
        node.connect(this.reverbSend);
      }
      this.compressor.connect(this.dryGain); this.dryGain.connect(this.master);
      this.reverbSend.connect(this.convolver); this.convolver.connect(this.wetGain); this.wetGain.connect(this.master);
      this.master.connect(this.outputLimiter); this.outputLimiter.connect(ctx.destination);
      this.initialized=true;
    } catch { this.disposeNodes(); }
    return this.ctx;
  }
  private makeImpulse(seconds:number,decay:number):AudioBuffer {
    const ctx=this.ctx!; const length=Math.max(1,Math.floor(ctx.sampleRate*seconds));
    const buffer=ctx.createBuffer(2,length,ctx.sampleRate);
    for(let ch=0;ch<2;ch++){const data=buffer.getChannelData(ch);for(let i=0;i<length;i++){const t=i/length;data[i]=(Math.random()*2-1)*Math.pow(1-t,decay);}}
    return buffer;
  }
  private disposeNodes(){try{this.ctx?.close()}catch{} this.ctx=null;this.master=null;this.initialized=false;}
  private loadSettings(){
    const mute=safeStorage.get("tv_sound_muted"); if(mute==="1")this.enabled=false;
    const q=Number(safeStorage.get("tv_sound_quality"));if(q>=1&&q<=4)this._quality=q as SoundQuality;
    const vol=safeStorage.get("tv_sound_volume");if(vol!==null)this._volume=clamp(Number(vol));
    const rv=safeStorage.get("tv_sound_reverb");if(rv!==null)this._reverb=clamp(Number(rv));
    for(const c of ["music","gameplay","fx","ui"] as SoundCategory[]){const v=safeStorage.get(`tv_sound_${c}_volume`);if(v!==null)this._categoryVolumes[c]=clamp(Number(v));}
  }
  async unlock():Promise<boolean>{const ctx=this.init();if(!ctx)return false;try{if(ctx.state==="suspended")await ctx.resume();this.unlocked=ctx.state==="running";return this.unlocked;}catch{return false;}}
  get isUnlocked(){return this.unlocked;}
  get currentTheme(){return this._theme;}
  get isEnabled(){return this.enabled;}
  get volume(){return this._volume;}
  get quality(){return this._quality;}
  get settings():TVSoundSettings{return {enabled:this.enabled,volume:this._volume,quality:this._quality,categoryVolumes:{...this._categoryVolumes},reverb:this._reverb,cooldownMs:this.cooldownMs,maxVoices:this.maxVoices};}
  setTheme(id?:string){if(!id)return;this._theme=id;this.updateReverb();}
  setEnabled(v:boolean){this.enabled=!!v;safeStorage.set("tv_sound_muted",v?"0":"1");this.updateMaster();}
  toggle(){this.setEnabled(!this.enabled);return this.enabled;}
  setVolume(v:number){this._volume=clamp(v);safeStorage.set("tv_sound_volume",String(this._volume));this.updateMaster();}
  setCategoryVolume(category:SoundCategory,v:number){this._categoryVolumes[category]=clamp(v);safeStorage.set(`tv_sound_${category}_volume`,String(this._categoryVolumes[category]));if(this.categoryNodes)this.categoryNodes[category].gain.setTargetAtTime(this._categoryVolumes[category],this.ctx!.currentTime,.02);}
  setQuality(q:number){this._quality=Math.max(1,Math.min(4,Math.round(Number(q)||3))) as SoundQuality;safeStorage.set("tv_sound_quality",String(this._quality));}
  setReverb(v:number){this._reverb=clamp(v);safeStorage.set("tv_sound_reverb",String(this._reverb));this.updateReverb();}
  setCooldown(ms:number){this.cooldownMs=Math.max(0,Math.min(2000,Math.round(ms)));}
  setMaxVoices(n:number){this.maxVoices=Math.max(4,Math.min(80,Math.round(n)));}
  private updateMaster(){if(this.master&&this.ctx)this.master.gain.setTargetAtTime(this.enabled?this._volume:0,this.ctx.currentTime,.015);}
  private updateReverb(){if(this.wetGain&&this.ctx){const p=getProfile(this._theme);this.wetGain.gain.setTargetAtTime(this._quality<2?0:this._reverb*p.reverbMix*2.2,this.ctx.currentTime,.08);}}
  private context():AudioContext|null{if(!this.enabled)return null;const c=this.init();if(!c)return null;if(c.state==="suspended")c.resume().catch(()=>{});return c;}
  private source(category:SoundCategory="gameplay"):GainNode|null{const c=this.context();if(!c||!this.categoryNodes)return null;return this.categoryNodes[category];}
  private voiceStart(){if(this.voiceCount>=this.maxVoices)return false;this.voiceCount++;return true;}
  private voiceEnd(node:AudioNode,at:number){try{node.addEventListener("ended",()=>{this.voiceCount=Math.max(0,this.voiceCount-1);},{once:true});}catch{} }
  private tone(freq:number,start:number,dur:number,vel:number,category:SoundCategory,opts:{wave?:OscillatorType;detune?:number;filter?:number;pan?:number;attack?:number;release?:number;harmonic?:boolean}={}){
    const ctx=this.context();if(!ctx||!this.voiceStart())return;
    const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
    osc.type=opts.wave||"sine";osc.frequency.setValueAtTime(Math.max(20,Math.min(freq,ctx.sampleRate*.45)),start);if(opts.detune)osc.detune.value=opts.detune;
    filter.type="lowpass";filter.frequency.value=opts.filter||12000;filter.Q.value=.7;
    const attack=opts.attack??.012,release=opts.release??.04;
    gain.gain.setValueAtTime(.0001,start);gain.gain.linearRampToValueAtTime(Math.max(.0002,vel),start+attack);gain.gain.setValueAtTime(Math.max(.0002,vel),Math.max(start+attack,start+dur-release));gain.gain.exponentialRampToValueAtTime(.0001,start+dur);
    osc.connect(filter);filter.connect(gain);gain.connect(this.source(category) || ctx.destination);osc.start(start);osc.stop(start+dur+.02);this.activeSources.add(osc);osc.addEventListener("ended",()=>{this.activeSources.delete(osc);this.voiceCount=Math.max(0,this.voiceCount-1);},{once:true});
    if(this._quality>=3&&opts.harmonic){this.tone(freq*2,start,dur*.82,vel*.22,category,{wave:"sine",filter:Math.min(9000,freq*3),attack:attack*1.4,release});}
  }
  private noise(start:number,dur:number,vel:number,category:SoundCategory,filterFreq=900,pan=0){
    const ctx=this.context();if(!ctx||!this.voiceStart())return;
    const buffer=ctx.createBuffer(1,Math.max(1,Math.floor(ctx.sampleRate*dur)),ctx.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=buffer;filter.type="bandpass";filter.frequency.value=filterFreq;filter.Q.value=.75;
    gain.gain.setValueAtTime(.0001,start);gain.gain.linearRampToValueAtTime(vel,start+.006);gain.gain.exponentialRampToValueAtTime(.0001,start+dur);
    src.connect(filter);filter.connect(gain);gain.connect(this.source(category)||ctx.destination);src.start(start);src.stop(start+dur+.01);this.activeSources.add(src);src.addEventListener("ended",()=>{this.activeSources.delete(src);this.voiceCount=Math.max(0,this.voiceCount-1);},{once:true});
  }
  private playNotes(notes:NoteEvent[],profile:ThemeProfile,category:SoundCategory="gameplay",scaleSpeed=1){const ctx=this.context();if(!ctx)return;const now=ctx.currentTime;for(const [f,d,dur,vel=1] of notes){const t=now+d/scaleSpeed;const q=this._quality;this.tone(f,t,dur/scaleSpeed,.19*vel,category,{wave:profile.leadWave,filter:q===1?2600:q===2?5000:10000,attack:.01,harmonic:q>=3});if(q>=2&&Math.floor(d*100)%2===0)this.tone(f/2,t,dur/scaleSpeed*.9,.045*vel,category,{wave:profile.subWave,filter:800,attack:.012});if(q===4)this.tone(f*1.005,t,dur/scaleSpeed,.045*vel,category,{wave:profile.leadWave,detune:7,filter:8000});}}
  private patternFor(type:string,profile:ThemeProfile):NoteEvent[]{const s=profile.scale;
    if(type==="SPARE")return makeSpare(s);
    if(NEG_EVENTS.has(type)||type==="SPLIT"||type==="BOUNCE")return makeNegative(s);
    if(type==="DOUBLE")return [[s[2],0,.1,.78],[s[4],.12,.1,.86],[s[5],.25,.13,.9],[s[7],.42,.34,1],[s[5],.82,.14,.78],[s[7],.98,.42,.95]];
    if(type==="TRIPLE"||type==="TURKEY")return [[s[2],0,.1,.8],[s[4],.12,.1,.85],[s[5],.25,.12,.9],[s[7],.42,.34,1],[s[5],.82,.12,.8],[s[7],.98,.35,.95],[s[7],1.42,.48,1]];
    if(type==="QUAD"||type==="FIVE_PLUS"||type==="PERFECT")return [[s[0],0,.1,.78],[s[2],.11,.1,.84],[s[4],.22,.12,.9],[s[5],.36,.12,.95],[s[7],.5,.4,1],[s[7],.95,.35,1],[s[7],1.38,.55,1]];
    if(type==="COUNTDOWN3")return [[s[4],0,.13,.85]];
    if(type==="COUNTDOWN2")return [[s[3],0,.13,.85]];
    if(type==="COUNTDOWN1")return [[s[5],0,.18,1]];
    if(type==="GAMESTART"||type==="WELCOME")return makeWelcome(s);
    if(type==="GAMEOVER")return makeGameOver(s);
    if(type==="TURNCHANGE")return [[s[1],0,.1,.7],[s[4],.12,.2,.85]];
    if(type==="TVMESSAGE")return [[s[2],0,.08,.6],[s[4],.1,.16,.72]];
    if(type==="BUTTON")return [[s[0],0,.045,.45]];
    if(type==="CAMERA_FAILED")return [[s[1],0,.13,.65],[s[0],.16,.18,.7]];
    return makeWin(s);
  }
  private fx(profile:ThemeProfile,type:string){const ctx=this.context();if(!ctx)return;const t=ctx.currentTime;const style=profile.fx;
    const pick=(a:number,b:number)=>a+(b-a)*Math.random();
    switch(style){
      case "mario_coin":case "craft_xp":case "arcade_fanfare":case "royal_brass":case "sleigh_bell":case "crystal_chime":
        this.tone(pick(740,1300),t,.18,.10,"fx",{wave:style==="mario_coin"?"square":"sine",attack:.003,harmonic:true});this.tone(pick(1100,1900),t+.075,.35,.065,"fx",{wave:"sine",attack:.004,harmonic:true});break;
      case "zohan_disco":case "vice_synth":case "jdm_turbo":
        this.tone(140,t,.35,.12,"fx",{wave:"sawtooth",filter:1400});this.tone(500,t+.06,.28,.08,"fx",{wave:"sawtooth",detune:8,filter:2400});break;
      case "katana_taiko":case "tank_cannon":case "mk_gong":
        this.noise(t,.22,.22,"fx",450);this.tone(style==="mk_gong"?110:150,t,.8,.18,"fx",{wave:"sine",filter:600,attack:.004});break;
      case "pacman_waka":case "matrix_blip":case "gear_click":
        this.tone(600,t,.07,.09,"fx",{wave:"square",filter:2200});this.tone(300,t+.06,.09,.07,"fx",{wave:"square",filter:2000});break;
      case "persia_sands":case "japan_koto":
        this.tone(pick(440,1000),t,.45,.10,"fx",{wave:"triangle",harmonic:true});break;
      case "stadium_horn":case "crowd_roar":
        this.noise(t,.5,.07,"fx",350);this.tone(220,t,.45,.13,"fx",{wave:"sawtooth",filter:1000});this.tone(330,t+.1,.4,.08,"fx",{wave:"triangle"});break;
      case "cosmic_pad":case "radar_ping":
        this.tone(440,t,.7,.08,"fx",{wave:"sine",harmonic:true});this.tone(660,t+.12,.6,.06,"fx",{wave:"sine",harmonic:true});break;
      case "cartoon_boing":case "bubble_pop":
        this.tone(300,t,.22,.11,"fx",{wave:"sine",filter:1800});this.tone(700,t+.04,.12,.07,"fx",{wave:"triangle"});break;
      case "wood_knock":case "laser_zap":
        this.noise(t,.08,.13,"fx",style==="wood_knock"?900:1800);this.tone(style==="wood_knock"?220:1400,t,.16,.08,"fx",{wave:"triangle"});break;
      default:this.tone(660,t,.22,.09,"fx",{wave:"sine"});
    }
  }
  event(type:string,variantIndex?:number,themeId?:string){
    const norm=(EVENT_ALIASES[type.toUpperCase()]||type.toUpperCase().replace(/[- ]/g,"_"));
    const tid=themeId||this._theme,profile=getProfile(tid);const key=`${tid}:${norm}`;
    const ctx=this.context();if(!ctx)return;
    const now=ctx.currentTime,prevTime=this.lastEventAt[key]??-Infinity;
    if(now-prevTime<this.cooldownMs/1000)return;this.lastEventAt[key]=now;
    const pool=Array.from({length:4},()=>this.patternFor(norm,profile));
    // Create genuine rhythmic variations by offsetting selected notes and changing octave accents.
    pool[1]=pool[0].map((n,i)=>[n[0],n[1]+(i%2?.035:0),n[2],n[3]??1] as NoteEvent);
    pool[2]=pool[0].map((n,i)=>[n[0]*(i===pool[0].length-1?1.5:1),n[1]*.92,n[2]*.94,n[3]??1] as NoteEvent);
    pool[3]=pool[0].slice().reverse().map((n,i)=>[n[0],i*.105,n[2],(n[3]??1)*.88] as NoteEvent);
    const prev=this.lastVarByKey[key]??-1;let idx:number;
    if(typeof variantIndex==="number"&&Number.isFinite(variantIndex))idx=((Math.round(variantIndex)%4)+4)%4;
    else {idx=prev<0?Math.floor(Math.random()*4):(prev+1+Math.floor(Math.random()*3))%4;if(idx===prev)idx=(idx+1)%4;}
    this.lastVarByKey[key]=idx;
    const activeTid = themeId || this._theme;
    const pluginAudio = activeTid ? (PLUGIN_THEMES as any)?.[activeTid]?.audio : undefined;
    const isCustomWelcome = (norm === "WELCOME" || norm === "GAMESTART") && Boolean(pluginAudio?.welcomeJingle?.notes?.length);
    if (isCustomWelcome) {
      if (ctx.state === "suspended") {
        this._pendingStartTheme = activeTid || null;
        ctx.resume().then(() => {
          if (this._pendingStartTheme) {
            const pending = this._pendingStartTheme;
            this._pendingStartTheme = null;
            playThemeSignatureJingle(ctx, pending, "welcome", (this as any).quality ?? 4);
          }
        }).catch(() => {});
      } else {
        this._pendingStartTheme = null;
        playThemeSignatureJingle(ctx, activeTid, "welcome", (this as any).quality ?? 4);
      }
    } else {
      this.playNotes(pool[idx],profile,norm==="WELCOME"||norm==="GAMESTART"?"music":"gameplay");
      if (["STRIKE","DOUBLE","TRIPLE","TURKEY","QUAD","FIVE_PLUS","PERFECT"].includes(norm)) {
        playThemeSignatureJingle(ctx, activeTid, "strike", (this as any).quality ?? 4);
      } else if (["MISS","GUTTER","FOUL"].includes(norm)) {
        playThemeSignatureJingle(ctx, activeTid, "miss", (this as any).quality ?? 4);
      }
    }
    if(norm!=="BUTTON"&&norm!=="TVMESSAGE")this.fx(profile,norm);
    if(BIG_EVENTS.has(norm)){const extra=pool[(idx+1)%4];const start=ctx.currentTime+.42;this.playNotes(extra.map(n=>[n[0],n[1]+.42,n[2],(n[3]??1)*.6]),profile,"fx");}
  }
  welcome(themeId?:string){
if(themeId)this._theme=themeId;this.event("WELCOME",undefined,this._theme);}
  gameStart(themeId?:string){if(themeId)this._theme=themeId;this.event("GAMESTART",undefined,this._theme);}
  gameOver(themeId?:string){this.event("GAMEOVER");}
  strike(){
this.event("STRIKE");} spare(){this.event("SPARE");} double(){this.event("DOUBLE");} triple(){this.event("TRIPLE");} turkey(){this.event("TURKEY");} quad(){this.event("QUAD");} fivePlus(){this.event("FIVE_PLUS");} perfect(){this.event("PERFECT");}
  foul(){
this.event("FOUL");} gutter(){
this.event("GUTTER");} miss(){
this.event("MISS");} split(){this.event("SPLIT");} cameraFailed(){this.event("CAMERA_FAILED");}
  ballRoll(duration=.65){const ctx=this.context();if(!ctx)return;const t=ctx.currentTime;this.noise(t,duration,.045,"gameplay",180);this.tone(95,t,duration,.035,"gameplay",{wave:"sawtooth",filter:260});}
  pinAction(count=1){const ctx=this.context();if(!ctx)return;const t=ctx.currentTime;for(let i=0;i<Math.max(1,Math.min(5,count));i++){const at=t+i*.035;this.noise(at,.09,.12,"gameplay",pickFreq(500,1800));this.tone(pickFreq(160,520),at,.16,.06,"gameplay",{wave:"triangle",harmonic:true});}}
  countdown(n=3){const ev=n===3?"COUNTDOWN3":n===2?"COUNTDOWN2":n===1?"COUNTDOWN1":"BUTTON";this.event(ev);}
  turnChange(){this.event("TURNCHANGE");} tvMessage(){this.event("TVMESSAGE");} button(){this.event("BUTTON");}
  testEvent(type:string,themeId?:string,variant?:number){this.event(type,variant,themeId);}
  previewTheme(themeId:string){this.welcome(themeId);}
  stopAll(){if(!this.ctx)return;for(const source of Array.from(this.activeSources)){try{source.stop();}catch{}}this.activeSources.clear();this.voiceCount=0;}
  resume(){return this.unlock();}
  resetCooldowns(){this.lastEventAt={};}
  destroy(){for(const timer of this.pendingTimers)clearTimeout(timer);this.pendingTimers.clear();this.stopAll();this.disposeNodes();this.unlocked=false;this.voiceCount=0;}
}
function pickFreq(min:number,max:number){return min+Math.random()*(max-min);}

// ─── Индивидуальные тематические мотивы, джинглы и SFX для тем оформления ───
const THEME_SIGNATURE_MOTIFS: Record<string, {
  wave: OscillatorType;
  subWave: OscillatorType;
  strikeNotes: number[];
  strikeDurs: number[];
  welcomeNotes: number[];
  missNotes: number[];
  fxType: "simpsons" | "futurama" | "marvel" | "trikota" | "spongebob" | "watermelon" | "pacman" | "jdm" | "mk" | "mario" | "pro" | "default";
}> = {
  simpsons: {
    wave: "triangle",
    subWave: "sine",
    strikeNotes: [261.63, 329.63, 369.99, 440.0, 392.0, 329.63, 261.63, 523.25],
    strikeDurs: [0.14, 0.12, 0.12, 0.18, 0.14, 0.12, 0.12, 0.28],
    welcomeNotes: [261.63, 329.63, 369.99, 392.0, 523.25],
    missNotes: [392.0, 369.99, 329.63, 261.63, 196.0],
    fxType: "simpsons",
  },
  futurama: {
    wave: "sine",
    subWave: "triangle",
    strikeNotes: [329.63, 329.63, 440.0, 440.0, 493.88, 493.88, 659.25],
    strikeDurs: [0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.3],
    welcomeNotes: [329.63, 440.0, 493.88, 659.25],
    missNotes: [440.0, 392.0, 329.63, 220.0],
    fxType: "futurama",
  },
  marvel: {
    wave: "sawtooth",
    subWave: "triangle",
    strikeNotes: [196.0, 293.66, 261.63, 246.94, 220.0, 392.0, 493.88, 587.33],
    strikeDurs: [0.16, 0.2, 0.12, 0.12, 0.14, 0.16, 0.16, 0.32],
    welcomeNotes: [196.0, 293.66, 392.0, 493.88],
    missNotes: [246.94, 220.0, 196.0, 146.83],
    fxType: "marvel",
  },
  "tri-kota": {
    wave: "triangle",
    subWave: "sine",
    strikeNotes: [523.25, 659.25, 783.99, 659.25, 523.25, 783.99, 1046.5],
    strikeDurs: [0.11, 0.11, 0.15, 0.11, 0.11, 0.14, 0.26],
    welcomeNotes: [523.25, 659.25, 783.99, 1046.5],
    missNotes: [523.25, 493.88, 440.0, 392.0],
    fxType: "trikota",
  },
  spongebob: {
    wave: "triangle",
    subWave: "sine",
    strikeNotes: [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99],
    strikeDurs: [0.1, 0.1, 0.1, 0.12, 0.1, 0.1, 0.26],
    welcomeNotes: [392.0, 493.88, 587.33, 783.99],
    missNotes: [493.88, 440.0, 392.0, 293.66],
    fxType: "spongebob",
  },
  watermelon: {
    wave: "sine",
    subWave: "triangle",
    strikeNotes: [349.23, 440.0, 523.25, 659.25, 698.46, 880.0],
    strikeDurs: [0.11, 0.11, 0.11, 0.13, 0.13, 0.26],
    welcomeNotes: [349.23, 440.0, 523.25, 698.46],
    missNotes: [440.0, 392.0, 349.23, 261.63],
    fxType: "watermelon",
  },
  pacman: {
    wave: "square",
    subWave: "triangle",
    strikeNotes: [493.88, 987.77, 739.99, 622.25, 987.77, 739.99, 622.25, 1046.5],
    strikeDurs: [0.09, 0.09, 0.09, 0.09, 0.09, 0.09, 0.12, 0.24],
    welcomeNotes: [493.88, 987.77, 739.99, 622.25],
    missNotes: [622.25, 587.33, 554.37, 523.25, 493.88, 329.63],
    fxType: "pacman",
  },
  jdm: {
    wave: "sawtooth",
    subWave: "square",
    strikeNotes: [220.0, 246.94, 293.66, 329.63, 440.0, 493.88, 659.25],
    strikeDurs: [0.09, 0.09, 0.09, 0.1, 0.1, 0.12, 0.25],
    welcomeNotes: [220.0, 329.63, 440.0, 659.25],
    missNotes: [329.63, 246.94, 164.81, 110.0],
    fxType: "jdm",
  },
  "mortal-kombat": {
    wave: "sawtooth",
    subWave: "square",
    strikeNotes: [220.0, 220.0, 261.63, 220.0, 293.66, 220.0, 329.63, 293.66],
    strikeDurs: [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.14, 0.24],
    welcomeNotes: [220.0, 261.63, 293.66, 329.63],
    missNotes: [220.0, 196.0, 164.81, 110.0],
    fxType: "mk",
  },
  mario: {
    wave: "square",
    subWave: "triangle",
    strikeNotes: [659.25, 659.25, 659.25, 523.25, 659.25, 783.99, 392.0],
    strikeDurs: [0.1, 0.12, 0.12, 0.1, 0.12, 0.18, 0.25],
    welcomeNotes: [523.25, 659.25, 783.99, 1046.5],
    missNotes: [493.88, 698.46, 698.46, 659.25, 587.33, 523.25],
    fxType: "mario",
  },
  "pro-league": {
    wave: "triangle",
    subWave: "sawtooth",
    strikeNotes: [261.63, 329.63, 392.0, 523.25, 392.0, 523.25, 659.25],
    strikeDurs: [0.11, 0.11, 0.11, 0.15, 0.11, 0.13, 0.28],
    welcomeNotes: [261.63, 392.0, 523.25, 659.25],
    missNotes: [329.63, 293.66, 261.63, 196.0],
    fxType: "pro",
  },
};

function playThemeSignatureJingle(
  ctx: AudioContext | null,
  themeId: string | undefined,
  kind: "strike" | "welcome" | "miss",
  quality = 4
) {
  if (!ctx || !themeId) return;
  const pluginAudio = (PLUGIN_THEMES as any)?.[themeId]?.audio;
  const themeJingle = kind === "strike"
    ? pluginAudio?.strikeJingle
    : kind === "welcome"
    ? pluginAudio?.welcomeJingle
    : pluginAudio?.missJingle;

  const fallbackSig = THEME_SIGNATURE_MOTIFS[themeId];
  const notes: number[] | undefined = themeJingle?.notes || (
    fallbackSig
      ? (kind === "strike" ? fallbackSig.strikeNotes : kind === "welcome" ? fallbackSig.welcomeNotes : fallbackSig.missNotes)
      : (pluginAudio?.scale?.length >= 4
          ? (kind === "strike"
              ? [...pluginAudio.scale.slice(0, 6), pluginAudio.scale[pluginAudio.scale.length - 1]]
              : kind === "welcome"
              ? [pluginAudio.scale[0], pluginAudio.scale[2], pluginAudio.scale[4], pluginAudio.scale[pluginAudio.scale.length - 1]]
              : [pluginAudio.scale[3], pluginAudio.scale[2], pluginAudio.scale[1], pluginAudio.scale[0]])
          : undefined)
  );
  if (!notes || !notes.length) return;

  const q = Math.max(1, Math.min(4, Math.round(Number(quality) || 3)));
  // Градация инструментов: q=1 (8-бит) -> 2, q=2 (Ретро) -> 4, q=3 (Полифония) -> 6, q=4 (Ультра) -> 32
  const durs: number[] = themeJingle?.durs || (kind === "strike" && fallbackSig?.strikeDurs ? fallbackSig.strikeDurs : notes.map(() => 0.12));
  const baseWave: OscillatorType = q === 1 ? "square" : (themeJingle?.wave || fallbackSig?.wave || pluginAudio?.leadWave || "triangle");
  const subWave: OscillatorType = q === 1 ? "triangle" : (themeJingle?.subWave || fallbackSig?.subWave || pluginAudio?.subWave || "sine");
  const slide: number | undefined = themeJingle?.slide;
  const isMk = themeId === "mortal-kombat" || pluginAudio?.fx === "mk_gong";
  const isMiniTrack = notes.length >= 24;

  try {
    const startT = ctx.currentTime + 0.02;
    const totalSec = durs.reduce((acc, d) => acc + (isMiniTrack ? d : d * 0.94), 0);

    // Мастер-компрессор для чистого и плотного сведения всех 32 инструментов без клиппинга
    const masterOut = ctx.createDynamicsCompressor();
    masterOut.threshold.setValueAtTime(-16, startT);
    masterOut.knee.setValueAtTime(14, startT);
    masterOut.ratio.setValueAtTime(5, startT);
    masterOut.attack.setValueAtTime(0.004, startT);
    masterOut.release.setValueAtTime(0.18, startT);
    masterOut.connect(ctx.destination);

    const makePan = (panVal: number): AudioNode => {
      if (q >= 3 && typeof (ctx as any).createStereoPanner === "function") {
        const p = ctx.createStereoPanner();
        p.pan.setValueAtTime(Math.max(-1, Math.min(1, panVal)), startT);
        p.connect(masterOut);
        return p;
      }
      return masterOut;
    };

    const panWideL = makePan(-0.85);
    const panWideR = makePan(0.85);
    const panL = makePan(-0.55);
    const panR = makePan(0.55);
    const panMidL = makePan(-0.28);
    const panMidR = makePan(0.28);

    // Шумовой буфер для ударных (q >= 3: Snare, q === 4: 7 шумовых/перкуссионных слоёв)
    let noiseBuf: AudioBuffer | null = null;
    if (q >= 3) {
      const bufLen = Math.max(1, Math.floor(ctx.sampleRate * 0.28));
      noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) ch[i] = Math.random() * 2 - 1;
    }

    // ─── УДАРНАЯ И ПЕРКУССИОННАЯ СЕКЦИЯ (q === 4 -> 10 инструментов) ───
    if (q >= 2 && (isMiniTrack || kind === "strike" || q === 4)) {
      const themeBpm = Math.max(85, Math.min(165, Number(pluginAudio?.tempoBpm) || 120));
      const beatStep = 60 / themeBpm;
      const beats = Math.max(2, Math.floor(totalSec / beatStep));
      for (let b = 0; b < beats; b++) {
        const bt = startT + b * beatStep;

        // [1] Sub Kick 808 (q >= 2)
        const kOsc = ctx.createOscillator();
        const kGain = ctx.createGain();
        kOsc.type = "sine";
        kOsc.frequency.setValueAtTime(148, bt);
        kOsc.frequency.exponentialRampToValueAtTime(35, bt + 0.16);
        kGain.gain.setValueAtTime(0.001, bt);
        kGain.gain.exponentialRampToValueAtTime(q === 4 ? 0.24 : 0.20, bt + 0.008);
        kGain.gain.exponentialRampToValueAtTime(0.0008, bt + 0.23);
        kOsc.connect(kGain);
        kGain.connect(masterOut);
        kOsc.start(bt);
        kOsc.stop(bt + 0.25);

        if (q === 4) {
          // [2] Mid Punch Kick
          const mKick = ctx.createOscillator();
          const mGain = ctx.createGain();
          mKick.type = "triangle";
          mKick.frequency.setValueAtTime(260, bt);
          mKick.frequency.exponentialRampToValueAtTime(58, bt + 0.085);
          mGain.gain.setValueAtTime(0.13, bt);
          mGain.gain.exponentialRampToValueAtTime(0.0008, bt + 0.10);
          mKick.connect(mGain);
          mGain.connect(masterOut);
          mKick.start(bt);
          mKick.stop(bt + 0.11);

          // [3] Transient Kick Click
          const cOsc = ctx.createOscillator();
          const cGain = ctx.createGain();
          cOsc.type = "sine";
          cOsc.frequency.setValueAtTime(1250, bt);
          cOsc.frequency.exponentialRampToValueAtTime(180, bt + 0.03);
          cGain.gain.setValueAtTime(0.09, bt);
          cGain.gain.exponentialRampToValueAtTime(0.0008, bt + 0.04);
          cOsc.connect(cGain);
          cGain.connect(masterOut);
          cOsc.start(bt);
          cOsc.stop(bt + 0.045);
        }

        // [4] Snare Noise Body (q >= 3) + [5,6] Snare High Snap & Tonal Shell (q === 4)
        if (q >= 3 && b % 2 === 1 && noiseBuf) {
          const sSrc = ctx.createBufferSource();
          sSrc.buffer = noiseBuf;
          const sFilter = ctx.createBiquadFilter();
          sFilter.type = "bandpass";
          sFilter.frequency.setValueAtTime(1850, bt);
          sFilter.Q.setValueAtTime(1.1, bt);
          const sGain = ctx.createGain();
          sGain.gain.setValueAtTime(0.001, bt);
          sGain.gain.exponentialRampToValueAtTime(0.13, bt + 0.006);
          sGain.gain.exponentialRampToValueAtTime(0.0008, bt + 0.17);
          sSrc.connect(sFilter);
          sFilter.connect(sGain);
          sGain.connect(masterOut);
          sSrc.start(bt);
          sSrc.stop(bt + 0.19);

          if (q === 4) {
            // [5] Snare High Snap
            const snapSrc = ctx.createBufferSource();
            snapSrc.buffer = noiseBuf;
            const snapF = ctx.createBiquadFilter();
            snapF.type = "highpass";
            snapF.frequency.setValueAtTime(4200, bt);
            const snapG = ctx.createGain();
            snapG.gain.setValueAtTime(0.075, bt);
            snapG.gain.exponentialRampToValueAtTime(0.0006, bt + 0.13);
            snapSrc.connect(snapF);
            snapF.connect(snapG);
            snapG.connect(panMidR);
            snapSrc.start(bt);
            snapSrc.stop(bt + 0.14);

            // [6] Snare Tonal Shell
            const sBody = ctx.createOscillator();
            const sBodyGain = ctx.createGain();
            sBody.type = "triangle";
            sBody.frequency.setValueAtTime(205, bt);
            sBody.frequency.exponentialRampToValueAtTime(92, bt + 0.09);
            sBodyGain.gain.setValueAtTime(0.11, bt);
            sBodyGain.gain.exponentialRampToValueAtTime(0.0008, bt + 0.11);
            sBody.connect(sBodyGain);
            sBodyGain.connect(panMidL);
            sBody.start(bt);
            sBody.stop(bt + 0.12);
          }
        }

        // [7,8,9,10] Stereo Closed Hats L/R + Open Hat + Percussive Rim/Clap (q === 4)
        if (q === 4 && noiseBuf) {
          for (let h = 0; h < 4; h++) {
            const ht = bt + h * (beatStep / 4);
            if (ht > startT + totalSec) break;
            const hSrc = ctx.createBufferSource();
            hSrc.buffer = noiseBuf;
            const hFilter = ctx.createBiquadFilter();
            hFilter.type = "highpass";
            const isOpen = h === 2;
            hFilter.frequency.setValueAtTime(isOpen ? 6200 : (h % 2 === 0 ? 8400 : 9200), ht);
            const hGain = ctx.createGain();
            hGain.gain.setValueAtTime(0.001, ht);
            hGain.gain.exponentialRampToValueAtTime(isOpen ? 0.055 : 0.032, ht + 0.003);
            hGain.gain.exponentialRampToValueAtTime(0.0005, ht + (isOpen ? 0.095 : 0.04));
            hSrc.connect(hFilter);
            hFilter.connect(hGain);
            hGain.connect(isOpen ? panWideR : (h % 2 === 0 ? panMidL : panMidR));
            hSrc.start(ht);
            hSrc.stop(ht + 0.105);

            // [10] Percussive Rim / Clap на синкопе
            if (h === 3) {
              const pSrc = ctx.createBufferSource();
              pSrc.buffer = noiseBuf;
              const pF = ctx.createBiquadFilter();
              pF.type = "bandpass";
              pF.frequency.setValueAtTime(1350, ht);
              pF.Q.setValueAtTime(3.0, ht);
              const pG = ctx.createGain();
              pG.gain.setValueAtTime(0.045, ht);
              pG.gain.exponentialRampToValueAtTime(0.0005, ht + 0.055);
              pSrc.connect(pF);
              pF.connect(pG);
              pG.connect(panWideL);
              pSrc.start(ht);
              pSrc.stop(ht + 0.06);
            }
          }
        }
      }
    }

    // ─── МЕЛОДИЧЕСКИЕ, БАСОВЫЕ И ОРКЕСТРОВЫЕ ИНСТРУМЕНТЫ (q === 4 -> +22 голоса = 32 инструмента) ───
    let t = startT;
    notes.forEach((freq, idx) => {
      const dur = durs[idx] || 0.125;
      if (!freq || freq <= 0) { t += isMiniTrack ? dur : dur * 0.94; return; }
      const isLast = idx === notes.length - 1;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.Q.setValueAtTime(q === 1 ? 0.7 : isMk ? 5.0 : 2.5, t);
      filter.frequency.setValueAtTime(q === 1 ? 4200 : q === 4 ? 4100 : 2500, t);
      filter.frequency.exponentialRampToValueAtTime(q === 1 ? 2600 : isMk ? 780 : 980, t + dur);

      const masterGain = ctx.createGain();
      const peakGain = q === 1 ? 0.12 : q === 2 ? 0.11 : q === 3 ? 0.095 : 0.075;
      masterGain.gain.setValueAtTime(0.001, t);
      masterGain.gain.exponentialRampToValueAtTime(peakGain, t + 0.01);
      masterGain.gain.exponentialRampToValueAtTime(0.0008, t + dur * 0.95);
      filter.connect(masterGain);
      masterGain.connect(masterOut);

      const addVoice = (
        vWave: OscillatorType,
        vFreq: number,
        detuneCents: number,
        vGain: number,
        dest: AudioNode,
        applySlide = false
      ) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = vWave;
        osc.frequency.setValueAtTime(vFreq, t);
        if (detuneCents !== 0) osc.detune.setValueAtTime(detuneCents, t);
        if (applySlide && slide && slide > 0) {
          osc.frequency.exponentialRampToValueAtTime(vFreq * slide, t + dur * 0.85);
        }
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.002, vGain), t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0005, t + dur * 0.95);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + dur + 0.012);
      };

      // [11] Главный лид (все режимы: q >= 1)
      addVoice(baseWave, freq, q >= 2 ? (q === 4 ? -7 : -6) : 0, peakGain * 0.85, q >= 3 ? panL : filter, true);
      // [12] Основной бас (-1 октава, все режимы: q >= 1)
      addVoice(subWave, freq * 0.5, 0, peakGain * 0.90, filter, false);
      // [13] Второй расстроенный лид (q >= 2: Ретро / Полифония / Ультра)
      if (q >= 2) {
        addVoice(baseWave, freq, q === 4 ? 7 : 6, peakGain * 0.85, q >= 3 ? panR : filter, true);
      }
      // [14] Силовая квинта (q >= 3: Полифония / Ультра)
      if (q >= 3) {
        addVoice("triangle", freq * 1.4983, q === 4 ? -5 : 0, peakGain * 0.55, q === 4 ? panMidL : filter, false);
      }

      // ─── ДОПОЛНИТЕЛЬНЫЕ 18 ГОЛОСОВ В РЕЖИМЕ УЛЬТРА (q === 4 -> итого 32 инструмента) ───
      if (q === 4) {
        // Басовая секция (ещё 4 инструмента: #15..#18)
        addVoice("sine", freq * 0.25, 0, peakGain * 0.65, masterOut, false);           // #15 Infra Sub Sine (-2 oct)
        addVoice("sawtooth", freq * 0.5, -9, peakGain * 0.45, panMidL, false);          // #16 Detuned Rave Bass L
        addVoice("sawtooth", freq * 0.5, 9, peakGain * 0.45, panMidR, false);           // #17 Detuned Rave Bass R
        addVoice("triangle", freq * 0.5, 0, peakGain * 0.50, masterOut, false);         // #18 Triangle Warmth Bass

        // Секция SuperSaw-лидов и унисонов (ещё 5 инструментов: #19..#23)
        addVoice(baseWave, freq, 0, peakGain * 0.65, filter, true);                     // #19 Lead Core Center
        addVoice(baseWave, freq, -16, peakGain * 0.52, panWideL, true);                 // #20 SuperSaw Wide L2
        addVoice(baseWave, freq, 16, peakGain * 0.52, panWideR, true);                  // #21 SuperSaw Wide R2
        addVoice("square", freq, -4, peakGain * 0.28, panMidL, true);                   // #22 Square Bite Layer
        addVoice("triangle", freq, 4, peakGain * 0.48, panMidR, true);                  // #23 Triangle Formant Lead

        // Оркестровая и гармоническая секция (ещё 9 инструментов: #24..#32)
        addVoice("triangle", freq * 0.7491, 0, peakGain * 0.42, filter, false);         // #24 Lower Fifth Power
        addVoice("triangle", freq * 1.4983, 5, peakGain * 0.48, panMidR, false);        // #25 Upper Fifth Power R
        addVoice("sine", freq * 1.1892, -4, peakGain * 0.36, panL, false);              // #26 Harmonic Third L
        addVoice("sine", freq * 1.1892, 6, peakGain * 0.36, panR, false);               // #27 Harmonic Third R
        addVoice("sine", freq, -8, peakGain * 0.40, panWideL, false);                   // #28 Warm Choir Pad L
        addVoice("sine", freq, 8, peakGain * 0.40, panWideR, false);                    // #29 Warm Choir Pad R
        addVoice("sine", freq * 2.0, -6, idx % 2 === 0 ? peakGain * 0.45 : peakGain * 0.25, panMidL, false); // #30 Octave Sparkle Arp L
        addVoice("sine", freq * 2.0, 6, idx % 2 === 0 ? peakGain * 0.45 : peakGain * 0.25, panMidR, false);  // #31 Octave Sparkle Arp R
        if (idx % 2 === 0 || isLast) {
          addVoice("sine", freq * 3.0, 0, peakGain * 0.26, masterOut, false);           // #32 High Crystal Bell (+2 oct)
        }
      }

      // Шаолиньский гонг в финале джинглов Mortal Kombat (q >= 3)
      if (isMk && isLast && q >= 3) {
        [146.83, 211.0, 298.5, 412.0, 587.33].forEach((gFreq, gIdx) => {
          const gOsc = ctx.createOscillator();
          const gGain = ctx.createGain();
          gOsc.type = gIdx % 2 === 0 ? "sine" : "triangle";
          gOsc.frequency.setValueAtTime(gFreq, t);
          gOsc.frequency.exponentialRampToValueAtTime(gFreq * 0.96, t + 0.9);
          gGain.gain.setValueAtTime(0.001, t);
          gGain.gain.exponentialRampToValueAtTime(0.095 / (gIdx + 1), t + 0.015);
          gGain.gain.exponentialRampToValueAtTime(0.0005, t + 0.95);
          gOsc.connect(gGain);
          gGain.connect(masterOut);
          gOsc.start(t);
          gOsc.stop(t + 1.0);
        });
      }

      t += isMiniTrack ? dur : dur * 0.94;
    });
  } catch {}
}

export const tvSounds=new TVSoundEngine();
export type {SoundCategory,SoundQuality,TVSoundSettings};
