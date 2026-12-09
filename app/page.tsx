
"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import ProfileSidebar from "@/components/ProfileSidebar";
import WallComposer from "@/components/WallComposer";
import WallFeed from "@/components/WallFeed";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main className="min-h-screen">
      <Navbar />

      <div className="mx-auto grid max-w-[1080px] grid-cols-1 gap-5 px-4 py-6 md:grid-cols-[240px_1fr]">
        <ProfileSidebar />

        <div>
          <section className="mb-4 overflow-hidden rounded-xl bg-gradient-to-r from-[#3b5998] via-[#4361a3] to-[#6488c9] p-5 text-white shadow-sm">
            <h1 className="text-xl font-bold">My Wall</h1>
            <p className="mt-1 text-sm text-white/80">
              Share your thoughts with everyone.
            </p>
          </section>

          <WallComposer
            onPostCreated={() => setRefreshKey((key) => key + 1)}
          />
          <WallFeed refreshKey={refreshKey} />
        </div>
      </div>

      <footer className="mx-auto max-w-[1080px] px-4 pb-8 pt-2 text-center text-xs text-gray-400">
        Facebook Wall · Built with Next.js &amp; Supabase
      </footer>
    </main>
  );
}
