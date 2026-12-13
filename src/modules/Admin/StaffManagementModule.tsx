import React, { useEffect, useMemo, useState } from "react";
import { hasPerm, refreshAuthStatus } from "../../utils/authClient";

export type RolePermissions = {
  manageLanes: boolean;
  editScores: boolean;
  managePrices: boolean;
  manageShifts: boolean;
  manageTvAds: boolean;
  manageSystem: boolean;
};

export type StaffRole = {
  id: string;
  name: string;
  color: string;
  permissions: RolePermissions;
};

export type StaffMember = {
  id: string;
  name: string;
  roleId: string;
  roleName?: string;
  phone: string;
  hasPin?: boolean;
  isDefaultPin?: boolean;
  hourlyRate: number;
  active: boolean;
};

export type ShiftRecord = {
  id: string;
  staffId: string;
  staffName: string;
  roleName: string;
  startedAt: string;
  endedAt?: string;
  revenue: number;
  note?: string;
};

export type AuditEntry = {
  ts: number;
  actor: string;
  role: string;
  action: string;
  details: string;
  ip: string;
};

export type StaffState = {
  authEnabled: boolean;
  roles: StaffRole[];
  members: StaffMember[];
  activeShift: ShiftRecord | null;
  shiftHistory: ShiftRecord[];
};

const PERM_LABELS: { key: keyof RolePermissions; label: string; desc: string }[] = [
  { key: "manageLanes", label: "Управление дорожками", desc: "Старт, пауза, продление и завершение игр" },
  { key: "editScores", label: "Коррекция счёта", desc: "Изменение кегль во фреймах и добавление игроков" },
  { key: "manageShifts", label: "Открытие и закрытие смен", desc: "Работа со сменами и кассовой статистикой" },
  { key: "manageTvAds", label: "Темы и реклама на ТВ", desc: "Смена тем, запуск баннеров и сообщений на экраны" },
  { key: "managePrices", label: "Тарифы и цены", desc: "Создание и изменение тарифных сеток клуба" },
  { key: "manageSystem", label: "Система, сеть и персонал", desc: "Доступ к системным настройкам, оборудованию и ролям" },
];

