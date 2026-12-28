import "server-only";
import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";

export const USER_COOKIE_NAME = "nsct_username";
export const USERNAME_REGEX = /^[a-z0-9_.-]{2,30}$/;
export const PIN_REGEX = /^\d{4,8}$/;
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 400; // 400 days (browser maximum)

const SCRYPT_KEYLEN = 32;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username);
}

export function normalizePin(raw: string): string {
  return raw.trim();
}

export function isValidPin(pin: string): boolean {
  return PIN_REGEX.test(pin);
}

export function hashPin(pin: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(pin, salt, SCRYPT_KEYLEN).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPin(pin: string, stored: string): boolean {
  if (!stored || typeof stored !== "string") return false;
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex || expectedHex.length !== SCRYPT_KEYLEN * 2) {
    return false;
  }
  try {
    const expected = Buffer.from(expectedHex, "hex");
    if (expected.length !== SCRYPT_KEYLEN) return false;
    const actual = scryptSync(pin, salt, SCRYPT_KEYLEN);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function getSessionSecret(): Buffer {
  const raw =
    process.env.SESSION_SECRET ||
    process.env.MONGODB_URI ||
    "nsct2027-local-secret";
  return createHash("sha256").update(raw).digest();
}

function computeMac(username: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(username)
    .digest("base64url");
}

export function signSessionCookieValue(username: string): string {
  const normalized = normalizeUsername(username);
  return `${normalized}.${computeMac(normalized)}`;
}

export function verifySessionCookieValue(raw: string): string | null {
  if (!raw || typeof raw !== "string") return null;
  const dotIdx = raw.lastIndexOf(".");
  if (dotIdx <= 0 || dotIdx === raw.length - 1) return null;

  const username = normalizeUsername(raw.slice(0, dotIdx));
  const providedMac = raw.slice(dotIdx + 1);
  if (!isValidUsername(username) || !providedMac) return null;

  const expectedMac = computeMac(username);
  const a = Buffer.from(providedMac, "utf8");
  const b = Buffer.from(expectedMac, "utf8");
  if (a.length !== b.length) return null;
  if (!timingSafeEqual(a, b)) return null;

  return username;
}

export interface SessionCookieState {
  username: string;
  signed: boolean;
}

export function parseSessionCookieValue(raw: string): SessionCookieState | null {
  if (!raw || typeof raw !== "string") return null;
  const verified = verifySessionCookieValue(raw);
  if (verified) return { username: verified, signed: true };
  const normalized = normalizeUsername(raw);
  if (isValidUsername(normalized)) return { username: normalized, signed: false };
  return null;
}

export async function getSessionCookieState(): Promise<SessionCookieState | null> {
  const store = await cookies();
  const raw = store.get(USER_COOKIE_NAME)?.value;
  if (!raw) return null;
  return parseSessionCookieValue(raw);
}

export async function getSessionUsername(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(USER_COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifySessionCookieValue(raw);
}

function isSecureRequest(req: NextRequest): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return req.nextUrl.protocol === "https:";
}

export function setSignedSessionCookie(
  req: NextRequest,
  res: NextResponse,
  username: string
): void {
  res.cookies.set(USER_COOKIE_NAME, signSessionCookieValue(username), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: isSecureRequest(req),
  });
}

export function clearSessionCookie(
  req: NextRequest,
  res: NextResponse
): void {
  res.cookies.set(USER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isSecureRequest(req),
  });
}
