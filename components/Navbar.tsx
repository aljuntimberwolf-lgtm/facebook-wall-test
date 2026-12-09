
import { SearchIcon } from "@/components/icons";

const NAV_LINKS = [
  { label: "Home", href: "#" },
  { label: "Profile", href: "#" },
  { label: "Friends", href: "#" },
  { label: "Account", href: "#" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 bg-gradient-to-b from-[#3b5998] to-[#33508a] text-white shadow-lg">
      <div className="mx-auto max-w-[1080px] px-4 py-3">
        <div className="flex items-center gap-3 sm:gap-6">
          <a
            href="#"
            className="shrink-0 text-xl font-bold tracking-tight sm:text-2xl"
          >
            wall-test
          </a>

          <div className="relative min-w-0 flex-1 sm:max-w-xs md:max-w-sm">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search"
              className="w-full rounded-full border border-white/30 bg-white/95 py-2 pl-9 pr-3 text-sm text-gray-800 shadow-sm outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-white/60"
            />
          </div>

          <nav
            aria-label="Primary"
            className="ml-auto hidden items-center gap-1 text-sm font-semibold md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="rounded-full px-3 py-1.5 transition hover:bg-white/15"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <nav
          aria-label="Primary mobile"
          className="mt-3 flex items-center justify-between gap-1 overflow-x-auto border-t border-white/15 pt-2 text-sm font-semibold md:hidden"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="shrink-0 rounded-full px-3 py-1.5 transition hover:bg-white/15"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
