import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { USER_PROFILE_SELECT } from "@/lib/user";
import { NavBar } from "@/components/NavBar";
import { ProfileForm } from "./ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: USER_PROFILE_SELECT,
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-2xl p-4 sm:p-6">
        <h1 className="mb-4 text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Profile
        </h1>
        <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <ProfileForm initial={user} hasPassword={!!user.password} />
        </div>
      </main>
    </>
  );
}
