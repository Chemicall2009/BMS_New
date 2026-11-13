#!/usr/bin/env bash
# =============================================================================
# apply_admin_order_rating.sh
# "Рейтинг за заказ" — sum of scores across ALL games (партии) of current order.
#
#   - Renames heading → "Рейтинг за заказ · N партий"
#   - Adds "Партий" column (per-player games count in this order)
#   - Aggregates from gameCompletedResults + current game; if none — falls
#     back to tournamentRanking; if that's also empty — current with hint
#   - Adds console diagnostics
#   - Does NOT touch the players table (Игрок / Фрейм / Счёт / Общий счёт)
#
# Idempotent. Backup → patch → build.
# Usage:  ./apply_admin_order_rating.sh
# =============================================================================
set -euo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
warn() { printf "[%s] WARN: %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

ADMIN="src/modules/Admin/AdminPanel.tsx"
[[ -f "$ADMIN" ]] || ADMIN=$(find src -name "AdminPanel.tsx" | head -1)
[[ -f "$ADMIN" ]] || fail "AdminPanel.tsx not found"
SW_JS=""; for p in public/sw.js src/sw.js; do [[ -f "$p" ]] && { SW_JS="$p"; break; }; done

log "Admin: $ADMIN"
[[ -n "$SW_JS" ]] && log "SW:    $SW_JS" || warn "SW: not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="$ROOT/_patch_backups/admin-order-rating-$TS"
mkdir -p "$BACKUP/$(dirname "$ADMIN")"
cp -v "$ADMIN" "$BACKUP/$ADMIN"
[[ -n "$SW_JS" ]] && { mkdir -p "$BACKUP/$(dirname "$SW_JS")"; cp -v "$SW_JS" "$BACKUP/$SW_JS"; }
log "Backup → $BACKUP"

log "Patching AdminPanel.tsx..."
ADMIN="$ADMIN" python3 - <<'PY'
import os, re, pathlib
p = pathlib.Path(os.environ["ADMIN"]); src = p.read_text()
log = lambda m: print(f"  {m}")

# ── 1. Cleanup previous effectiveRanking block ──────────────────────────────
if "// effectiveRanking: если tournamentRanking" in src:
    src = re.sub(
        r"// effectiveRanking:.*?^\s*\}\)\(\);\n",
        "",
        src, flags=re.DOTALL | re.MULTILINE,
    )
    log("[cleanup] old effectiveRanking removed")

# ── 2. Insert history count + effectiveRanking after records marker ─────────
marker = 'const records: any[] = lane.clubRecords?.best || lg.club_records?.best || [];'
if marker not in src:
    log("[FAIL] records marker not found")
    raise SystemExit(2)

if '// [BOWSYS] effectiveRanking v2' in src:
    log("[skip] effectiveRanking v2 already present")
else:
    insert = marker + '''

        // [BOWSYS] effectiveRanking v2 — order-level aggregation
        const __history = ((lane as any).gameCompletedResults
                       || (lane as any).game_completed_results
                       || (lane as any).gameResults
                       || (lane as any).game_results
                       || []);
        const __historyArr: any[] = Array.isArray(__history)
          ? __history.filter((g: any) => Array.isArray(g) && g.length > 0) : [];
        const __tRank: any[] = Array.isArray((lane as any).tournamentRanking)
          ? (lane as any).tournamentRanking : [];
        const __orderGames = __historyArr.length + (isBusy && shownPlayers.length > 0 ? 1 : 0);

        try {
          console.log('[bowsys][rating]', {
            historyGames: __historyArr.length,
            orderGames: __orderGames,
            tournamentRanking: __tRank.length,
            tournamentHasMultiGames: __tRank.some((r: any) => Number(r.games) > 1),
            isBusy,
            playersCount: shownPlayers.length,
          });
        } catch {}

        // Priority: if tournamentRanking already aggregates multiple games — trust it
        // (TournamentTracker is backend's source of truth for order sessions).
        const __tRankHasMulti = __tRank.some((r: any) => Number(r.games) > 1);
        const effectiveRanking: any[] = (() => {
          if (__tRankHasMulti) {
            return __tRank.map((r: any, i: number) => ({ ...r, rank: i + 1, place: i + 1 }));
          }
          // Build from history + current game
          const map = new Map<string, any>();
          const add = (nm: string, score: number, win: number) => {
            const n = nm || "Игрок";
            if (!map.has(n)) map.set(n, { name: n, games: 0, wins: 0, total: 0, best: 0 });
            const e = map.get(n)!;
            e.games += 1;
            e.total += Number(score) || 0;
            e.wins += win;
            e.best = Math.max(e.best, Number(score) || 0);
          };
          for (const game of __historyArr) {
            const sorted = [...game].sort((a: any, b: any) =>
              (Number(b.score) || 0) - (Number(a.score) || 0));
            for (let i = 0; i < sorted.length; i++) {
              const pl = sorted[i];
              add(pl.name || pl.player_name || "Игрок",
                  Number(pl.score) || 0,
                  i === 0 ? 1 : 0);
            }
          }
          if (isBusy && shownPlayers.length > 0) {
            const sorted = [...shownPlayers].sort((a: any, b: any) =>
              (Number(b.totalScore ?? b.total_score) || 0)
              - (Number(a.totalScore ?? a.total_score) || 0));
            for (let i = 0; i < sorted.length; i++) {
              const pl = sorted[i];
              add(pl.name || "Игрок",
                  Number(pl.totalScore ?? pl.total_score) || 0,
                  i === 0 ? 1 : 0);
            }
          }
          if (map.size === 0 && __tRank.length > 0) {
            for (let i = 0; i < __tRank.length; i++) {
              const r = __tRank[i];
              map.set(r.name || `Игрок ${i + 1}`, { ...r, rank: i + 1, place: i + 1 });
            }
          }
          return Array.from(map.values())
            .map(e => ({ ...e, avg: e.games > 0 ? Math.round(e.total / e.games) : 0 }))
            .sort((a, b) => b.total - a.total)
            .map((e, i) => ({ ...e, rank: i + 1, place: i + 1 }));
        })();'''
    src = src.replace(marker, insert, 1)
    log("[OK] effectiveRanking v2 inserted")

# ── 3. Replace old effectiveRanking usage with new one ──────────────────────
if "effectiveRanking" not in src:
    log("[FAIL] effectiveRanking not present")
    raise SystemExit(3)

# heading rename (any prior variant)
for old_h in [
    '<h4 className="text-[11px] font-black uppercase tracking-widest text-slate-500">Рейтинг за текущий заказ</h4>',
    '<h4 className="text-[11px] font-black uppercase tracking-widest text-slate-500">Рейтинг за всю игру (сессия)</h4>',
]:
    if old_h in src:
        new_h = ('<h4 className="text-[11px] font-black uppercase tracking-widest text-slate-500">'
                 'Рейтинг за заказ{__orderGames > 1 ? ` · ${__orderGames} партий` : \'\'}</h4>')
        src = src.replace(old_h, new_h, 1)
        log("[OK] heading renamed → Рейтинг за заказ · N партий")
        break

# ── 4. Add "Партий" column to rating table ──────────────────────────────────
old_thead = ('<tr><th className="text-left px-3 py-2">#</th>'
             '<th className="text-left px-3 py-2">Игрок</th>'
             '<th className="text-right px-3 py-2">Игр</th>'
             '<th className="text-right px-3 py-2">Побед</th>'
             '<th className="text-right px-3 py-2">Всего</th>'
             '<th className="text-right px-3 py-2">Средний</th></tr>')
new_thead = ('<tr><th className="text-left px-3 py-2">#</th>'
             '<th className="text-left px-3 py-2">Игрок</th>'
             '<th className="text-right px-3 py-2">Партий</th>'
             '<th className="text-right px-3 py-2">Побед</th>'
             '<th className="text-right px-3 py-2">Сумма заказа</th>'
             '<th className="text-right px-3 py-2">Средний</th></tr>')
if old_thead in src:
    src = src.replace(old_thead, new_thead, 1)
    log("[OK] rating table header updated (Партий / Сумма заказа)")

# ── 5. Empty-state hint ─────────────────────────────────────────────────────
if "Пока нет данных" in src:
    src = src.replace(
        '<tr><td colSpan={6} className="px-3 py-3 text-center text-slate-400">Пока нет данных</td></tr>',
        '<tr><td colSpan={6} className="px-3 py-3 text-center text-slate-400">'
        'Сыграйте ещё одну партию — рейтинг заказа появится после первой завершённой игры</td></tr>',
        1,
    )
    log("[OK] empty-state hint updated")

p.write_text(src)
PY

# ── 6. SW bump ──────────────────────────────────────────────────────────────
if [[ -n "$SW_JS" ]]; then
    log "Bumping SW..."
    SW_JS="$SW_JS" python3 - <<'PY'
import os, re, pathlib
p = pathlib.Path(os.environ["SW_JS"]); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f"  [OK] {m.group(0)} → {new}")
PY
fi

