import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const url = new URL("/api/auth/signout", request.url);
  return NextResponse.redirect(url, { status: 303 });
}
