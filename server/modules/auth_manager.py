"""BoWSys RBAC, PIN Authentication, Session Tokens & Audit Log Manager."""
import hashlib
import hmac
import logging
import secrets
import time
from copy import deepcopy
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from .persistence import atomic_write_json, safe_read_json

logger = logging.getLogger("BoWSys.Auth")

ALL_PERMISSIONS = (
    "manageLanes",
    "editScores",
    "managePrices",
    "manageShifts",
    "manageTvAds",
    "manageSystem",
)

DEFAULT_ROLES: List[Dict[str, Any]] = [
    {
        "id": "owner",
        "name": "Управляющий",
        "color": "bg-amber-100 text-amber-800 border-amber-300",
        "permissions": {
            "manageLanes": True,
            "editScores": True,
            "managePrices": True,
            "manageShifts": True,
            "manageTvAds": True,
            "manageSystem": True,
        },
    },
    {
        "id": "admin",
        "name": "Администратор зала",
        "color": "bg-blue-100 text-blue-800 border-blue-300",
        "permissions": {
            "manageLanes": True,
            "editScores": True,
            "managePrices": False,
            "manageShifts": True,
            "manageTvAds": True,
            "manageSystem": False,
        },
    },
    {
        "id": "operator",
        "name": "Оператор дорожек",
        "color": "bg-emerald-100 text-emerald-800 border-emerald-300",
        "permissions": {
            "manageLanes": True,
            "editScores": True,
            "managePrices": False,
            "manageShifts": False,
            "manageTvAds": False,
            "manageSystem": False,
        },
    },
    {
        "id": "tech",
        "name": "Механик / Инженер",
        "color": "bg-purple-100 text-purple-800 border-purple-300",
        "permissions": {
            "manageLanes": True,
            "editScores": False,
            "managePrices": False,
            "manageShifts": False,
            "manageTvAds": False,
            "manageSystem": True,
        },
    },
]

DEFAULT_MEMBERS_SEED = [
    {"id": "emp-1", "name": "Алексей Смирнов", "roleId": "owner", "phone": "+7 (918) 100-20-30", "pin": "1111", "hourlyRate": 450, "active": True},
    {"id": "emp-2", "name": "Елена Ковалёва", "roleId": "admin", "phone": "+7 (918) 222-33-44", "pin": "2222", "hourlyRate": 350, "active": True},
    {"id": "emp-3", "name": "Дмитрий Волков", "roleId": "operator", "phone": "+7 (918) 555-66-77", "pin": "3333", "hourlyRate": 280, "active": True},
]

SESSION_TTL_SEC = 14 * 3600
MAX_LOGIN_ATTEMPTS = 5
LOCKOUT_SEC = 60


def hash_pin(pin: str, salt: Optional[str] = None) -> str:
    clean = str(pin or "").strip()
    if not salt:
        salt = secrets.token_hex(8)
    digest = hashlib.pbkdf2_hmac("sha256", clean.encode("utf-8"), salt.encode("utf-8"), 12000).hex()
    return f"pbkdf2${salt}${digest}"


def verify_pin(pin: str, stored: str) -> bool:
    clean = str(pin or "").strip()
    if not clean or not stored:
        return False
    if stored.startswith("pbkdf2$"):
        parts = stored.split("$")
        if len(parts) != 3:
            return False
        _, salt, expected = parts
        actual = hashlib.pbkdf2_hmac("sha256", clean.encode("utf-8"), salt.encode("utf-8"), 12000).hex()
        return hmac.compare_digest(actual, expected)
    return hmac.compare_digest(clean, str(stored).strip())


