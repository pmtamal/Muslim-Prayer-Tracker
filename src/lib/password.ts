import bcrypt from "bcryptjs";

export async function verifyPassword(input: string): Promise<boolean> {
  const hash = process.env.APP_PASSWORD_HASH;
  if (!hash) throw new Error("APP_PASSWORD_HASH is not set");
  if (!input) return false;
  return bcrypt.compare(input, hash);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}
