
export default function Navbar() {
  return (
    <header className="bg-[#3b5998] text-white shadow-md">
      <div className="mx-auto flex max-w-[1100px] items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <h1 className="text-2xl font-bold tracking-tight">
            facebook
          </h1>

          <input
            type="search"
            placeholder="Search"
            className="w-64 rounded-sm border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 outline-none"
          />
        </div>

        <nav className="flex items-center gap-5 text-sm font-semibold">
          <a href="#" className="hover:underline">Home</a>
          <a href="#" className="hover:underline">Profile</a>
          <a href="#" className="hover:underline">Friends</a>
          <a href="#" className="hover:underline">Account</a>
        </nav>
      </div>
    </header>
  );
}
