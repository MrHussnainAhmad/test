import { NextRequest, NextResponse } from "next/server";
import {
  UsernameTakenError,
  createUser,
  findUserAndProgress,
} from "@/lib/db-service";
import { isDatabaseConfigured } from "@/lib/mongodb";
import {
  USER_COOKIE_NAME,
  isValidUsername,
  normalizeUsername,
} from "@/lib/user-session";

export const dynamic = "force-dynamic";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 400; // 400 days (browser maximum)

function isSecureRequest(req: NextRequest): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return req.nextUrl.protocol === "https:";
}

function setUserCookie(req: NextRequest, res: NextResponse, username: string) {
  res.cookies.set(USER_COOKIE_NAME, username, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: isSecureRequest(req),
  });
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

  const { mode, name, username: rawUsername } = body as {
    mode?: string;
    name?: string;
    username?: string;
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

  try {
    if (mode === "create") {
      if (typeof name !== "string" || !name.trim()) {
        return NextResponse.json(
          { error: "Please enter your name." },
          { status: 400 }
        );
      }
      const user = await createUser(name, username);
      const res = NextResponse.json({ ok: true, user, progress: {} });
      setUserCookie(req, res, user.username);
      return res;
    }

    if (mode === "login") {
      const found = await findUserAndProgress(username);
      if (!found) {
        return NextResponse.json(
          {
            error: `No profile found for "@${username}". Create a new profile instead?`,
            code: "USER_NOT_FOUND",
          },
          { status: 404 }
        );
      }
      const res = NextResponse.json({
        ok: true,
        user: found.user,
        progress: found.progress,
      });
      setUserCookie(req, res, found.user.username);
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
    console.error("POST /api/user failed:", err);
    return NextResponse.json(
      { error: "Could not access database. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isSecureRequest(req),
  });
  return res;
}
