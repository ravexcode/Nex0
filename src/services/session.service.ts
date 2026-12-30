import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { clearSidebarCache } from "@/components/layouts/sidebar-cache";

function readCookie(name: string) {
  const cookies = `; ${document.cookie}`;
  const parts = cookies.split(`; ${name}=`);

  if (parts && parts.length === 2) {
    const value = parts.pop()!.split(";").shift();
    return value ? decodeURIComponent(value) : null;
  }

  return null;
}

export function getSessionStr() {
  return readCookie("token");
}

export function getRefreshStr() {
  return readCookie("refresh");
}

export function hasSession() {
  if(getSessionStr()) return true;

  return false;
}

export function deleteSessionStr() {
  document.cookie = "token=; max-age=0; path=/";
  document.cookie = "refresh=; max-age=0; path=/";
}

export function saveSession(token: string, refreshToken?: string) {
  const expires = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

  const cookie = [
    `token=${encodeURIComponent(token)}`,
    `Expires=${expires.toUTCString()}`,
    "Path=/",
    ...(window.location.protocol === "https:" ? ["Secure"] : []),
    "SameSite=Lax"
  ].join("; ");

  document.cookie = cookie;

  if (refreshToken) {
    document.cookie = [
      `refresh=${encodeURIComponent(refreshToken)}`,
      `Expires=${expires.toUTCString()}`,
      "Path=/",
      ...(window.location.protocol === "https:" ? ["Secure"] : []),
      "SameSite=Lax"
    ].join("; ");
  }
}

// The router stays in the signature because every caller passes it.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function logOut(router: AppRouterInstance) {
  deleteSessionStr();
  window.localStorage.clear();
  clearSidebarCache();

  // Full page load: the client router may have cached "/" as the signed-in redirect to /dashboard.
  window.location.assign("/");
}