class AuthManager:
    def __init__(
        self,
        staff_path: str = "data/staff.json",
        sessions_path: str = "data/auth_sessions.json",
        audit_path: str = "data/audit_log.json",
    ):
        self.staff_path = Path(staff_path)
        self.sessions_path = Path(sessions_path)
        self.audit_path = Path(audit_path)
        self._data: Dict[str, Any] = {}
        self._sessions: Dict[str, Dict[str, Any]] = {}
        self._audit: List[Dict[str, Any]] = []
        self._failed_attempts: Dict[str, Dict[str, Any]] = {}
        self._load()

    def _load(self) -> None:
        raw = safe_read_json(self.staff_path)
        if isinstance(raw, dict) and isinstance(raw.get("members"), list):
            self._data = raw
            self._data.setdefault("roles", deepcopy(DEFAULT_ROLES))
            self._data.setdefault("authEnabled", False)
            self._data.setdefault("activeShift", None)
            self._data.setdefault("shiftHistory", [])
            changed = False
            for m in self._data["members"]:
                raw_pin = str(m.pop("pin", "") or "").strip()
                if raw_pin and not m.get("pinHash"):
                    m["pinHash"] = hash_pin(raw_pin)
                    m["isDefaultPin"] = raw_pin in ("1111", "2222", "3333", "0000")
                    changed = True
            if changed:
                self._save_staff()
        else:
            members = []
            for seed in DEFAULT_MEMBERS_SEED:
                m = {k: v for k, v in seed.items() if k != "pin"}
                m["pinHash"] = hash_pin(seed["pin"])
                m["isDefaultPin"] = True
                members.append(m)
            self._data = {
                "authEnabled": False,
                "roles": deepcopy(DEFAULT_ROLES),
                "members": members,
                "activeShift": None,
                "shiftHistory": [],
            }
            self._save_staff()

        sess = safe_read_json(self.sessions_path, default={})
        if isinstance(sess, dict):
            now = time.time()
            self._sessions = {
                tok: info for tok, info in sess.items()
                if isinstance(info, dict) and float(info.get("expiresAt", 0)) > now
            }

        aud = safe_read_json(self.audit_path, default=[])
        if isinstance(aud, list):
            self._audit = aud[-500:]

    def migrate_from_settings(self, legacy_staff: Optional[Dict[str, Any]]) -> bool:
        """Однократная безопасная миграция из settings.staffData с хешированием PIN."""
        if not isinstance(legacy_staff, dict):
            return False
        if self._data.get("migratedFromSettings"):
            return False
        if isinstance(legacy_staff.get("roles"), list) and legacy_staff["roles"]:
            self._data["roles"] = legacy_staff["roles"]
        if isinstance(legacy_staff.get("members"), list) and legacy_staff["members"]:
            migrated = []
            for item in legacy_staff["members"]:
                if not isinstance(item, dict):
                    continue
                clean = {k: v for k, v in item.items() if k != "pin"}
                pin_val = str(item.get("pin") or "").strip()
                if pin_val:
                    clean["pinHash"] = hash_pin(pin_val)
                    clean["isDefaultPin"] = pin_val in ("1111", "2222", "3333", "0000")
                elif not clean.get("pinHash"):
                    clean["pinHash"] = hash_pin("0000")
                    clean["isDefaultPin"] = True
                migrated.append(clean)
            if migrated:
                self._data["members"] = migrated
        if legacy_staff.get("activeShift"):
            self._data["activeShift"] = legacy_staff["activeShift"]
        if isinstance(legacy_staff.get("shiftHistory"), list):
            self._data["shiftHistory"] = legacy_staff["shiftHistory"]
        self._data["migratedFromSettings"] = True
        self._save_staff()
        logger.info("[Auth] Migrated staff & roles from settings.json into data/staff.json")
        return True

    def _save_staff(self) -> None:
        atomic_write_json(self.staff_path, self._data, fsync=True)

    def _save_sessions(self) -> None:
        atomic_write_json(self.sessions_path, self._sessions, fsync=False)

    def _save_audit(self) -> None:
        atomic_write_json(self.audit_path, self._audit[-500:], fsync=False)

    def log_audit(self, actor: str, role: str, action: str, details: str = "", ip: str = "") -> None:
        entry = {
            "ts": time.time(),
            "actor": actor or "Система",
            "role": role or "system",
            "action": action,
            "details": details,
            "ip": ip,
        }
        self._audit.append(entry)
        if len(self._audit) > 500:
            self._audit = self._audit[-500:]
        self._save_audit()

    def get_audit_log(self, limit: int = 100) -> List[Dict[str, Any]]:
        return list(reversed(self._audit[-max(1, min(limit, 500)):]))

    def is_auth_enabled(self) -> bool:
        return bool(self._data.get("authEnabled", False))

    def set_auth_enabled(self, enabled: bool, actor: str = "Администратор", ip: str = "") -> bool:
        self._data["authEnabled"] = bool(enabled)
        self._save_staff()
        self.log_audit(actor, "owner", "AUTH_MODE_CHANGED", f"authEnabled={bool(enabled)}", ip=ip)
        return self.is_auth_enabled()

    def _role_map(self) -> Dict[str, Dict[str, Any]]:
        return {str(r["id"]): r for r in (self._data.get("roles") or []) if isinstance(r, dict) and r.get("id")}

    def _public_member(self, m: Dict[str, Any]) -> Dict[str, Any]:
        rmap = self._role_map()
        role = rmap.get(str(m.get("roleId")), {})
        perms = dict(role.get("permissions") or {})
        for k in ALL_PERMISSIONS:
            perms.setdefault(k, False)
        return {
            "id": m.get("id"),
            "name": m.get("name"),
            "roleId": m.get("roleId"),
            "roleName": role.get("name", "Сотрудник"),
            "roleColor": role.get("color", "bg-slate-100 text-slate-700 border-slate-300"),
            "phone": m.get("phone", ""),
            "hourlyRate": m.get("hourlyRate", 0),
            "active": bool(m.get("active", True)),
            "hasPin": bool(m.get("pinHash")),
            "isDefaultPin": bool(m.get("isDefaultPin", False)),
            "permissions": perms,
        }

    def get_public_state(self) -> Dict[str, Any]:
        members = [self._public_member(m) for m in (self._data.get("members") or [])]
        return {
            "authEnabled": self.is_auth_enabled(),
            "roles": deepcopy(self._data.get("roles") or []),
            "members": members,
            "activeShift": deepcopy(self._data.get("activeShift")),
            "shiftHistory": deepcopy((self._data.get("shiftHistory") or [])[:50]),
        }

    def login_with_pin(self, pin: str, staff_id: Optional[str] = None, client_ip: str = "") -> Tuple[bool, Dict[str, Any]]:
        clean_pin = str(pin or "").strip()
        if not clean_pin:
            return False, {"error": "Введите PIN-код"}
        now = time.time()
        bucket_key = f"{client_ip}:{staff_id or 'any'}"
        rec = self._failed_attempts.get(bucket_key)
        if rec and float(rec.get("lockedUntil", 0)) > now:
            wait_sec = int(rec["lockedUntil"] - now) + 1
            return False, {"error": f"Слишком много неверных попыток. Повторите через {wait_sec} сек."}
        matched = None
        for m in (self._data.get("members") or []):
            if not m.get("active", True):
                continue
            if staff_id and str(m.get("id")) != str(staff_id):
                continue
            if verify_pin(clean_pin, str(m.get("pinHash") or "")):
                matched = m
                break
        if not matched:
            fails = int((rec or {}).get("count", 0)) + 1
            locked_until = (now + LOCKOUT_SEC) if fails >= MAX_LOGIN_ATTEMPTS else 0
            self._failed_attempts[bucket_key] = {"count": fails, "lockedUntil": locked_until}
            self.log_audit(staff_id or "Неизвестный", "guest", "LOGIN_FAILED", f"attempt={fails}", ip=client_ip)
            return False, {"error": "Неверный PIN-код"}
        self._failed_attempts.pop(bucket_key, None)
        pub = self._public_member(matched)
        token = secrets.token_urlsafe(32)
        self._sessions[token] = {
            "staffId": pub["id"],
            "name": pub["name"],
            "roleId": pub["roleId"],
            "roleName": pub["roleName"],
            "permissions": pub["permissions"],
            "createdAt": now,
            "expiresAt": now + SESSION_TTL_SEC,
            "ip": client_ip,
        }
        self._save_sessions()
        self.log_audit(pub["name"], pub["roleId"], "LOGIN_SUCCESS", f"role={pub['roleName']}", ip=client_ip)
        return True, {"token": token, "user": pub, "expiresInSec": SESSION_TTL_SEC}

    def validate_token(self, token: Optional[str]) -> Optional[Dict[str, Any]]:
        if not token:
            return None
        info = self._sessions.get(token)
        if not info:
            return None
        now = time.time()
        if float(info.get("expiresAt", 0)) <= now:
            self._sessions.pop(token, None)
            self._save_sessions()
            return None
        # Актуализируем права из текущей роли сотрудника
        member = next((m for m in (self._data.get("members") or []) if m.get("id") == info.get("staffId")), None)
        if not member or not member.get("active", True):
            self._sessions.pop(token, None)
            self._save_sessions()
            return None
        pub = self._public_member(member)
        return pub

    def logout(self, token: Optional[str], client_ip: str = "") -> bool:
        if not token:
            return False
        info = self._sessions.pop(token, None)
        if info:
            self._save_sessions()
            self.log_audit(info.get("name", "Сотрудник"), info.get("roleId", ""), "LOGOUT", "", ip=client_ip)
            return True
        return False

    def upsert_member(self, payload: Dict[str, Any], actor: str = "Администратор", ip: str = "") -> Dict[str, Any]:
        mid = str(payload.get("id") or "").strip()
        name = str(payload.get("name") or "").strip()
        if not name:
            raise ValueError("Укажите ФИО сотрудника")
        role_id = str(payload.get("roleId") or "operator").strip()
        if role_id not in self._role_map():
            raise ValueError(f"Неизвестная роль: {role_id}")
        phone = str(payload.get("phone") or "").strip()
        rate = max(0, int(payload.get("hourlyRate") or 0))
        active = bool(payload.get("active", True))
        raw_pin = str(payload.get("pin") or "").strip()
        members = self._data.setdefault("members", [])
        existing = next((m for m in members if m.get("id") == mid), None) if mid else None
        if raw_pin:
            if not raw_pin.isdigit() or not (4 <= len(raw_pin) <= 8):
                raise ValueError("PIN-код должен состоять из 4–8 цифр")
            # Проверяем уникальность PIN среди активных сотрудников для быстрого входа
            for other in members:
                if existing and other.get("id") == existing.get("id"):
                    continue
                if other.get("active", True) and verify_pin(raw_pin, str(other.get("pinHash") or "")):
                    raise ValueError(f"Этот PIN уже используется сотрудником «{other.get('name')}»")
        if existing:
            existing["name"] = name
            existing["roleId"] = role_id
            existing["phone"] = phone
            existing["hourlyRate"] = rate
            existing["active"] = active
            if raw_pin:
                existing["pinHash"] = hash_pin(raw_pin)
                existing["isDefaultPin"] = raw_pin in ("1111", "2222", "3333", "0000")
            saved = existing
            self.log_audit(actor, "owner", "MEMBER_UPDATED", f"{name} (role={role_id}, active={active})", ip=ip)
        else:
            if not raw_pin:
                raise ValueError("Для нового сотрудника необходимо задать PIN-код (4–8 цифр)")
            new_id = mid or f"emp-{int(time.time() * 1000)}"
            saved = {
                "id": new_id,
                "name": name,
                "roleId": role_id,
                "phone": phone,
                "hourlyRate": rate,
                "active": active,
                "pinHash": hash_pin(raw_pin),
                "isDefaultPin": raw_pin in ("1111", "2222", "3333", "0000"),
            }
            members.append(saved)
            self.log_audit(actor, "owner", "MEMBER_CREATED", f"{name} (role={role_id})", ip=ip)
        self._save_staff()
        return self._public_member(saved)

    def delete_member(self, member_id: str, actor: str = "Администратор", ip: str = "") -> bool:
        members = self._data.get("members") or []
        target = next((m for m in members if m.get("id") == member_id), None)
        if not target:
            return False
        owners = [m for m in members if m.get("roleId") == "owner" and m.get("active", True)]
        if target.get("roleId") == "owner" and len(owners) <= 1:
            raise ValueError("Нельзя удалить единственного активного управляющего")
        self._data["members"] = [m for m in members if m.get("id") != member_id]
        self._save_staff()
        self.log_audit(actor, "owner", "MEMBER_DELETED", f"{target.get('name')} ({member_id})", ip=ip)
        return True

    def update_roles(self, roles: List[Dict[str, Any]], actor: str = "Администратор", ip: str = "") -> List[Dict[str, Any]]:
        if not isinstance(roles, list) or not roles:
            raise ValueError("Список ролей не может быть пустым")
        cleaned: List[Dict[str, Any]] = []
        for r in roles:
            if not isinstance(r, dict) or not r.get("id") or not r.get("name"):
                continue
            rid = str(r["id"]).strip()
            perms_in = r.get("permissions") or {}
            perms = {k: bool(perms_in.get(k, False)) for k in ALL_PERMISSIONS}
            if rid == "owner":
                perms = {k: True for k in ALL_PERMISSIONS}
            cleaned.append({
                "id": rid,
                "name": str(r["name"]).strip(),
                "color": str(r.get("color") or "bg-slate-100 text-slate-700 border-slate-300"),
                "permissions": perms,
            })
        if not any(r["id"] == "owner" for r in cleaned):
            raise ValueError("Роль 'owner' обязательна")
        self._data["roles"] = cleaned
        self._save_staff()
        self.log_audit(actor, "owner", "ROLES_UPDATED", f"roles={len(cleaned)}", ip=ip)
        return deepcopy(cleaned)

    def open_shift(self, staff_id: str, note: str = "", actor: str = "", ip: str = "") -> Dict[str, Any]:
        if self._data.get("activeShift"):
            raise ValueError("Сначала закройте текущую активную смену")
        member = next((m for m in (self._data.get("members") or []) if m.get("id") == staff_id), None)
        if not member or not member.get("active", True):
            raise ValueError("Сотрудник не найден или деактивирован")
        pub = self._public_member(member)
        shift = {
            "id": f"shift-{int(time.time() * 1000)}",
            "staffId": pub["id"],
            "staffName": pub["name"],
            "roleName": pub["roleName"],
            "startedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "revenue": 0,
            "note": str(note or "").strip(),
        }
        self._data["activeShift"] = shift
        self._save_staff()
        self.log_audit(actor or pub["name"], pub["roleId"], "SHIFT_OPENED", f"employee={pub['name']}", ip=ip)
        return deepcopy(shift)

    def close_shift(self, revenue: float = 0, note: str = "", actor: str = "", ip: str = "") -> Dict[str, Any]:
        cur = self._data.get("activeShift")
        if not cur:
            raise ValueError("Нет открытой смены")
        closed = dict(cur)
        closed["endedAt"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        closed["revenue"] = round(float(revenue or 0), 2)
        if note:
            closed["note"] = (f"{closed.get('note', '')} | {note}".strip(" |"))
        hist = self._data.setdefault("shiftHistory", [])
        hist.insert(0, closed)
        self._data["shiftHistory"] = hist[:200]
        self._data["activeShift"] = None
        self._save_staff()
        self.log_audit(actor or closed.get("staffName", ""), "admin", "SHIFT_CLOSED", f"revenue={closed['revenue']}", ip=ip)
        return closed


    def clear_shift_history(self, actor: str = "Администратор", ip: str = "") -> None:
        self._data["activeShift"] = None
        self._data["shiftHistory"] = []
        self._save_staff()
        self.log_audit(actor, "owner", "SHIFT_HISTORY_CLEARED", "История смен очищена", ip=ip)

def sanitize_settings_for_client(settings: Dict[str, Any], can_view_secrets: bool = False) -> Dict[str, Any]:
    """Удаляет staffData и маскирует пароли при отдаче настроек клиентам."""
    out = deepcopy(settings or {})
    out.pop("staffData", None)
    gs = out.get("gameSettings")
    if isinstance(gs, dict):
        has_adult = bool(str(gs.get("adultPassword") or "").strip())
        gs["hasAdultPassword"] = has_adult
        if not can_view_secrets:
            gs["adultPassword"] = "********" if has_adult else ""
    fw = out.get("firmwareSettings")
    if isinstance(fw, dict):
        has_ota = bool(str(fw.get("otaPassword") or "").strip())
        fw["hasOtaPassword"] = has_ota
        if not can_view_secrets:
            fw["otaPassword"] = "********" if has_ota else ""
    return out


auth_mgr = AuthManager()
