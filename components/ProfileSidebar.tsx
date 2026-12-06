
export default function ProfileSidebar() {
  return (
    <aside className="w-full md:w-[220px]">
      <div className="border border-gray-300 bg-white p-3">
        <div className="mb-3 flex h-36 items-center justify-center bg-[#e9ebee] text-5xl text-gray-400">
          👤
        </div>

        <h2 className="text-lg font-bold text-[#3b5998]">
          Your Name
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          Welcome to my wall!
        </p>

        <hr className="my-3 border-gray-200" />

        <nav className="space-y-2 text-sm">
          <a href="#" className="block text-[#3b5998] hover:underline">My Profile</a>
          <a href="#" className="block text-[#3b5998] hover:underline">My Friends</a>
          <a href="#" className="block text-[#3b5998] hover:underline">My Photos</a>
          <a href="#" className="block text-[#3b5998] hover:underline">My Wall</a>
        </nav>
      </div>
    </aside>
  );
}
