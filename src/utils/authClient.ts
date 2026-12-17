function _isBoWSysSameOrigin(input: RequestInfo | URL): boolean {
  try {
    const raw = typeof input === "string"
      ? input
      : (typeof URL !== "undefined" && input instanceof URL)
        ? input.href
        : (input && typeof (input as any).url === "string")
          ? (input as any).url
          : String(input || "");
    if (!raw || raw.startsWith("/")) return true;
    if (!/^https?:\/\//i.test(raw)) return true;
    const u = new URL(raw);
    return u.host === window.location.host;
  } catch {
    return true;
  }
}
export type RolePermissions = {
  manageLanes: boolean;
  editScores: boolean;
  managePrices: boolean;
  manageShifts: boolean;
  manageTvAds: boolean;
  manageSystem: boolean;
};

export type AuthUser = {
  id: string;
  name: string;
  roleId: string;
  roleName: string;
  roleColor?: string;
  permissions: RolePermissions;
};

export type AuthState = {
  loaded: boolean;
  authEnabled: boolean;
  authenticated: boolean;
  user: AuthUser | null;
  members: { id: string; name: string; roleName: string; roleColor?: string; active: boolean }[];
};

const TOKEN_KEY = "bowsys_auth_token_v1";

let currentState: AuthState = {
  loaded: false,
  authEnabled: false,
  authenticated: false,
  user: null,
  members: [],
};

const listeners = new Set<(s: AuthState) => void>();
function emit() {
  listeners.forEach((fn) => {
    try { fn({ ...currentState }); } catch {}
  });
}

export function getAuthToken(): string {
  try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
}

export function setAuthToken(tok: string) {
  try {
    if (tok) localStorage.setItem(TOKEN_KEY, tok);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

export function getAuthState(): AuthState {
  return currentState;
}

export function subscribeAuth(fn: (s: AuthState) => void): () => void {
  listeners.add(fn);
  fn({ ...currentState });
  return () => { listeners.delete(fn); };
}

export function hasPerm(perm: keyof RolePermissions): boolean {
  if (!currentState.authEnabled && !currentState.user) return true;
  if (!currentState.user) return false;
  return Boolean(currentState.user.permissions?.[perm]);
}

let fetchPatched = false;
export function installAuthFetchInterceptor() {
  if (fetchPatched || typeof window === "undefined") return;
  fetchPatched = true;
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const isApi = urlStr.startsWith("/api/") || (urlStr.includes("://") && new URL(urlStr).pathname.startsWith("/api/"));
    const isTvPage = window.location.pathname.startsWith("/tv");
    if (isApi && !isTvPage) {
      const tok = getAuthToken();
      const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
      if (tok && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${tok}`);
      }
      const resp = await origFetch(input, { ...init, headers });
      if (resp.status === 401 && !urlStr.includes("/api/auth/login")) {
        setAuthToken("");
        refreshAuthStatus().catch(() => {});
      }
      return resp;
    }
    return origFetch(input, init);
  };
}

export async function refreshAuthStatus(): Promise<AuthState> {
  try {
    const r = await fetch("/api/auth/status", { cache: "no-store" });
    if (r.ok) {
      const d = await r.json();
      currentState = {
        loaded: true,
        authEnabled: Boolean(d.authEnabled),
        authenticated: Boolean(d.authenticated),
        user: d.user || null,
        members: Array.isArray(d.members) ? d.members : [],
      };
      if (!d.authenticated && getAuthToken()) {
        setAuthToken("");
      }
      emit();
    }
  } catch {}
  return currentState;
}

export async function loginWithPin(pin: string, staffId?: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin, staffId: staffId || undefined }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) {
      return { ok: false, error: d.detail || d.error || "Неверный PIN-код" };
    }
    if (d.token) setAuthToken(d.token);
    await refreshAuthStatus();
    return { ok: true };
  } catch {
    return { ok: false, error: "Нет связи с сервером" };
  }
}

export async function logoutAuth(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {}
  setAuthToken("");
  await refreshAuthStatus();
}
