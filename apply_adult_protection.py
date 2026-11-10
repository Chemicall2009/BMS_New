#!/usr/bin/env python3
"""BoWSys - password protection for 18+ mode + expanded swear pool."""
from __future__ import annotations
import argparse, json, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(t, encoding="utf-8")

def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ═══════════════════════════════════════════════════════════════════════════
# 1. settings_manager.py: adultPassword
# ═══════════════════════════════════════════════════════════════════════════
def patch_settings_manager(dry):
    rel = "server/modules/settings_manager.py"
    text = _r(rel)
    if '"adultPassword"' in text:
        return _skip("adultPassword already in DEFAULT_SETTINGS")
    anchor = '"strikeModifierWindowMs": 2600,'
    if anchor not in text:
        return _fail("strikeModifierWindowMs anchor not found")
    text = text.replace(anchor, anchor + '\n        "adultPassword": "boss1",', 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("DEFAULT_SETTINGS: +adultPassword=boss1", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. data/settings.json: adultPassword
# ═══════════════════════════════════════════════════════════════════════════
def patch_settings_json(dry):
    rel = "data/settings.json"
    fp = ROOT / rel
    if not fp.is_file():
        return _fail("data/settings.json not found")
    try:
        data = json.loads(fp.read_text(encoding="utf-8"))
    except Exception as e:
        return _fail(f"parse error: {e}")
    gs = data.setdefault("gameSettings", {})
    if gs.get("adultPassword") == "boss1":
        return _skip("adultPassword=boss1 already in settings.json")
    gs["adultPassword"] = "boss1"
    if not dry:
        _backup(rel)
        fp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return _ok("data/settings.json: +adultPassword=boss1", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. /tone: password check
# ═══════════════════════════════════════════════════════════════════════════
def patch_tone_endpoint(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if "BoWSys: adult tone requires password" in text:
        return _skip("/tone already protected")
    
    old = '''        tone = str(payload.get("tone", "")).lower().strip()
        if tone not in ("standard", "kids", "adult"):
            raise HTTPException(400, f"tone must be standard|kids|adult, got {tone!r}")
        old = lane.get("tone", "standard")'''
    
    new = '''        tone = str(payload.get("tone", "")).lower().strip()
        if tone not in ("standard", "kids", "adult"):
            raise HTTPException(400, f"tone must be standard|kids|adult, got {tone!r}")
        # BoWSys: adult tone requires password
        if tone == "adult":
            _gs = settings_mgr.get().get("gameSettings") or {}
            _expected = str(_gs.get("adultPassword") or "boss1")
            _provided = str(payload.get("password") or payload.get("adult_password") or "")
            if _provided != _expected:
                logger.warning("Lane %d: adult tone rejected - wrong password", lane_id)
                raise HTTPException(403, "Пароль для режима 18+ неверный")
        old = lane.get("tone", "standard")'''
    
    if old not in text:
        return _fail("/tone anchor not found")
    text = text.replace(old, new, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("/tone: +adult password check", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. /start: password check if tone=adult
# ═══════════════════════════════════════════════════════════════════════════
def patch_start_endpoint(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if "BoWSys: adult tone at start requires password" in text:
        return _skip("/start already protected")
    
    old = '''        tone = payload.get("tone", "standard")

        state_mgr.start_game(lane_id, players, duration, tariff, payment_type, mode=mode, games=games, tone=tone)'''
    
    new = '''        tone = payload.get("tone", "standard")
        # BoWSys: adult tone at start requires password
        if tone == "adult":
            _gs = settings_mgr.get().get("gameSettings") or {}
            _expected = str(_gs.get("adultPassword") or "boss1")
            _provided = str(payload.get("adult_password") or payload.get("password") or "")
            if _provided != _expected:
                logger.warning("Lane %d: start with adult tone rejected - wrong password", lane_id)
                raise HTTPException(403, "Пароль для режима 18+ неверный")

        state_mgr.start_game(lane_id, players, duration, tariff, payment_type, mode=mode, games=games, tone=tone)'''
    
    if old not in text:
        return _fail("/start anchor not found")
    text = text.replace(old, new, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("/start: +adult password check", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 5. AdminPanel: replace LaneToneSelector (self-contained with prompt)
# ═══════════════════════════════════════════════════════════════════════════
NEW_TONE_SELECTOR = '''
// BoWSys: выбор режима (tone) с паролем для 18+
const LANE_TONES: { value: string; label: string }[] = [
  { value: "standard", label: "Стандарт" },
  { value: "kids",     label: "Детский" },
  { value: "adult",    label: "18+" },
];

function LaneToneSelector({ laneId, currentTone }: {
  laneId: number;
  currentTone?: string;
}) {
  const tone = currentTone || "standard";
  const [busy, setBusy] = React.useState(false);

  const apply = async (newTone: string, password?: string) => {
    setBusy(true);
    try {
      const r = await fetch(`/api/lanes/${laneId}/tone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tone: newTone, password }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.detail || `HTTP ${r.status}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleChange = async (newTone: string) => {
    if (newTone === tone) return;
    if (newTone === "adult") {
      const pwd = window.prompt("Пароль для режима 18+:", "");
      if (pwd === null) return;
      try {
        await apply(newTone, pwd);
      } catch (e: any) {
        alert("Ошибка: " + (e?.message || "неверный пароль"));
      }
    } else {
      try {
        await apply(newTone);
      } catch (e: any) {
        alert("Ошибка: " + (e?.message || "сеть"));
      }
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
        Режим
      </span>
      <select
        value={tone}
        onChange={(e) => handleChange(e.target.value)}
        disabled={busy}
        className="flex-1 min-w-0 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold outline-none focus:border-blue-500 cursor-pointer disabled:opacity-50"
      >
        {LANE_TONES.map(t => (
          <option key={t.value} value={t.value}>{t.label}</option>
        ))}
      </select>
    </div>
  );
}
'''

def patch_tone_selector(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    text = _r(rel)
    if "BoWSys: выбор режима (tone) с паролем для 18+" in text:
        return _skip("LaneToneSelector already self-contained")
    
    # Find existing LaneToneSelector component and replace
    # from "const LANE_TONES" or "function LaneToneSelector" to matching closing
    m_start = re.search(r'// BoWSys: выбор режима \(tone\) на карточке дорожки|const LANE_TONES|function LaneToneSelector', text)
    if not m_start:
        return _fail("LaneToneSelector definition not found")
    
    # Find the closing of function LaneToneSelector - look for "\n}" that ends the function
    func_start = text.find("function LaneToneSelector", m_start.start())
    if func_start < 0:
        return _fail("function LaneToneSelector keyword not found")
    
    # Find matching brace for function body
    brace_pos = text.find("{", func_start + len("function LaneToneSelector"))
    if brace_pos < 0:
        return _fail("opening brace not found")
    depth = 1
    i = brace_pos + 1
    while i < len(text) and depth > 0:
        c = text[i]
        if c == '{': depth += 1
        elif c == '}': depth -= 1
        i += 1
    
    # Include trailing newline(s)
    end = i
    while end < len(text) and text[end] in "\n\r": end += 1
    
    # Also remove old setLaneTone function if present
    old_tone_helper_start = text.find("async function setLaneTone", end)
    old_helper_end = end
    if old_tone_helper_start >= 0 and old_tone_helper_start - end < 10:
        # setLaneTone follows immediately
        helper_brace = text.find("{", old_tone_helper_start)
        if helper_brace >= 0:
            depth2 = 1
            j = helper_brace + 1
            while j < len(text) and depth2 > 0:
                if text[j] == '{': depth2 += 1
                elif text[j] == '}': depth2 -= 1
                j += 1
            old_helper_end = j
            while old_helper_end < len(text) and text[old_helper_end] in "\n\r": old_helper_end += 1
    
    # Replace from m_start.start() to old_helper_end
    start = m_start.start()
    new_text = text[:start] + NEW_TONE_SELECTOR + "\n" + text[old_helper_end:]
    if not dry: _backup(rel); _w(rel, new_text)
    return _ok("LaneToneSelector: self-contained (prompt for 18+)", dry)


def patch_tone_jsx(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    text = _r(rel)
    if 'onChange={async (t) => { await setLaneTone(lane.id, t); }}' not in text:
        return _skip("Tone JSX already clean (no old onChange)")
    # Remove old onChange from JSX
    old = '<LaneToneSelector \n            laneId={lane.id} \n            currentTone={(lane as any).tone} \n            onChange={async (t) => { await setLaneTone(lane.id, t); }} \n          />'
    # Be flexible — try multiple formats
    patterns = [
        (r'<LaneToneSelector\s+laneId=\{lane\.id\}\s+currentTone=\{\(lane as any\)\.tone\}\s+onChange=\{[^}]*?setLaneTone[^}]*?\}\s*/>',
         '<LaneToneSelector laneId={lane.id} currentTone={(lane as any).tone} />'),
    ]
    replaced = False
    for pat, repl in patterns:
        new_text, n = re.subn(pat, repl, text)
        if n > 0:
            text = new_text
            replaced = True
            break
    if not replaced:
        return _fail("could not replace LaneToneSelector JSX")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("LaneToneSelector JSX: removed old onChange", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 6. App.tsx: handleStartGame prompt for adult
# ═══════════════════════════════════════════════════════════════════════════
def patch_handle_start(dry):
    rel = "src/App.tsx"
    text = _r(rel)
    if "BoWSys: adult tone at start — prompt" in text:
        return _skip("handleStartGame already protected")
    
    old = '''  const handleStartGame = (laneId: number, players: string[], duration: number, tariffId: string, paymentType: "prepaid" | "postpaid", tone: string = "standard") => {
    const tariff = (tariffs || []).find((t: any) => t.id === tariffId);
    postJson(`/api/lanes/${laneId}/start`, { players, duration, tariff, payment_type: paymentType, mode: "time", games: 0, tone });
  };'''
    
    new = '''  const handleStartGame = (laneId: number, players: string[], duration: number, tariffId: string, paymentType: "prepaid" | "postpaid", tone: string = "standard") => {
    const tariff = (tariffs || []).find((t: any) => t.id === tariffId);
    const payload: any = { players, duration, tariff, payment_type: paymentType, mode: "time", games: 0, tone };
    // BoWSys: adult tone at start — prompt for password
    if (tone === "adult") {
      const pwd = window.prompt("Пароль для режима 18+:", "");
      if (pwd === null) return;
      payload.adult_password = pwd;
    }
    postJson(`/api/lanes/${laneId}/start`, payload).then((res: any) => {
      if (res === null) {
        // postJson already called notify() on error
      }
    });
  };'''
    
    if old not in text:
        return _fail("handleStartGame anchor not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("App.tsx: handleStartGame prompts for adult password", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 7. TvPanel: replace TONE_BANNER entirely
# ═══════════════════════════════════════════════════════════════════════════
NEW_TONE_BANNER = '''const TONE_BANNER: Record<string, Record<string, string[]>> = {
  // BoWSys: tone banner v2 — adult expanded (долбоёб, ебанат, хуйлапан и др.),
  //   kids safe (никогда не срабатывает — kids идёт по ветке KIDS_ICONS с эмодзи)
  kids: {
    STRIKE: ["МОЛОДЕЦ! СТРАЙК!", "УХ ТЫ!"],
    SPARE: ["КЛАСС! СПЭР!", "ЗДОРОВО!"],
    DOUBLE: ["ДВА ПОДРЯД!", "ТАК ДЕРЖАТЬ!"],
    TURKEY: ["ТЫ СУПЕР!", "ВОТ ЭТО ДА!"],
    QUAD: ["4 СТРАЙКА!", "ВОЛШЕБНО!"],
    FIVE_PLUS: ["5+!", "ТЫ ЗВЕЗДА!"],
    PERFECT: ["ИДЕАЛЬНО!"],
    FOUL: ["ОЙ! ЗАСТУП"],
    GUTTER: ["ПОЧТИ!", "ЕЩЁ РАЗОК!"],
    MISS: ["НЕ РАССТРАИВАЙСЯ!", "ВСЁ ПОЛУЧИТСЯ!"],
    SPLIT: ["СЛОЖНО, НО МОЖНО!"],
  },
  adult: {
    STRIKE: [
      "ЕБАТЬ, СТРАЙК!",
      "НУ НАКОНЕЦ-ТО, БЛЯДЬ!",
      "ВОТ ЭТО ПО-НАШЕМУ, ХУЙНЯ!",
      "ХУЯК — И ВСЁ, БЛЯДЬ!",
      "КРАСАВА, ЧЁРТ ВОЗЬМИ!",
      "ЕБАНАТ, КРАСИВО!",
      "ДОЛБОЁБ, ТЫ В ОГНЕ!",
      "ХУЙЛАПАН, ЗАЧЁТ!",
      "ЕБЛАН, А МОЖЕШЬ ЖЕ!",
      "МУДИЛА, ЭТО ЖЕ ЖЕСТЬ!",
      "ЗАЛУПА, ДАВАЙ ЕЩЁ!",
      "ПИЗДЮК, КРАСАВА!",
      "ХУЙЛО, СТРАЙК ЗАЧЁТНЫЙ!",
      "ЕБАНАТИК, КАК ТАК-ТО?",
      "ДОЛБАЁБ, ЭТО ЛЕГЕНДА!",
      "ОХУЕТЬ, ЕБАНАТ, КРАСИВО!",
      "ДОЛБОЁБ, ТАК ДЕРЖАТЬ!",
      "ХУЙЛАПАН, МАСТЕР СПОРТА!",
      "ЕБАНАШКА, ДА ТЫ БОГ!",
      "ПИЗДЮЛЯ, ВОТ ЭТО ДА!",
    ],
    SPARE: [
      "НУ НАКОНЕЦ-ТО, БЛЯДЬ!",
      "СПЭР, ЧЁРТ ВОЗЬМИ!",
      "ВЫТАЩИЛ, ХИТРЮГА ХУЕВ!",
      "ЕЛЕ-ЕЛЕ, БЛЯДЬ, НО ВЫШЛО!",
      "СОБРАЛСЯ, НАКОНЕЦ!",
      "ХОТЬ ЧТО-ТО, ПИЗДЕЦ!",
      "ЕБАНАТ, ВЫКРУТИЛСЯ!",
      "ДОЛБОЁБ, ВЫТАЩИЛ!",
      "ХУЙЛАПАН, СПАСИБО!",
      "МУДИЛА, НО КРАСИВО!",
      "ЕБЛАН, НЕ ПОСРАМИЛСЯ!",
      "ЗАЛУПА, СОБРАЛСЯ!",
      "ПИЗДЮК, СПЭР ЕСТЬ!",
    ],
    DOUBLE: [
      "ДВА! НЕПЛОХО, ЧЁРТ!",
      "ДА ТЫ В УДАРЕ, БЛЯДЬ!",
      "ДВОЙНОЙ — УЖЕ НЕ СЛУЧАЙНОСТЬ!",
      "ТАК И ДАЛЬШЕ, ХУЙНЯ, ПОЕХАЛИ!",
      "ОХУЕННО, ПРОДОЛЖАЙ!",
      "ЕБАНАТ, ДВА ПОДРЯД!",
      "ДОЛБОЁБ, ТАК ДЕРЖАТЬ!",
      "ХУЙЛАПАН, ДАВАЙ ТРЕТИЙ!",
      "МУДИЛА, ВОТ ЭТО ДА!",
    ],
    TRIPLE: [
      "ХЕТ-ТРИК, БЛЯДЬ!",
      "ТРИ! ОХУЕННО!",
      "ТАК ДЕРЖАТЬ, КРАСАВА!",
      "ТРИ ПОДРЯД — ЭТО ЖАРА!",
      "ХУЯК-ХУЯК-ХУЯК, БЛЯДЬ!",
      "ТРОЙНОЙ, СУКА, КРАСИВО!",
      "ЕБАНАТ, ТРИ ПОДРЯД!",
      "ДОЛБОЁБ, ТЫ В ОГНЕ!",
      "ХУЙЛАПАН, ХЕТ-ТРИК!",
      "ЕБЛАН, НИ ХУЯ СЕБЕ!",
    ],
    TURKEY: [
      "ОХУЕТЬ, ТУРКИ!",
      "ТРИ ПОДРЯД, КРАСАВА!",
      "ХУЙ ТЕБЯ ПОБЕДИТ, ТЫ В ОГНЕ!",
      "ТУРКИ! СУКА, КРАСИВО!",
      "ВОТ ЭТО ЕБАТЬ-КОЛЕСИТЬ!",
      "ТЫ БОГ БОУЛИНГА, БЛЯДЬ!",
      "ЕБАНАТ, ТУРКИ!",
      "ДОЛБОЁБ, ТЫ ЛЕГЕНДА!",
      "ХУЙЛАПАН, В ОГНЕ!",
      "ЕБЕНЬ, ТУРКИ!",
    ],
    QUAD: [
      "4 СТРАЙКА! ОХУЕННО!",
      "ЧЕТЫРЕ ПОДРЯД — ЭТО ЖЕСТЬ, БЛЯДЬ!",
      "ДА ТЫ МАШИНА, ХУЙНЯ!",
      "ПИЗДЕЦ КАК КРАСИВО!",
      "4! ТЕПЕРЬ НЕ ОБОСРИСЬ!",
      "ОХУЕТЬ, ДА ТЫ ПРОФИ!",
      "ЕБАНАТ, ЧЕТЫРЕ!",
      "ДОЛБОЁБ, ЭТО ЖЕСТЬ!",
      "ХУЙЛАПАН, МАШИНА!",
    ],
    FIVE_PLUS: [
      "5+! ТЫ МОНСТР!",
      "ПИЗДЕЦ, КАК ТЫ ЭТО ДЕЛАЕШЬ?",
      "ОХУЕННЫЙ ПОТОК, БЛЯДЬ!",
      "5+ СТРАЙКОВ — ЭТО СРАНАЯ ЛЕГЕНДА!",
      "НИ ХУЯ СЕБЕ, КРАСАВА!",
      "ТАК ДЕРЖАТЬ, ТЫ ЛУЧШИЙ!",
      "ЕБАНАТ, 5+!",
      "ДОЛБОЁБ, ТЫ БОГ!",
      "ХУЙЛАПАН, 5+!",
    ],
    PERFECT: [
      "300! ЕБАТЬ ТЫ КРУТ!",
      "ИДЕАЛЬНО, БЛЯДЬ! 300!",
      "ПЕРФЕКТ! ОХУЕТЬ!",
      "12 СТРАЙКОВ, ПИЗДЕЦ!",
      "ЭТО НЕ РЕАЛЬНО, СУКА!",
      "300, ХУЙ ТАМ, ЭТО ИСТОРИЯ!",
      "ЕБАНАТ, ИДЕАЛЬНО!",
      "ДОЛБОЁБ, 300 ОЧКОВ!",
      "ХУЙЛАПАН, ТЫ ЛЕГЕНДА БОУЛИНГА!",
      "ЕБЛАН, 300 — ЭТО БОГ!",
    ],
    FOUL: [
      "ТВОЮ МАТЬ, ЗАСТУП!",
      "КУДА ЛЕЗЕШЬ, БЛЯДЬ?",
      "РУКИ ИЗ ЖОПЫ!",
      "СУКА, НУ КАК ТАК-ТО?",
      "ЗАСТУП, ХУЙНЯ КАКАЯ-ТО!",
      "ЕБАНАТ, КУДА ЛЕЗЕШЬ?",
      "ДОЛБОЁБ, ЗАСТУП!",
      "ХУЙЛАПАН, ТЫ КУДА?!",
      "МУДИЛА, АККУРАТНЕЕ!",
    ],
    GUTTER: [
      "ЭТО ЧТО ЗА ХУЙНЯ?",
      "МИМО, БЛЯДЬ!",
      "В ЖЁЛОБ, СУКА? СЕРЬЁЗНО?",
      "РУКИ ПРОПИЛ, ЧТО ЛИ?",
      "ПИЗДЕЦ, ДАЖЕ КЕГЛЮ НЕ ЗАДЕЛ!",
      "ХУЁВО, БЛЯДЬ, ОЧЕНЬ ХУЁВО!",
      "ЕБАНАТ, В ЖЁЛОБ!",
      "ДОЛБОЁБ, МИМО ВСЕГО!",
      "ХУЙЛАПАН, РУКИ ИЗ ЖОПЫ!",
    ],
    MISS: [
      "ДА БЛЯДЬ!",
      "НУ И ХЕРНЯ!",
      "МОЖЕТ, ТЕБЕ В ШАХМАТЫ?",
      "ПРОМАХ, КРИВОРУКИЙ!",
      "СУКА, ТАК БЛИЗКО БЫЛО!",
      "ХУЙНЯ, ПЕРЕДЕЛАЙ!",
      "ЕБАНАТ, ПРОМАХ!",
      "ДОЛБОЁБ, КУДА?!",
      "ХУЙЛАПАН, ЧТО ЭТО БЫЛО?!",
    ],
    SPLIT: [
      "СПЛИТ, ТВОЮ МАТЬ!",
      "НУ ТЫ И ЛОШАРА!",
      "РАЗДЕЛИЛ, БЛЯДЬ, КРАСИВО!",
      "СПЛИТ — ЭТО ПРИГОВОР, ХУЙНЯ!",
      "ТАКОЕ ТОЛЬКО ТЫ МОЖЕШЬ, ГЕНИЙ ХУЕВ!",
      "ПИЗДЕЦ, ДАЖЕ КЕГЛИ РАЗБЕЖАЛИСЬ!",
      "ЕБАНАТ, СПЛИТ!",
      "ДОЛБОЁБ, РАЗДЕЛИЛ!",
      "ХУЙЛАПАН, КАК ТАК-ТО?",
    ],
  },
};'''

def patch_tone_banner(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    if "BoWSys: tone banner v2" in text:
        return _skip("TONE_BANNER v2 already applied")
    
    m_start = re.search(r'const\s+TONE_BANNER:\s*Record<string,\s*Record<string,\s*string\[\]>>\s*=\s*\{', text)
    if not m_start:
        return _fail("TONE_BANNER declaration not found")
    
    # Brace-counting to find end
    start = m_start.start()
    i = m_start.end() - 1  # at '{'
    depth = 0
    while i < len(text):
        c = text[i]
        if c == '{': depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0: break
        i += 1
    end = i + 1
    if end < len(text) and text[end] == ';': end += 1
    
    new_text = text[:start] + NEW_TONE_BANNER + text[end:]
    if not dry: _backup(rel); _w(rel, new_text)
    return _ok("TONE_BANNER: replaced (expanded adult + safe kids)", dry)


def patch_tone_pool_safety(dry):
    """Defensive: tonePool only for adult."""
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    if "BoWSys: only adult reaches TONE_BANNER" in text:
        return _skip("tonePool already hardened")
    
    old = 'const tonePool = safeTone === "standard" ? undefined : TONE_BANNER[safeTone]?.[type];'
    new = 'const tonePool = safeTone === "adult" ? (TONE_BANNER.adult?.[type]) : undefined; // BoWSys: only adult reaches TONE_BANNER'
    
    if old not in text:
        return _fail("tonePool anchor not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("tonePool: hardened (adult only)", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 8. Safety verification (diagnostic)
# ═══════════════════════════════════════════════════════════════════════════
def verify_safety():
    print("\n> Safety verification (TvPanel.tsx):")
    try:
        tv = _r("src/modules/TvPanel/TvPanel.tsx")
    except Exception:
        print("  x TvPanel.tsx not found")
        return
    checks = [
        ('safeTone gating',           'const safeTone = tone === "adult"' in tv or 'safeTone = tone === "adult"' in tv),
        ('title only adult',          'const title = safeTone === "adult"' in tv),
        ('kids early return',         'if (safeTone === "kids")' in tv),
        ('tonePool = adult only',     'safeTone === "adult" ? (TONE_BANNER.adult' in tv),
        ('TONE_BANNER.kids clean',    "ЕБЛАН" not in tv.split("kids:")[1].split("adult:")[0] if "kids:" in tv and "adult:" in tv else True),
    ]
    for name, ok in checks:
        print(f"  {'v' if ok else 'x'} {name}")


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("settings_manager.py: adultPassword",   patch_settings_manager),
    ("data/settings.json: adultPassword",    patch_settings_json),
    ("/tone: password for adult",            patch_tone_endpoint),
    ("/start: password if adult",            patch_start_endpoint),
    ("AdminPanel: LaneToneSelector (prompt)", patch_tone_selector),
    ("AdminPanel: remove old onChange",      patch_tone_jsx),
    ("App.tsx: handleStartGame prompt",      patch_start_endpoint and patch_handle_start),
    ("TvPanel: TONE_BANNER replaced",        patch_tone_banner),
    ("TvPanel: tonePool hardened",           patch_tone_pool_safety),
]


def cmd_apply(dry):
    print("BoWSys - adult protection + expanded swears")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        if fn is None: continue
        print(f"\n> {title}")
        r = fn(dry)
        if not r: continue
        a, s, e = r
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    
    if not dry:
        verify_safety()
        import subprocess
        for f in ["server/api/fastapi_app.py"]:
            r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                              cwd=str(ROOT), capture_output=True, text=True)
            print(f"\n  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
            if r.returncode != 0:
                print(f"  {r.stderr[:300]}")
        
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("\nПроверки:")
        print("  · /admin → карточка дорожки → Режим → 18+ → пароль boss1")
        print("    неверный пароль → alert 'Ошибка: Пароль для режима 18+ неверный'")
        print("    верный → переключение + broadcast на TV")
        print("  · /tv/1 → баннеры в стиле 18+ (со матом)")
        print("  · kids → эмодзи (никакого мата)")
        print("  · standard → STRIKE!, SPARE! (без мата)")
        print("\nСмена пароля: PUT /api/settings {\"gameSettings\":{\"adultPassword\":\"newpass\"}}")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
