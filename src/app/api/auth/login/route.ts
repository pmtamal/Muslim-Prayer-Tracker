import { NextResponse } from "next/server";
import { AUTH_COOKIE, COOKIE_OPTIONS, signToken } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

export async function POST(request: Request) {
  if (!process.env.APP_PASSWORD_HASH) {
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  let password: unknown;
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const body = await request.json().catch(() => ({}));
    password = (body as { password?: unknown }).password;
  } else {
    const form = await request.formData();
    password = form.get("password");
  }

  const ok = typeof password === "string" && (await verifyPassword(password));
  if (!ok) {
    const url = new URL("/login?error=1", request.url);
    return NextResponse.redirect(url, { status: 303 });
  }

  const url = new URL("/", request.url);
  const res = NextResponse.redirect(url, { status: 303 });
  res.cookies.set(AUTH_COOKIE, await signToken(), COOKIE_OPTIONS);
  return res;
}
