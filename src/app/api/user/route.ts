import { NextRequest, NextResponse } from "next/server";
import {
  InvalidPinError,
  PinAlreadySetError,
  UsernameTakenError,
  authenticateUser,
  createUser,
  setPinForLegacyUser,
} from "@/lib/db-service";
import { isDatabaseConfigured } from "@/lib/mongodb";
import {
  clearSessionCookie,
  isValidPin,
  isValidUsername,
  normalizePin,
  normalizeUsername,
  setSignedSessionCookie,
} from "@/lib/user-session";

export const dynamic = "force-dynamic";

const MAX_FAILED_ATTEMPTS = 10;
const THROTTLE_WINDOW_MS = 5 * 60 * 1000;
const WRONG_PIN_DELAY_MS = 200;

const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function isThrottled(username: string): boolean {
  const entry = failedAttempts.get(username);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    failedAttempts.delete(username);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(username: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(username);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(username, { count: 1, resetAt: now + THROTTLE_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

function clearFailedAttempts(username: string): void {
  failedAttempts.delete(username);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured. Add MONGODB_URI to .env.local." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { mode, name, username: rawUsername, pin: rawPin } = body as {
    mode?: string;
    name?: string;
    username?: string;
    pin?: string;
  };

  if (typeof rawUsername !== "string") {
    return NextResponse.json(
      { error: "Please enter a username." },
      { status: 400 }
    );
  }

  const username = normalizeUsername(rawUsername);
  if (!isValidUsername(username)) {
    return NextResponse.json(
      {
        error:
          "Username must be 2–30 characters using letters, numbers, _, ., or -.",
      },
      { status: 400 }
    );
  }

  const pin = typeof rawPin === "string" ? normalizePin(rawPin) : "";

  try {
    if (mode === "create") {
      if (typeof name !== "string" || !name.trim()) {
        return NextResponse.json(
          { error: "Please enter your name." },
          { status: 400 }
        );
      }
      if (!isValidPin(pin)) {
        return NextResponse.json(
          { error: "PIN must be 4–8 digits.", code: "INVALID_PIN" },
          { status: 400 }
        );
      }
      const user = await createUser(name, username, pin);
      clearFailedAttempts(username);
      const res = NextResponse.json({ ok: true, user, progress: {} });
      setSignedSessionCookie(req, res, user.username);
      return res;
    }

    if (mode === "login") {
      if (isThrottled(username)) {
        return NextResponse.json(
          {
            error: "Too many failed PIN attempts. Try again in a few minutes.",
            code: "TOO_MANY_ATTEMPTS",
          },
          { status: 429 }
        );
      }

      const result = await authenticateUser(username, pin);
      if (result.status === "not_found") {
        return NextResponse.json(
          {
            error: `No profile found for "@${username}". Create a new profile instead?`,
            code: "USER_NOT_FOUND",
          },
          { status: 404 }
        );
      }

      if (result.status === "needs_pin_setup") {
        return NextResponse.json({
          ok: false,
          needsPinSetup: true,
          user: result.user,
        });
      }

      if (result.status === "invalid_pin") {
        recordFailedAttempt(username);
        await sleep(WRONG_PIN_DELAY_MS);
        return NextResponse.json(
          { error: "Incorrect PIN. Try again.", code: "INVALID_PIN" },
          { status: 401 }
        );
      }

      clearFailedAttempts(username);
      const res = NextResponse.json({
        ok: true,
        user: result.user,
        progress: result.progress,
      });
      setSignedSessionCookie(req, res, result.user.username);
      return res;
    }

    if (mode === "set-pin") {
      if (!isValidPin(pin)) {
        return NextResponse.json(
          { error: "PIN must be 4–8 digits.", code: "INVALID_PIN" },
          { status: 400 }
        );
      }

      const updated = await setPinForLegacyUser(username, pin);
      if (!updated) {
        return NextResponse.json(
          {
            error: `No profile found for "@${username}".`,
            code: "USER_NOT_FOUND",
          },
          { status: 404 }
        );
      }

      clearFailedAttempts(username);
      const res = NextResponse.json({
        ok: true,
        user: updated.user,
        progress: updated.progress,
      });
      setSignedSessionCookie(req, res, updated.user.username);
      return res;
    }

    return NextResponse.json({ error: "Invalid mode." }, { status: 400 });
  } catch (err) {
    if (err instanceof UsernameTakenError) {
      return NextResponse.json(
        {
          error: `Username "@${username}" already exists. Already have an account?`,
          code: "USERNAME_TAKEN",
        },
        { status: 409 }
      );
    }
    if (err instanceof InvalidPinError) {
      return NextResponse.json(
        { error: err.message, code: "INVALID_PIN" },
        { status: 400 }
      );
    }
    if (err instanceof PinAlreadySetError) {
      return NextResponse.json(
        { error: err.message, code: "PIN_ALREADY_SET" },
        { status: 409 }
      );
    }
    console.error("POST /api/user failed:", err);
    return NextResponse.json(
      { error: "Could not access database. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(req, res);
  return res;
}
