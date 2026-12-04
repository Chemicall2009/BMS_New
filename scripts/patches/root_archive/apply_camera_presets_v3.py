#!/usr/bin/env python3
"""v5.8.0-fix-v3: CameraVendorPresets для React.FC структуры + вставка в JSX."""
from __future__ import annotations
import re, shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


MODAL_TSX = r'''
// ═══════════════════════════════════════════════════════════════════════
// v5.8.0: Camera presets — автоподстановка URL по бренду + ONVIF
// ═══════════════════════════════════════════════════════════════════════
function CameraVendorPresets({
  onChange,
  ip,
  user,
  pass,
  onAuthChange,
}: {
  onChange: (url: string) => void;
  ip: string;
  user: string;
  pass: string;
  onAuthChange: (auth: string) => void;
}) {
  const [presets, setPresets] = React.useState<any>(null);
  const [selectedVendor, setSelectedVendor] = React.useState<string>("");
  const [selectedUrlIdx, setSelectedUrlIdx] = React.useState<number>(0);
  const [onvifBusy, setOnvifBusy] = React.useState(false);
  const [onvifResults, setOnvifResults] = React.useState<any[]>([]);

  React.useEffect(() => {
    fetch("/api/camera/presets").then(r => r.json()).then(setPresets).catch(() => setPresets(null));
  }, []);

  const vendors = presets?.vendors || {};
  const vendor = selectedVendor ? vendors[selectedVendor] : null;
  const urls: string[] = vendor?.snapshot_urls || [];
  const buildUrl = (tpl: string) =>
    tpl
      .replace(/\{ip\}/g, ip || "<IP>")
      .replace(/\{user\}/g, user || "<USER>")
      .replace(/\{pass\}/g, pass || "<PASS>");

  const applyVendor = (vendorId: string) => {
    setSelectedVendor(vendorId);
    setSelectedUrlIdx(0);
    const v = vendors[vendorId];
    if (!v) return;
    if (v.snapshot_urls?.length) onChange(buildUrl(v.snapshot_urls[0]));
    if (v.auth_types?.length) onAuthChange(v.auth_types[0]);
  };

  const applyUrlIdx = (idx: number) => {
    setSelectedUrlIdx(idx);
    if (urls[idx]) onChange(buildUrl(urls[idx]));
  };

  const runOnvifDiscover = async () => {
    setOnvifBusy(true); setOnvifResults([]);
    try {
      const r = await fetch("/api/camera/onvif-discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeout: 3 }),
      });
      const j = await r.json();
      setOnvifResults(j.found || []);
    } catch (e) { console.error(e); }
    finally { setOnvifBusy(false); }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-black uppercase text-slate-500 w-24 shrink-0">Производитель</span>
        <select value={selectedVendor} onChange={e => applyVendor(e.target.value)}
                className="flex-1 px-2 py-1 text-xs border rounded bg-white">
          <option value="">— выберите бренд —</option>
          {Object.entries(vendors).map(([id, v]: any) => (
            <option key={id} value={id}>{v.name}</option>
          ))}
        </select>
      </div>
      {vendor?.hint && (
        <div className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
          ℹ️ {vendor.hint}
        </div>
      )}
      {urls.length > 1 && (
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase text-slate-500 w-24 shrink-0">Вариант URL</span>
          <select value={selectedUrlIdx} onChange={e => applyUrlIdx(Number(e.target.value))}
                  className="flex-1 px-2 py-1 text-xs border rounded bg-white font-mono">
            {urls.map((u, i) => <option key={i} value={i}>{buildUrl(u)}</option>)}
          </select>
        </div>
      )}
      <div className="flex items-center gap-2 pt-1">
        <button type="button" onClick={runOnvifDiscover} disabled={onvifBusy}
                className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold disabled:opacity-40">
          {onvifBusy ? "Поиск..." : "🔍 Найти ONVIF"}
        </button>
        {onvifResults.length > 0 && <span className="text-[10px] text-slate-500">найдено: {onvifResults.length}</span>}
      </div>
      {onvifResults.length > 0 && (
        <div className="text-[10px] font-mono bg-white border rounded p-1 space-y-0.5 max-h-24 overflow-y-auto">
          {onvifResults.map((r, i) => (
            <div key={i} className="flex justify-between gap-2 cursor-pointer hover:bg-blue-50 px-1"
                 onClick={() => onChange(`http://${r.ip}/`)}>
              <span>{r.ip}</span>
              <span className="text-slate-400 truncate">{r.xaddr}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

'''


