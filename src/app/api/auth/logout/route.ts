import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  const url = new URL("/login", request.url);
  const res = NextResponse.redirect(url, { status: 303 });
  res.cookies.delete(AUTH_COOKIE);
  return res;
}
