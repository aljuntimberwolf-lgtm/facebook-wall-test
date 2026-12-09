
export default function Navbar() {
  return (
    <header className="bg-[#3b5998] text-white shadow-md">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-6">
          <h1 className="shrink-0 text-xl font-bold tracking-tight sm:text-2xl">
            facebook
          </h1>

          <input
            type="search"
            placeholder="Search"
            className="min-w-0 flex-1 rounded-sm border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 outline-none sm:max-w-xs"
          />
        </div>

        <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
          <a href="#" className="hover:underline">Home</a>
          <a href="#" className="hover:underline">Profile</a>
          <a href="#" className="hover:underline">Friends</a>
          <a href="#" className="hover:underline">Account</a>
        </nav>
      </div>
    </header>
  );
}
