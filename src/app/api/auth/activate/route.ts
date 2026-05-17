import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(
      new URL("/login?error=InvalidActivationToken", request.url),
    );
  }

  const user = await prisma.user.findUnique({
    where: { activationToken: token },
  });

  if (!user) {
    return NextResponse.redirect(
      new URL("/login?error=InvalidActivationToken", request.url),
    );
  }

  if (user.activationExpires && user.activationExpires < new Date()) {
    return NextResponse.redirect(
      new URL("/login?error=ActivationExpired", request.url),
    );
  }

  if (user.emailVerified) {
    return NextResponse.redirect(
      new URL("/login?info=AlreadyActivated", request.url),
    );
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerified: new Date(),
      activationToken: null,
      activationExpires: null,
    },
  });

  return NextResponse.redirect(
    new URL("/login?activated=1", request.url),
  );
}
