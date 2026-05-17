import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/user";
import { sendActivationEmail } from "@/lib/email";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { name, email, password } = parsed.data;

    const [hashedPassword, tokenBytes] = await Promise.all([
      bcrypt.hash(password, 12),
      Promise.resolve(randomBytes(32)),
    ]);
    const activationToken = tokenBytes.toString("hex");
    const ACTIVATION_TTL_MS = 24 * 60 * 60 * 1000;
    const activationExpires = new Date(Date.now() + ACTIVATION_TTL_MS);

    let user;
    try {
      user = await prisma.user.create({
        data: {
          name,
          email: normalizeEmail(email),
          password: hashedPassword,
          activationToken,
          activationExpires,
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        return NextResponse.json(
          { error: "An account with this email already exists" },
          { status: 409 },
        );
      }
      throw err;
    }

    const activationUrl = `${process.env.AUTH_URL ?? "http://localhost:3000"}/api/auth/activate?token=${activationToken}`;

    let emailSent = false;
    try {
      await sendActivationEmail({ to: user.email, activationUrl });
      emailSent = true;
    } catch (err) {
      console.error("[register] Failed to send activation email:", err);
    }

    // In production, if email fails, surface it so the user knows to contact support.
    // In dev, always return the activationUrl so the developer can activate manually.
    const isDev = process.env.NODE_ENV !== "production";
    if (!emailSent && !isDev) {
      return NextResponse.json(
        {
          success: false,
          error:
            "We couldn't send the activation email right now. Please try again later or contact support.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Account created! Please check your email to activate your account.",
        ...(isDev && { activationUrl }),
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