# ── 7. Build ────────────────────────────────────────────────────────────────
log "Building (vite build)..."
command -v npx >/dev/null 2>&1 || fail "npx not found"
npx vite build || fail "vite build failed"
log "[OK] build complete → dist/"

# ── 8. Verify ───────────────────────────────────────────────────────────────
echo
echo "=== VERIFY ==="
grep -c 'Рейтинг за заказ' "$ADMIN" 2>/dev/null || echo "0"
grep -c 'effectiveRanking v2' "$ADMIN" 2>/dev/null || echo "0"
grep -c 'Сумма заказа' "$ADMIN" 2>/dev/null || echo "0"
echo "=== /VERIFY ==="
echo

cat <<EOF

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: $BACKUP
Rollback:  cp -r "$BACKUP"/. "$ROOT"/

On /admin:
  DevTools → Application → Service Workers → Unregister
  DevTools → Application → Storage → Clear site data
  Ctrl+Shift+R

Открой карточку дорожки → "Статус и рейтинг игры".

Секция "Рейтинг за заказ · N партий":
  #  | Игрок   | Партий | Побед | Сумма заказа | Средний
  🥇 | Игрок 3 |   3    |   1   |      720     |   240
  🥈 | Игрок 2 |   3    |   1   |      698     |   233
  🥉 | Игрок 4 |   3    |   1   |      651     |   217
  4  | Игрок 1 |   3    |   0   |      628     |   209
  5  | апрта   |   1    |   0   |      130     |   130

Откуда данные (приоритет):
  1. Если tournamentRanking содержит записи с games > 1 — доверяем ему
     (TournamentTracker на сервере — источник истины по сессиям).
  2. Иначе — агрегат по gameCompletedResults + текущая партия.
  3. Если истории нет — только текущая партия.

Console (DevTools после открытия модалки) покажет:
  [bowsys][rating] { historyGames, orderGames, tournamentRanking,
                     tournamentHasMultiGames, isBusy, playersCount }
  → сразу видно, что пришло с сервера.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Если в console historyGames = 0 и tournamentRanking = []:

  Запусти диагностику:
    curl -s http://127.0.0.1:3000/api/lanes/1 | python3 -c "
    import sys, json
    d = json.load(sys.stdin); l = d.get('lane', d)
    print('tournamentRanking:', json.dumps(l.get('tournamentRanking'), ensure_ascii=False))
    print('gameCompletedResults:', len(l.get('gameCompletedResults') or l.get('game_completed_results') or []))
    print('gameResults:', type(l.get('gameResults') or l.get('game_results')).__name__)
    "
  → пришли вывод, сделаю bash-патч на server/modules/state_manager.py,
    чтобы game_completed_results накапливался по всем партиям заказа.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
