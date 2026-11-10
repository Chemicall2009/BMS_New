import React, { useEffect, useState } from "react";

type RecordRow = { name: string; score: number; lane?: number; date?: string };

const MaterialIcon = ({ name, className }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined ${className || ""}`}>{name}</span>
);

export const ClubRecordsCard: React.FC = () => {
  const [rows, setRows] = useState<RecordRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/club/records");
      const j = await r.json();
      setRows(Array.isArray(j?.records?.best) ? j.records.best : []);
    } catch {
      setMsg("Не удалось загрузить рекорды");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const update = (i: number, patch: Partial<RecordRow>) =>
    setRows(prev => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  const remove = (i: number) => setRows(prev => prev.filter((_, idx) => idx !== i));

  const add = () => setRows(prev => [...prev, { name: "Новый рекорд", score: 0 }]);

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      const r = await fetch("/api/club/records", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ best: rows }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.detail || "ошибка сохранения");
      setRows(Array.isArray(j?.records?.best) ? j.records.best : rows);
      setMsg("Сохранено");
      setTimeout(() => setMsg(""), 2500);
    } catch (e: any) {
      setMsg(e?.message || "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <MaterialIcon name="emoji_events" className="text-amber-500" /> Рекорды клуба
        </h3>
        <div className="flex items-center gap-2">
          {msg && <span className="text-xs font-bold text-slate-500">{msg}</span>}
          <button onClick={add} className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition">
            + Добавить
          </button>
          <button onClick={save} disabled={saving} className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-xs font-bold text-white transition">
            {saving ? "Сохранение…" : "Сохранить"}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Загрузка…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-slate-400">Рекордов пока нет — добавьте первый.</p>
      ) : (
        <div className="space-y-2">
          {rows.map((row, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-6 text-center text-xs font-black text-slate-400">{i + 1}</span>
              <input
                value={row.name}
                onChange={(e) => update(i, { name: e.target.value })}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold text-slate-800 outline-none focus:border-blue-400"
                placeholder="Имя"
              />
              <input
                type="number"
                value={row.score}
                onChange={(e) => update(i, { score: Number(e.target.value) || 0 })}
                className="w-24 px-3 py-2 rounded-lg border border-slate-200 text-sm font-black text-right text-slate-800 outline-none focus:border-blue-400"
                placeholder="Очки"
              />
              <button onClick={() => remove(i)} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition" title="Удалить">
                <MaterialIcon name="delete" className="text-base" />
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="text-[11px] text-slate-400">Показываются на ТВ после партии. Максимум 10 записей, сортировка по очкам.</p>
    </div>
  );
};
