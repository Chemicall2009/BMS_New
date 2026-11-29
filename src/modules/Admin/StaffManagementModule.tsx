import React, { useEffect, useMemo, useState } from "react";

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
  phone: string;
  pin: string;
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

export type StaffState = {
  roles: StaffRole[];
  members: StaffMember[];
  activeShift: ShiftRecord | null;
  shiftHistory: ShiftRecord[];
};

const DEFAULT_ROLES: StaffRole[] = [
  {
    id: "owner",
    name: "Управляющий",
    color: "bg-amber-100 text-amber-800 border-amber-300",
    permissions: { manageLanes: true, editScores: true, managePrices: true, manageShifts: true, manageTvAds: true, manageSystem: true },
  },
  {
    id: "admin",
    name: "Администратор зала",
    color: "bg-blue-100 text-blue-800 border-blue-300",
    permissions: { manageLanes: true, editScores: true, managePrices: false, manageShifts: true, manageTvAds: true, manageSystem: false },
  },
  {
    id: "operator",
    name: "Оператор дорожек",
    color: "bg-emerald-100 text-emerald-800 border-emerald-300",
    permissions: { manageLanes: true, editScores: true, managePrices: false, manageShifts: false, manageTvAds: false, manageSystem: false },
  },
  {
    id: "tech",
    name: "Механик / Инженер",
    color: "bg-purple-100 text-purple-800 border-purple-300",
    permissions: { manageLanes: true, editScores: false, managePrices: false, manageShifts: false, manageTvAds: false, manageSystem: true },
  },
];

const DEFAULT_MEMBERS: StaffMember[] = [
  { id: "emp-1", name: "Алексей Смирнов", roleId: "owner", phone: "+7 (918) 100-20-30", pin: "1111", hourlyRate: 450, active: true },
  { id: "emp-2", name: "Елена Ковалёва", roleId: "admin", phone: "+7 (918) 222-33-44", pin: "2222", hourlyRate: 350, active: true },
  { id: "emp-3", name: "Дмитрий Волков", roleId: "operator", phone: "+7 (918) 555-66-77", pin: "3333", hourlyRate: 280, active: true },
];

const PERM_LABELS: { key: keyof RolePermissions; label: string; desc: string }[] = [
  { key: "manageLanes", label: "Управление дорожками", desc: "Старт, пауза, продление и завершение игр" },
  { key: "editScores", label: "Коррекция счёта", desc: "Изменение кегль во фреймах и добавление игроков" },
  { key: "manageShifts", label: "Открытие и закрытие смен", desc: "Работа со сменами и кассовой статистикой" },
  { key: "manageTvAds", label: "Темы и реклама на ТВ", desc: "Смена тем, запуск баннеров и сообщений на экраны" },
  { key: "managePrices", label: "Тарифы и цены", desc: "Создание и изменение тарифных сеток клуба" },
  { key: "manageSystem", label: "Сервер, БД и MQTT", desc: "Доступ к системным настройкам и диагностике" },
];

function loadInitialStaff(settings: any): StaffState {
  const fromSettings = settings?.staffData;
  if (fromSettings && Array.isArray(fromSettings.members)) {
    return {
      roles: Array.isArray(fromSettings.roles) && fromSettings.roles.length ? fromSettings.roles : DEFAULT_ROLES,
      members: fromSettings.members,
      activeShift: fromSettings.activeShift || null,
      shiftHistory: Array.isArray(fromSettings.shiftHistory) ? fromSettings.shiftHistory : [],
    };
  }
  try {
    const raw = localStorage.getItem("bowsys_staff_v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.members)) return parsed;
    }
  } catch {}
  return {
    roles: DEFAULT_ROLES,
    members: DEFAULT_MEMBERS,
    activeShift: null,
    shiftHistory: [],
  };
}

