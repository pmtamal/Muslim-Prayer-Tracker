import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { USER_PROFILE_SELECT } from "@/lib/user";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_UPLOAD_MB = 1;
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
const AVATAR_SIZE = 400; // max width/height in px
const JPEG_QUALITY = 85;

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("avatar") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPEG, PNG, WebP, GIF allowed." },
        { status: 400 },
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: `File too large. Max ${MAX_UPLOAD_MB}MB.` },
        { status: 400 },
      );
    }

    const filename = `${session.user.id}-${Date.now()}.jpg`;
    const avatarsDir = join(process.cwd(), "public", "avatars");
    await mkdir(avatarsDir, { recursive: true });

    // Dynamic import: sharp ships native binaries that Turbopack cannot bundle.
    const sharp = (await import("sharp")).default;
    const buffer = Buffer.from(await file.arrayBuffer());
    const outputBuffer = await sharp(buffer)
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover", position: "centre" })
      .jpeg({ quality: JPEG_QUALITY, progressive: true })
      .toBuffer();

    const filepath = join(avatarsDir, filename);
    await writeFile(filepath, outputBuffer);

    const imageUrl = `/avatars/${filename}`;

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: { image: imageUrl },
      select: USER_PROFILE_SELECT,
    });

    return NextResponse.json({ user, imageUrl });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
