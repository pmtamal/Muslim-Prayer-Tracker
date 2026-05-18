import Link from "next/link";
import { auth } from "@/auth";
import { UserMenu } from "./UserMenu";
import { MobileNav } from "./MobileNav";

const LINKS = [
  { href: "/", label: "Today" },
  { href: "/history", label: "History" },
  { href: "/summary", label: "Summary" },
  { href: "/calendar", label: "Calendar" },
  { href: "/settings", label: "Settings" },
];

export async function NavBar() {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <nav className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        {/* Logo */}
        <Link
          href="/"
          className="text-base font-semibold text-gray-900 dark:text-gray-100"
        >
          Prayer Tracker
        </Link>

        {/* Desktop nav links */}
        <div className="hidden items-center gap-1 sm:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              {l.label}
            </Link>
          ))}

          {user && (
            <div className="ml-2">
              <UserMenu user={user} />
            </div>
          )}
        </div>

        {/* Mobile: hamburger + avatar */}
        <div className="flex items-center gap-2 sm:hidden">
          {user && <UserMenu user={user} />}
          <MobileNav />
        </div>
      </nav>
    </header>
  );
}
