
const NAV_LINKS = [
  { label: "Home", href: "#" },
  { label: "Profile", href: "#" },
  { label: "Friends", href: "#" },
  { label: "Account", href: "#" },
];

export default function Navbar() {
  return (
    <header className="bg-[#3b5998] text-white shadow-md">
      <div className="mx-auto max-w-[1100px] px-4 py-3">
        <div className="flex items-center gap-3 sm:gap-6">
          <h1 className="shrink-0 text-xl font-bold tracking-tight sm:text-2xl">
            facebook
          </h1>

          <input
            type="search"
            placeholder="Search"
            className="min-w-0 flex-1 rounded-sm border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 outline-none sm:max-w-xs md:max-w-sm"
          />

          <nav
            aria-label="Primary"
            className="ml-auto hidden items-center gap-5 text-sm font-semibold md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a key={link.label} href={link.href} className="hover:underline">
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <nav
          aria-label="Primary mobile"
          className="mt-3 flex items-center justify-around gap-3 overflow-x-auto whitespace-nowrap border-t border-white/20 pt-2 text-sm font-semibold md:hidden"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="shrink-0 hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
