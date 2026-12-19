import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "lic_session";
const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret-change-me");

export async function createSession(username) {
  const token = await new SignJWT({ username })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 3600,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

export async function getSession() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    return (await jwtVerify(token, secret())).payload;
  } catch {
    return null;
  }
}

// Wrap API handlers: enforces auth, connects DB, converts errors to JSON.
export function api(handler) {
  return async (req, ctx) => {
    try {
      if (!(await getSession())) return Response.json({ error: "Unauthorized" }, { status: 401 });
      const { connectDB } = await import("@/lib/db");
      await connectDB();
      const params = ctx?.params ? await ctx.params : {};
      return await handler(req, params);
    } catch (e) {
      console.error(e);
      return Response.json({ error: e.message || "Server error" }, { status: e.name === "ValidationError" ? 400 : 500 });
    }
  };
}
