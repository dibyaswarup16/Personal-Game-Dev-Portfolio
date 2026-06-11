export const ADMIN_AUTH_KEY = "dibya-admin-authenticated";
export const ADMIN_ENTRY_KEY = "dibya-admin-entry-token";
export const ADMIN_SESSION_HOURS = 2;

const allowedIdentityHashes = [
  "4276f0840878d390ef6541f87e4123ac8e8aa68ad312c149dabb085f28065bf3",
  "c7b8d0330243fb2f6aa5deb1997d3f8a20261ca846aa1af72680f03ec378fdd5"
];
const passwordHash = "86fb620366bdb282d602ff7b7ab3929eada0caa8495c6b87c8f9b997033e858f";

export type AdminSession = {
  token: string;
  identity: string;
  expiresAt: number;
};

export function createAdminSession(identity: string): AdminSession {
  const randomPart =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return {
    token: `admin-session-${randomPart}`,
    identity,
    expiresAt: Date.now() + ADMIN_SESSION_HOURS * 60 * 60 * 1000
  };
}

export async function verifyAdminLogin(identity: string, password: string) {
  const identityHash = await sha256(identity.trim().toLowerCase());
  const enteredPasswordHash = await sha256(password);
  return allowedIdentityHashes.includes(identityHash) && enteredPasswordHash === passwordHash;
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function createAdminEntryToken() {
  const token =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  window.sessionStorage.setItem(ADMIN_ENTRY_KEY, token);
  return token;
}

export function readAdminSession(): AdminSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  const saved = window.localStorage.getItem(ADMIN_AUTH_KEY);
  if (!saved || saved === "true") {
    return null;
  }

  try {
    const session = JSON.parse(saved) as AdminSession;
    if (!session.token?.startsWith("admin-session-") || !session.expiresAt || session.expiresAt <= Date.now()) {
      window.localStorage.removeItem(ADMIN_AUTH_KEY);
      return null;
    }

    return session;
  } catch {
    window.localStorage.removeItem(ADMIN_AUTH_KEY);
    return null;
  }
}

export function clearAdminSession() {
  window.localStorage.removeItem(ADMIN_AUTH_KEY);
  window.sessionStorage.removeItem(ADMIN_ENTRY_KEY);
}