def patch_component(dry):
    rel = "src/modules/Equipment/CameraBindingModal.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "function CameraVendorPresets" in text:
        print("  = CameraVendorPresets уже вставлен")
        return 0, 1, 0

    # Anchor — export const CameraBindingModal: React.FC
    m = re.search(r'\n(export\s+const\s+CameraBindingModal\s*:\s*React\.FC)', text)
    if not m:
        print("  ! не нашли `export const CameraBindingModal: React.FC`")
        return 0, 0, 1

    text = text[:m.start()] + "\n" + MODAL_TSX + text[m.start():]
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +CameraVendorPresets (перед export const CameraBindingModal)")
    return 1, 0, 0


def patch_jsx(dry):
    rel = "src/modules/Equipment/CameraBindingModal.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "<CameraVendorPresets" in text:
        print("  = <CameraVendorPresets> уже вызван в JSX")
        return 0, 1, 0

    # Найти input с value={url} или value={url as string}
    # Ищем JSX-блок с input url
    patterns = [
        r'(<input[^>]*?value=\{url\}[^>]*>)',
        r'(<input[^>]*?value=\{String\(url\)\}[^>]*>)',
        r'(<label[^>]*>\s*(?:URL|Url|Camera URL)[\s\S]{0,300}?<input[^>]*>)',
    ]
    input_match = None
    for pat in patterns:
        m = re.search(pat, text)
        if m:
            input_match = m
            break

    # Извлечь IP из url — вставим вычисление
    parse_ip = (
        '\n  const _ipFromUrl = (() => {\n'
        '    try { const m = url.match(/\\/\\/([^\\/:]+)/); return m ? m[1] : ""; }\n'
        '    catch { return ""; }\n'
        '  })();\n'
    )

    # Найти место для _ipFromUrl — после setAuthType state
    if "_ipFromUrl" not in text:
        m_state = re.search(r'(const\s+\[authType,\s*setAuthType\][^\n]*\n)', text)
        if m_state:
            text = text[:m_state.end()] + parse_ip + text[m_state.end():]
            print("  v +_ipFromUrl (парсинг IP из url)")
        else:
            print("  ! не нашли state authType — _ipFromUrl не добавлен")
            return 0, 0, 1

    # Вставить <CameraVendorPresets> перед input URL
    if input_match:
        inject = (
            '\n        <CameraVendorPresets\n'
            '          onChange={setUrl}\n'
            '          ip={_ipFromUrl}\n'
            '          user={username}\n'
            '          pass={password}\n'
            '          onAuthChange={setAuthType}\n'
            '        />\n'
            '        '
        )
        # Найти начало <input, вставить до него
        insert_pos = input_match.start(1)
        # Но нужен родительский <div> — просто вставим перед <input>
        # Отступ — взять из строки, где <input
        line_start = text.rfind("\n", 0, insert_pos) + 1
        indent_m = re.match(r'(\s*)', text[line_start:])
        indent = indent_m.group(1) if indent_m else "        "
        inject_indented = inject.replace("\n        ", "\n" + indent).lstrip("\n")
        text = text[:line_start] + indent + inject_indented + "\n" + text[line_start:]
        print("  v +<CameraVendorPresets /> (перед <input value={url}>)")
    else:
        # Fallback — ищем `<div>` перед label URL
        m_label = re.search(r'(\n\s*<label[^>]*>\s*(?:URL|Url|Camera URL|Адрес))', text)
        if m_label:
            line_start = m_label.start() + 1
            indent_m = re.match(r'(\s*)', text[line_start:])
            indent = indent_m.group(1) if indent_m else "        "
            inject = (
                f'{indent}<CameraVendorPresets\n'
                f'{indent}  onChange={{setUrl}}\n'
                f'{indent}  ip={{_ipFromUrl}}\n'
                f'{indent}  user={{username}}\n'
                f'{indent}  pass={{password}}\n'
                f'{indent}  onAuthChange={{setAuthType}}\n'
                f'{indent}/>\n'
            )
            text = text[:line_start] + inject + text[line_start:]
            print("  v +<CameraVendorPresets /> (перед label URL)")
        else:
            print("  ! не нашли input URL — пришли JSX фрагмент")
            return 0, 0, 1

    try:
        if text.count("{") != text.count("}"):
            print(f"  ! brace mismatch: {{={text.count('{')} }}={text.count('}')}")
            return 0, 0, 1
    except Exception:
        pass

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return 1, 0, 0


def main(dry):
    print("v5.8.0-fix-v3: CameraVendorPresets + JSX вставка")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("Component: CameraVendorPresets", patch_component),
        ("JSX: <CameraVendorPresets />",     patch_jsx),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {s} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
    return 0 if te == 0 else 1


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
