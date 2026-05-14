import { NextResponse } from "next/server";
import { AUTH_COOKIE, COOKIE_OPTIONS, signToken } from "@/lib/auth";

export async function POST(request: Request) {
  const expected = process.env.APP_PASSWORD;
  if (!expected) {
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

  if (typeof password !== "string" || password !== expected) {
    const url = new URL("/login?error=1", request.url);
    return NextResponse.redirect(url, { status: 303 });
  }

  const url = new URL("/", request.url);
  const res = NextResponse.redirect(url, { status: 303 });
  res.cookies.set(AUTH_COOKIE, await signToken(), COOKIE_OPTIONS);
  return res;
}
