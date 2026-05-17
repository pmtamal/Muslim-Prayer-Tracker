import Link from "next/link";
import { auth } from "@/auth";
import { UserAvatar } from "./UserAvatar";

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
      <nav className="mx-auto flex max-w-3xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <Link
          href="/"
          className="text-base font-semibold text-gray-900 dark:text-gray-100"
        >
          Prayer Tracker
        </Link>
        <div className="-mx-1 flex flex-wrap items-center gap-x-0.5 gap-y-1 text-sm sm:mx-0 sm:gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-2 py-1 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 sm:px-2.5"
            >
              {l.label}
            </Link>
          ))}
          {user && (
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800 sm:px-2.5"
              title="Profile"
            >
              <UserAvatar
                image={user.image}
                name={user.name}
                email={user.email || ""}
                size="sm"
              />
            </Link>
          )}
          <form action="/api/auth/signout" method="post" className="ml-auto sm:ml-0">
            <button
              type="submit"
              className="rounded-md px-2 py-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300 sm:px-2.5"
            >
              Logout
            </button>
          </form>
        </div>
      </nav>
    </header>
  );
}
