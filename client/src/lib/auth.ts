import { useSyncExternalStore } from "react";

export type AuthRole = "ADMIN" | "MEMBER";

export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: AuthRole;
};

export type AuthSession = {
  accessToken: string;
  user: AuthUser;
};

const TOKEN_KEY = "medcare_token";
const USER_KEY = "medcare_user";
const LOGOUT_KEY = "medcare_logout";
const AUTH_CHANGE_EVENT = "medcare-auth-change";
let cachedAccessToken: string | null = null;
let cachedRawUser: string | null = null;
let cachedSession: AuthSession | null = null;

export function getDashboardPath(role: AuthRole) {
  return role === "ADMIN" ? "/dashboard/admin" : "/dashboard/user";
}

export function isPathAllowedForRole(pathname: string, role: AuthRole) {
  if (role === "ADMIN") {
    return pathname.startsWith("/admin") || pathname.startsWith("/dashboard/admin");
  }

  return pathname.startsWith("/user") || pathname.startsWith("/dashboard/user");
}

export function getStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  const accessToken = window.localStorage.getItem(TOKEN_KEY);
  const rawUser = window.localStorage.getItem(USER_KEY);

  if (!accessToken || !rawUser) return null;

  if (
    cachedSession &&
    cachedAccessToken === accessToken &&
    cachedRawUser === rawUser
  ) {
    return cachedSession;
  }

  try {
    const user = JSON.parse(rawUser) as AuthUser;
    const tokenPayload = parseTokenPayload(accessToken);

    if (
      !user?.id ||
      !user?.email ||
      !user?.role ||
      !tokenPayload ||
      tokenPayload.sub !== user.id ||
      tokenPayload.role !== user.role ||
      tokenPayload.exp <= Math.floor(Date.now() / 1000)
    ) {
      clearStoredSession();
      return null;
    }

    cachedAccessToken = accessToken;
    cachedRawUser = rawUser;
    cachedSession = { accessToken, user };

    return cachedSession;
  } catch {
    clearStoredSession();
    return null;
  }
}

function parseTokenPayload(token: string) {
  try {
    const body = token.split(".")[1];
    if (!body) return null;

    return JSON.parse(
      window.atob(body.replace(/-/g, "+").replace(/_/g, "/")),
    ) as {
      sub: string;
      role: AuthRole;
      exp: number;
    };
  } catch {
    return null;
  }
}

export function storeSession(session: AuthSession) {
  window.localStorage.setItem(TOKEN_KEY, session.accessToken);
  window.localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  cachedAccessToken = session.accessToken;
  cachedRawUser = JSON.stringify(session.user);
  cachedSession = session;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearStoredSession(reason?: "logout") {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  if (reason === "logout") {
    window.sessionStorage.setItem(LOGOUT_KEY, "1");
  }
  cachedAccessToken = null;
  cachedRawUser = null;
  cachedSession = null;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function consumeLogoutRedirect() {
  if (typeof window === "undefined") return false;

  const didLogout = window.sessionStorage.getItem(LOGOUT_KEY) === "1";
  window.sessionStorage.removeItem(LOGOUT_KEY);

  return didLogout;
}

export function useAuthSession() {
  const session = useSyncExternalStore<AuthSession | null | undefined>(
    (onStoreChange) => {
      window.addEventListener("storage", onStoreChange);
      window.addEventListener(AUTH_CHANGE_EVENT, onStoreChange);

      return () => {
        window.removeEventListener("storage", onStoreChange);
        window.removeEventListener(AUTH_CHANGE_EVENT, onStoreChange);
      };
    },
    getStoredSession,
    () => undefined,
  );

  const logout = () => {
    clearStoredSession("logout");
  };

  return {
    session,
    user: session?.user ?? null,
    isLoading: session === undefined,
    logout,
  };
}