export function StaffManagementModule({
  stats,
}: {
  settings?: any;
  stats?: any;
  onUpdateSettings?: (next: any) => void;
}) {
  const canManageSystem = hasPerm("manageSystem");
  const canManageShifts = hasPerm("manageShifts");
  const [subTab, setSubTab] = useState<"shifts" | "members" | "roles" | "audit">("shifts");
  const [staff, setStaff] = useState<StaffState>({
    authEnabled: false,
    roles: [],
    members: [],
    activeShift: null,
    shiftHistory: [],
  });
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);
  const [editEmpId, setEditEmpId] = useState<string | null>(null);
  const [empName, setEmpName] = useState("");
  const [empRoleId, setEmpRoleId] = useState("admin");
  const [empPhone, setEmpPhone] = useState("");
  const [empPin, setEmpPin] = useState("");
  const [empRate, setEmpRate] = useState(300);
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [shiftNote, setShiftNote] = useState("");
  const [newRoleName, setNewRoleName] = useState("");

  const notify = (text: string, ok = true) => {
    setToast({ text, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const applyServerState = (d: any) => {
    if (!d) return;
    setStaff({
      authEnabled: Boolean(d.authEnabled),
      roles: Array.isArray(d.roles) ? d.roles : [],
      members: Array.isArray(d.members) ? d.members : [],
      activeShift: d.activeShift || null,
      shiftHistory: Array.isArray(d.shiftHistory) ? d.shiftHistory : [],
    });
  };

  const loadStaff = async () => {
    try {
      const r = await fetch("/api/staff", { cache: "no-store" });
      if (r.ok) applyServerState(await r.json());
    } catch {}
  };

  const loadAudit = async () => {
    if (!canManageSystem) return;
    try {
      const r = await fetch("/api/staff/audit?limit=100", { cache: "no-store" });
      if (r.ok) {
        const d = await r.json();
        setAuditEntries(Array.isArray(d.entries) ? d.entries : []);
      }
    } catch {}
  };

  useEffect(() => {
    loadStaff();
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (subTab === "audit") loadAudit();
  }, [subTab]);

  useEffect(() => {
    if (!selectedEmpId && staff.members.length > 0) {
      const activeEmp = staff.members.find((m) => m.active) || staff.members[0];
      setSelectedEmpId(activeEmp.id);
    }
  }, [staff.members, selectedEmpId]);

  const roleMap = useMemo(() => {
    const m: Record<string, StaffRole> = {};
    staff.roles.forEach((r) => { m[r.id] = r; });
    return m;
  }, [staff.roles]);

  const activeDurationStr = useMemo(() => {
    if (!staff.activeShift) return "00:00:00";
    const diffSec = Math.max(0, Math.floor((nowMs - new Date(staff.activeShift.startedAt).getTime()) / 1000));
    const h = String(Math.floor(diffSec / 3600)).padStart(2, "0");
    const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
    const s = String(diffSec % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  }, [staff.activeShift, nowMs]);

  const toggleAuthEnabled = async () => {
    const next = !staff.authEnabled;
    if (next && staff.members.some((m) => m.active && m.isDefaultPin)) {
      if (!confirm("Внимание! У некоторых сотрудников установлены стандартные PIN-коды (1111, 2222, 3333). Рекомендуется сменить их перед включением защиты. Включить вход по PIN сейчас?")) {
        return;
      }
    }
    const r = await fetch("/api/staff/auth-mode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authEnabled: next }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      notify(d.detail || "Недостаточно прав для смены режима защиты", false);
      return;
    }
    setStaff((prev) => ({ ...prev, authEnabled: Boolean(d.authEnabled) }));
    await refreshAuthStatus();
    notify(d.authEnabled ? "🔒 Строгая авторизация по PIN включена" : "🔓 Режим свободного доступа без PIN включён");
  };

  const openShift = async () => {
    if (!selectedEmpId) return;
    const r = await fetch("/api/staff/shift/open", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ staffId: selectedEmpId, note: shiftNote.trim() }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      notify(d.detail || "Ошибка открытия смены", false);
      return;
    }
    applyServerState(d);
    setShiftNote("");
    notify("✅ Смена открыта");
  };

  const closeShift = async () => {
    if (!staff.activeShift) return;
    if (!confirm(`Закрыть текущую смену (${staff.activeShift.staffName})?`)) return;
    const rev = Math.max(staff.activeShift.revenue || 0, Number(stats?.currentShift?.revenue || 0));
    const r = await fetch("/api/staff/shift/close", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revenue: rev }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      notify(d.detail || "Ошибка закрытия смены", false);
      return;
    }
    applyServerState(d);
    notify("✅ Смена закрыта и записана в табель");
  };

  const saveEmployee = async () => {
    if (!empName.trim()) return;
    const cleanPin = empPin.replace(/\D/g, "").slice(0, 8);
    const r = await fetch("/api/staff/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editEmpId || undefined,
        name: empName.trim(),
        roleId: empRoleId,
        phone: empPhone.trim(),
        pin: cleanPin || undefined,
        hourlyRate: Math.max(0, Number(empRate) || 0),
        active: true,
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      notify(d.detail || "Ошибка сохранения сотрудника", false);
      return;
    }
    applyServerState(d);
    await refreshAuthStatus();
    notify(editEmpId ? "✅ Карточка сотрудника обновлена" : "✅ Сотрудник добавлен");
    setEditEmpId(null);
    setEmpName("");
    setEmpPhone("");
    setEmpPin("");
    setEmpRate(300);
  };

  const startEditEmployee = (m: StaffMember) => {
    setEditEmpId(m.id);
    setEmpName(m.name);
    setEmpRoleId(m.roleId);
    setEmpPhone(m.phone);
    setEmpPin("");
    setEmpRate(m.hourlyRate);
  };

  const toggleEmployeeActive = async (m: StaffMember) => {
    const r = await fetch("/api/staff/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...m, active: !m.active }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      notify(d.detail || "Ошибка изменения статуса", false);
      return;
    }
    applyServerState(d);
    await refreshAuthStatus();
  };

  const removeEmployee = async (id: string) => {
    if (!confirm("Удалить сотрудника из списка?")) return;
    const r = await fetch(`/api/staff/members/${id}`, { method: "DELETE" });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      notify(d.detail || "Не удалось удалить сотрудника", false);
      return;
    }
    applyServerState(d);
    await refreshAuthStatus();
    notify("🗑 Сотрудник удалён");
  };

  const toggleRolePerm = async (roleId: string, key: keyof RolePermissions) => {
    const updated = staff.roles.map((r) =>
      r.id === roleId ? { ...r, permissions: { ...r.permissions, [key]: !r.permissions[key] } } : r
    );
    const r = await fetch("/api/staff/roles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roles: updated }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      notify(d.detail || "Недостаточно прав для изменения ролей", false);
      return;
    }
    applyServerState(d);
    await refreshAuthStatus();
    notify("✅ Права роли обновлены");
  };

  const addCustomRole = async () => {
    if (!newRoleName.trim()) return;
    const role: StaffRole = {
      id: "role-" + Date.now(),
      name: newRoleName.trim(),
      color: "bg-indigo-100 text-indigo-800 border-indigo-300",
      permissions: { manageLanes: true, editScores: false, managePrices: false, manageShifts: false, manageTvAds: false, manageSystem: false },
    };
    const r = await fetch("/api/staff/roles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roles: [...staff.roles, role] }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      notify(d.detail || "Ошибка создания роли", false);
      return;
    }
    applyServerState(d);
    setNewRoleName("");
    notify("✅ Новая роль создана");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
          👥 Сотрудники, смены и контроль доступа
          <span className="text-xs font-normal text-slate-500 ml-2">Серверное управление учётными записями, PIN-авторизацией, ролями и журналом действий</span>
        </h2>
        {canManageSystem && (
          <button
            onClick={toggleAuthEnabled}
            className={`px-4 py-2.5 rounded-2xl border text-xs font-black flex items-center gap-2 transition-all shadow-sm ${ staff.authEnabled ? "bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-700" : "bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100" }`}
          >
            {staff.authEnabled ? "🔒 Вход по PIN: ВКЛЮЧЁН" : "🔓 Вход по PIN: ВЫКЛЮЧЕН"}
          </button>
        )}
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-1">
        {[
          { id: "shifts", label: "🕒 Смены и табель", show: true },
          { id: "members", label: `👤 Сотрудники (${staff.members.length})`, show: canManageSystem },
          { id: "roles", label: `🛡️ Роли и права (${staff.roles.length})`, show: canManageSystem },
          { id: "audit", label: "📜 Журнал аудита", show: canManageSystem },
        ]
          .filter((t) => t.show)
          .map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${ subTab === t.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-600 hover:text-slate-900" }`}
            >
              {t.label}
            </button>
          ))}
      </div>

      {toast && (
        <div className={`px-4 py-3 rounded-xl text-xs font-bold border ${ toast.ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200" }`}>
          {toast.text}
        </div>
      )}

      {subTab === "shifts" && (
        <div className="space-y-6">
          {staff.activeShift ? (
            <div className="bg-white rounded-3xl p-6 border border-emerald-200 shadow-sm bg-emerald-50/30">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-black uppercase text-emerald-800 flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse" /> Активная смена
                </h3>
                <span className="text-xs font-mono text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg">
                  {staff.activeShift.staffName}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-[10px] uppercase text-slate-500 font-bold">Должность</div>
                  <div>{staff.activeShift.roleName}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500 font-bold">Начало</div>
                  <div>{new Date(staff.activeShift.startedAt).toLocaleTimeString("ru-RU")}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500 font-bold">Комментарий</div>
                  <div>{staff.activeShift.note ? `«${staff.activeShift.note}»` : "—"}</div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-emerald-200/50 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] uppercase text-slate-500 font-bold">Время на смене</div>
                  <div className="text-2xl font-mono font-black text-emerald-900">{activeDurationStr}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500 font-bold">Выручка зала</div>
                  <div className="text-2xl font-mono font-black text-emerald-900">
                    {Number(stats?.currentShift?.revenue ?? staff.activeShift.revenue ?? 0).toLocaleString("ru-RU")} ₽
                  </div>
                </div>
              </div>
              {canManageShifts && (
                <button onClick={closeShift} className="mt-4 w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase shadow-sm">
                  🔒 Закрыть смену
                </button>
              )}
            </div>
          ) : (
            canManageShifts && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                <h3 className="text-sm font-black uppercase text-slate-800 mb-4">🟢 Открыть новую рабочую смену</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Сотрудник на смене</label>
                    <select
                      value={selectedEmpId}
                      onChange={(e) => setSelectedEmpId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white"
                    >
                      {staff.members.filter((m) => m.active).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({roleMap[m.roleId]?.name || m.roleName || "Сотрудник"})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Комментарий к смене</label>
                    <input
                      value={shiftNote}
                      onChange={(e) => setShiftNote(e.target.value)}
                      placeholder="Например: Дневная смена / Пятница"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <button onClick={openShift} className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase shadow-sm">
                    ▶ Открыть смену
                  </button>
                </div>
              </div>
            )
          )}

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-xs font-black uppercase text-slate-600">📋 Журнал смен и расчёт часов ({staff.shiftHistory.length})</h3>
            </div>
            {staff.shiftHistory.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">История закрытых смен пока пуста</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase">
                    <tr>
                      <th className="px-4 py-3">Сотрудник</th>
                      <th className="px-4 py-3">Роль</th>
                      <th className="px-4 py-3">Открыта</th>
                      <th className="px-4 py-3">Закрыта</th>
                      <th className="px-4 py-3">Отработано</th>
                      <th className="px-4 py-3">Выручка</th>
                      <th className="px-4 py-3">Начислено</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {staff.shiftHistory.map((sh) => {
                      const ms = sh.endedAt ? Math.max(0, new Date(sh.endedAt).getTime() - new Date(sh.startedAt).getTime()) : 0;
                      const hours = ms / 3600000;
                      const emp = staff.members.find((m) => m.id === sh.staffId);
                      const pay = Math.round(hours * (emp?.hourlyRate || 300));
                      return (
                        <tr key={sh.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-bold text-slate-900">{sh.staffName}</td>
                          <td className="px-4 py-3 text-slate-600">{sh.roleName}</td>
                          <td className="px-4 py-3 font-mono">{new Date(sh.startedAt).toLocaleString("ru-RU")}</td>
                          <td className="px-4 py-3 font-mono">{sh.endedAt ? new Date(sh.endedAt).toLocaleString("ru-RU") : "—"}</td>
                          <td className="px-4 py-3 font-mono">{hours.toFixed(1)} ч</td>
                          <td className="px-4 py-3 font-mono">{sh.revenue.toLocaleString("ru-RU")} ₽</td>
                          <td className="px-4 py-3 font-mono font-bold text-emerald-700">{pay.toLocaleString("ru-RU")} ₽</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === "members" && canManageSystem && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
              <h3 className="text-sm font-black uppercase text-slate-800 mb-4">
                {editEmpId ? "✏️ Редактировать сотрудника" : "➕ Новый сотрудник"}
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">ФИО сотрудника</label>
                  <input
                    value={empName}
                    onChange={(e) => setEmpName(e.target.value)}
                    placeholder="Иван Петров"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Роль в клубе</label>
                  <select
                    value={empRoleId}
                    onChange={(e) => setEmpRoleId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold bg-white"
                  >
                    {staff.roles.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">
                    {editEmpId ? "Новый PIN-код (оставьте пустым, чтобы не менять)" : "PIN-код (4–8 цифр)"}
                  </label>
                  <input
                    type="text" autoComplete="off" style={{ WebkitTextSecurity: "disc" } as any}
                    inputMode="numeric"
                    value={empPin}
                    onChange={(e) => setEmpPin(e.target.value)}
                    placeholder={editEmpId ? "•••• (не изменять)" : "Введите 4–8 цифр"}
                    maxLength={8}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Ставка (₽/час)</label>
                  <input
                    type="number"
                    min={0}
                    value={empRate}
                    onChange={(e) => setEmpRate(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Телефон</label>
                  <input
                    value={empPhone}
                    onChange={(e) => setEmpPhone(e.target.value)}
                    placeholder="+7 (999) 000-00-00"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={saveEmployee} className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase shadow-sm">
                    {editEmpId ? "💾 Сохранить" : "➕ Добавить"}
                  </button>
                  {editEmpId && (
                    <button
                      onClick={() => {
                        setEditEmpId(null);
                        setEmpName("");
                        setEmpPhone("");
                        setEmpPin("");
                      }}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold"
                    >
                      Отмена
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            {staff.members.map((m) => {
              const role = roleMap[m.roleId];
              return (
                <div
                  key={m.id}
                  className={`bg-white rounded-3xl p-5 border transition-all ${ m.active ? "border-slate-200 shadow-sm" : "border-slate-100 opacity-60 bg-slate-50" }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-black text-sm">
                        {m.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{m.name}</div>
                        <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-lg border text-[10px] font-black ${role?.color || "bg-slate-100"}`}>
                          {role?.name || m.roleName || "Сотрудник"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => startEditEmployee(m)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 text-xs" title="Изменить">✏️</button>
                      <button
                        onClick={() => toggleEmployeeActive(m)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-black ${ m.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600" }`}
                      >
                        {m.active ? "Активен" : "Отключён"}
                      </button>
                      <button onClick={() => removeEmployee(m.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 text-xs" title="Удалить">🗑</button>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                    <div>📞 {m.phone || "—"}</div>
                    <div>
                      PIN: {m.isDefaultPin ? (
                        <span className="text-amber-600 font-bold">Стандартный (сменить!)</span>
                      ) : (
                        <span className="text-emerald-600 font-bold">Защищён (хеш)</span>
                      )} · {m.hourlyRate} ₽/ч
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === "roles" && canManageSystem && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex items-center gap-3">
            <input
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="Название новой роли (например: Старший бармен)"
              className="flex-1 min-w-[240px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold"
            />
            <button onClick={addCustomRole} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase shadow-sm">
              ➕ Создать роль
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staff.roles.map((r) => (
              <div key={r.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-3 py-1 rounded-xl border text-xs font-black ${r.color}`}>{r.name}</span>
                  <span className="text-[10px] text-slate-500 font-bold">
                    Сотрудников: {staff.members.filter((m) => m.roleId === r.id).length}
                  </span>
                </div>
                <div className="space-y-2">
                  {PERM_LABELS.map((perm) => {
                    const enabled = r.permissions[perm.key];
                    const lockedOwner = r.id === "owner";
                    return (
                      <button
                        key={perm.key}
                        disabled={lockedOwner}
                        onClick={() => toggleRolePerm(r.id, perm.key)}
                        className={`text-left w-full p-3 rounded-2xl border transition-all ${ enabled ? "bg-emerald-50 border-emerald-300" : "bg-slate-50 border-slate-200 hover:border-slate-300" } ${lockedOwner ? "opacity-80 cursor-default" : ""}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-black ${enabled ? "text-emerald-700" : "text-slate-700"}`}>
                            {perm.label}
                          </span>
                          <span className={`w-8 h-4 rounded-full relative transition-all ${enabled ? "bg-emerald-500" : "bg-slate-300"}`}>
                            <span
                              className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${ enabled ? "left-4" : "left-0.5" }`}
                            />
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1">{perm.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "audit" && canManageSystem && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <h3 className="text-xs font-black uppercase text-slate-600">📜 Журнал безопасности и системных изменений</h3>
            <button onClick={loadAudit} className="text-[10px] font-bold text-blue-600 hover:underline">Обновить</button>
          </div>
          {auditEntries.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">Записей пока нет</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase">
                  <tr>
                    <th className="px-4 py-3">Время</th>
                    <th className="px-4 py-3">Сотрудник</th>
                    <th className="px-4 py-3">Действие</th>
                    <th className="px-4 py-3">Детали</th>
                    <th className="px-4 py-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditEntries.map((e, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono">{new Date(e.ts * 1000).toLocaleString("ru-RU")}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{e.actor}</td>
                      <td className="px-4 py-3 text-slate-600">{e.action}</td>
                      <td className="px-4 py-3 text-slate-500">{e.details || "—"}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{e.ip || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