export function StaffManagementModule({
  settings,
  stats,
  onUpdateSettings,
}: {
  settings: any;
  stats?: any;
  onUpdateSettings: (next: any) => void;
}) {
  const [subTab, setSubTab] = useState<"shifts" | "members" | "roles">("shifts");
  const [staff, setStaff] = useState<StaffState>(() => loadInitialStaff(settings));
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState("");

  const [editEmpId, setEditEmpId] = useState<string | null>(null);
  const [empName, setEmpName] = useState("");
  const [empRoleId, setEmpRoleId] = useState("admin");
  const [empPhone, setEmpPhone] = useState("");
  const [empPin, setEmpPin] = useState("");
  const [empRate, setEmpRate] = useState(300);

  const [selectedEmpId, setSelectedEmpId] = useState<string>("");
  const [shiftNote, setShiftNote] = useState("");
  const [newRoleName, setNewRoleName] = useState("");

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!selectedEmpId && staff.members.length > 0) {
      const activeEmp = staff.members.find((m) => m.active) || staff.members[0];
      setSelectedEmpId(activeEmp.id);
    }
  }, [staff.members, selectedEmpId]);

  const persist = (next: StaffState, notice?: string) => {
    setStaff(next);
    try { localStorage.setItem("bowsys_staff_v1", JSON.stringify(next)); } catch {}
    try { onUpdateSettings({ ...settings, staffData: next }); } catch {}
    if (notice) {
      setToast(notice);
      setTimeout(() => setToast(""), 3500);
    }
  };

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

  const openShift = () => {
    const emp = staff.members.find((m) => m.id === selectedEmpId);
    if (!emp) return;
    const role = roleMap[emp.roleId];
    const rec: ShiftRecord = {
      id: "sh-" + Date.now(),
      staffId: emp.id,
      staffName: emp.name,
      roleName: role?.name || "Сотрудник",
      startedAt: new Date().toISOString(),
      revenue: Number(stats?.currentShift?.revenue || 0),
      note: shiftNote.trim() || undefined,
    };
    persist({ ...staff, activeShift: rec }, `✅ Смена открыта: ${emp.name}`);
    setShiftNote("");
  };

  const closeShift = () => {
    if (!staff.activeShift) return;
    if (!confirm(`Закрыть текущую смену (${staff.activeShift.staffName})?`)) return;
    const closed: ShiftRecord = {
      ...staff.activeShift,
      endedAt: new Date().toISOString(),
      revenue: Math.max(staff.activeShift.revenue, Number(stats?.currentShift?.revenue || 0)),
    };
    persist(
      { ...staff, activeShift: null, shiftHistory: [closed, ...staff.shiftHistory].slice(0, 100) },
      "✅ Смена закрыта и записана в табель"
    );
  };

  const saveEmployee = () => {
    if (!empName.trim()) return;
    const cleanPin = empPin.replace(/\D/g, "").slice(0, 6) || String(Math.floor(1000 + Math.random() * 9000));
    if (editEmpId) {
      const updated = staff.members.map((m) =>
        m.id === editEmpId
          ? { ...m, name: empName.trim(), roleId: empRoleId, phone: empPhone.trim(), pin: cleanPin, hourlyRate: Math.max(0, Number(empRate) || 0) }
          : m
      );
      persist({ ...staff, members: updated }, "✅ Карточка сотрудника обновлена");
    } else {
      const created: StaffMember = {
        id: "emp-" + Date.now(),
        name: empName.trim(),
        roleId: empRoleId,
        phone: empPhone.trim(),
        pin: cleanPin,
        hourlyRate: Math.max(0, Number(empRate) || 0),
        active: true,
      };
      persist({ ...staff, members: [...staff.members, created] }, "✅ Сотрудник добавлен");
    }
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
    setEmpPin(m.pin);
    setEmpRate(m.hourlyRate);
  };

  const toggleEmployeeActive = (id: string) => {
    persist(
      { ...staff, members: staff.members.map((m) => (m.id === id ? { ...m, active: !m.active } : m)) }
    );
  };

  const removeEmployee = (id: string) => {
    if (!confirm("Удалить сотрудника из списка?")) return;
    persist({ ...staff, members: staff.members.filter((m) => m.id !== id) }, "🗑 Сотрудник удалён");
  };

  const toggleRolePerm = (roleId: string, key: keyof RolePermissions) => {
    const updated = staff.roles.map((r) =>
      r.id === roleId ? { ...r, permissions: { ...r.permissions, [key]: !r.permissions[key] } } : r
    );
    persist({ ...staff, roles: updated }, "✅ Права роли обновлены");
  };

  const addCustomRole = () => {
    if (!newRoleName.trim()) return;
    const role: StaffRole = {
      id: "role-" + Date.now(),
      name: newRoleName.trim(),
      color: "bg-indigo-100 text-indigo-800 border-indigo-300",
      permissions: { manageLanes: true, editScores: false, managePrices: false, manageShifts: false, manageTvAds: false, manageSystem: false },
    };
    persist({ ...staff, roles: [...staff.roles, role] }, "✅ Новая роль создана");
    setNewRoleName("");
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black text-slate-900">👥 Сотрудники, смены и роли</h2>
        <p className="text-xs text-slate-500 mt-1">
          Учёт рабочего времени персонала, открытие/закрытие смен и настройка прав доступа
        </p>
      </div>

      <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl">
        {(
          [
            { id: "shifts", label: "🕒 Смены и табель" },
            { id: "members", label: `👤 Сотрудники (${staff.members.length})` },
            { id: "roles", label: `🛡️ Роли и права (${staff.roles.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
              subTab === t.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
          {toast}
        </div>
      )}

      {subTab === "shifts" && (
        <div className="space-y-5">
          {staff.activeShift ? (
            <div className="bg-white rounded-3xl p-5 border-2 border-emerald-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-emerald-600 font-black text-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Активная смена
              </div>
              <div>
                <div className="text-lg font-black text-slate-900">{staff.activeShift.staffName}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Должность: {staff.activeShift.roleName} · Начало:{" "}
                  {new Date(staff.activeShift.startedAt).toLocaleTimeString("ru-RU")}
                  {staff.activeShift.note ? ` · «${staff.activeShift.note}»` : ""}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Время на смене</div>
                  <div className="text-2xl font-black text-slate-900 font-mono tabular-nums mt-0.5">{activeDurationStr}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Выручка зала</div>
                  <div className="text-2xl font-black text-emerald-600 font-mono tabular-nums mt-0.5">
                    {Number(stats?.currentShift?.revenue ?? staff.activeShift.revenue ?? 0).toLocaleString("ru-RU")} ₽
                  </div>
                </div>
              </div>
              <button
                onClick={closeShift}
                className="w-full py-3 rounded-xl bg-rose-600 text-white font-black text-sm hover:bg-rose-700 transition-all"
              >
                🔒 Закрыть смену
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="text-sm font-black text-slate-900">🟢 Открыть новую рабочую смену</div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Сотрудник на смене</label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white"
                >
                  {staff.members.filter((m) => m.active).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({roleMap[m.roleId]?.name || "Сотрудник"})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Комментарий к смене</label>
                <input
                  value={shiftNote}
                  onChange={(e) => setShiftNote(e.target.value)}
                  placeholder="Например: Дневная смена / Пятница"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button
                onClick={openShift}
                className="w-full py-3 rounded-xl bg-emerald-600 text-white font-black text-sm hover:bg-emerald-700 transition-all"
              >
                ▶ Открыть смену
              </button>
            </div>
          )}

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
            <div className="text-sm font-black text-slate-900 mb-3">
              📋 Журнал смен и расчёт часов ({staff.shiftHistory.length})
            </div>
            {staff.shiftHistory.length === 0 ? (
              <div className="text-xs text-slate-400 py-6 text-center">История закрытых смен пока пуста</div>
            ) : (
              <div className="overflow-x-auto -mx-2">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                      <th className="text-left px-2 py-2">Сотрудник</th>
                      <th className="text-left px-2 py-2">Роль</th>
                      <th className="text-left px-2 py-2">Открыта</th>
                      <th className="text-left px-2 py-2">Закрыта</th>
                      <th className="text-right px-2 py-2">Отработано</th>
                      <th className="text-right px-2 py-2">Выручка</th>
                      <th className="text-right px-2 py-2">Начислено</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staff.shiftHistory.map((sh) => {
                      const ms = sh.endedAt ? Math.max(0, new Date(sh.endedAt).getTime() - new Date(sh.startedAt).getTime()) : 0;
                      const hours = ms / 3600000;
                      const emp = staff.members.find((m) => m.id === sh.staffId);
                      const pay = Math.round(hours * (emp?.hourlyRate || 300));
                      return (
                        <tr key={sh.id} className="border-t border-slate-100">
                          <td className="px-2 py-2 font-bold text-slate-900">{sh.staffName}</td>
                          <td className="px-2 py-2 text-slate-600">{sh.roleName}</td>
                          <td className="px-2 py-2 text-slate-500">{new Date(sh.startedAt).toLocaleString("ru-RU")}</td>
                          <td className="px-2 py-2 text-slate-500">{sh.endedAt ? new Date(sh.endedAt).toLocaleString("ru-RU") : "—"}</td>
                          <td className="px-2 py-2 text-right font-mono tabular-nums">{hours.toFixed(1)} ч</td>
                          <td className="px-2 py-2 text-right font-mono tabular-nums text-emerald-600">{sh.revenue.toLocaleString("ru-RU")} ₽</td>
                          <td className="px-2 py-2 text-right font-mono tabular-nums text-blue-600">{pay.toLocaleString("ru-RU")} ₽</td>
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

      {subTab === "members" && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
            <div className="text-sm font-black text-slate-900">
              {editEmpId ? "✏️ Редактировать сотрудника" : "➕ Новый сотрудник"}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">ФИО сотрудника</label>
                <input
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  placeholder="Иван Петров"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Роль в клубе</label>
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
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">PIN-код (4 цифры)</label>
                <input
                  value={empPin}
                  onChange={(e) => setEmpPin(e.target.value)}
                  placeholder="1234"
                  maxLength={6}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Ставка (₽/час)</label>
                <input
                  type="number"
                  min={0}
                  value={empRate}
                  onChange={(e) => setEmpRate(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono font-bold"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Телефон</label>
                <input
                  value={empPhone}
                  onChange={(e) => setEmpPhone(e.target.value)}
                  placeholder="+7 (999) 000-00-00"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={saveEmployee}
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-black hover:bg-blue-700"
              >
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {staff.members.map((m) => {
              const role = roleMap[m.roleId];
              return (
                <div
                  key={m.id}
                  className={`bg-white rounded-3xl p-5 border transition-all ${
                    m.active ? "border-slate-200 shadow-sm" : "border-slate-100 opacity-60 bg-slate-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-black text-sm shrink-0">
                      {m.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-black text-slate-900 truncate">{m.name}</div>
                      <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-lg border text-[10px] font-black ${role?.color || "bg-slate-100"}`}>
                        {role?.name || "Сотрудник"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => startEditEmployee(m)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 text-xs" title="Изменить">✏️</button>
                      <button
                        onClick={() => toggleEmployeeActive(m.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-black ${
                          m.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {m.active ? "Активен" : "Отключён"}
                      </button>
                      <button onClick={() => removeEmployee(m.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 text-xs" title="Удалить">🗑</button>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-slate-500 space-y-1">
                    <div>📞 {m.phone || "—"}</div>
                    <div>PIN: <span className="font-mono font-bold text-slate-700">{m.pin}</span> · {m.hourlyRate} ₽/ч</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === "roles" && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex flex-wrap gap-2 items-center">
            <input
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="Название новой роли (например: Старший бармен)"
              className="flex-1 min-w-[240px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold"
            />
            <button
              onClick={addCustomRole}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black hover:bg-indigo-700"
            >
              ➕ Создать роль
            </button>
          </div>

          {staff.roles.map((r) => (
            <div key={r.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className={`px-3 py-1 rounded-xl border text-xs font-black ${r.color}`}>{r.name}</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Сотрудников: {staff.members.filter((m) => m.roleId === r.id).length}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {PERM_LABELS.map((perm) => {
                  const enabled = r.permissions[perm.key];
                  return (
                    <button
                      key={perm.key}
                      onClick={() => toggleRolePerm(r.id, perm.key)}
                      className={`text-left p-3 rounded-2xl border transition-all ${
                        enabled
                          ? "bg-emerald-50 border-emerald-300"
                          : "bg-slate-50 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-black ${enabled ? "text-emerald-700" : "text-slate-700"}`}>
                          {perm.label}
                        </span>
                        <span className={`w-8 h-4 rounded-full relative transition-all ${enabled ? "bg-emerald-500" : "bg-slate-300"}`}>
                          <span
                            className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${
                              enabled ? "left-4" : "left-0.5"
                            }`}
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
      )}
    </div>
  );
}
