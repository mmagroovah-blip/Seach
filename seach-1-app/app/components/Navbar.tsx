import Image from "next/image";
import Link from "next/link";
import { withBasePath } from "@/lib/site-path";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/prayer-request", label: "Prayer" },
  { href: "/giving", label: "Giving" },
  { href: "/admin", label: "Admin" },
];

export default function Navbar() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#e7e4dc] bg-[#f7f6f2]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-3"
            aria-label="Seach Apostolic Church home"
          >
            <Image
              src={withBasePath("/icons/church-icon-192.png")}
              alt=""
              width={44}
              height={44}
              priority
              className="size-11 shrink-0 rounded-full object-cover"
            />
            <span className="truncate text-sm font-semibold tracking-tight text-[#17243a] sm:text-lg">
              Seach Apostolic Church
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition hover:text-[#1e3a8a]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-[#e7e4dc] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(23,36,58,0.08)] backdrop-blur md:hidden"
      >
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold text-slate-600 transition hover:text-[#1e3a8a]"
          >
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
