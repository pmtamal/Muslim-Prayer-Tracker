export const USER_PROFILE_SELECT = {
  id: true,
  name: true,
  firstName: true,
  lastName: true,
  email: true,
  image: true,
  bio: true,
  password: true,
} as const;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
