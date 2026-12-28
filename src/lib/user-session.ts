import "server-only";
import { cookies } from "next/headers";

export const USER_COOKIE_NAME = "nsct_username";
export const USERNAME_REGEX = /^[a-z0-9_.-]{2,30}$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username);
}

export async function getSessionUsername(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(USER_COOKIE_NAME)?.value;
  if (!raw) return null;
  const normalized = normalizeUsername(raw);
  return isValidUsername(normalized) ? normalized : null;
}
