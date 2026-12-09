
"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import ProfileSidebar from "@/components/ProfileSidebar";
import WallComposer from "@/components/WallComposer";
import WallFeed from "@/components/WallFeed";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main className="min-h-screen bg-[#e9ebee]">
      <Navbar />

      <div className="mx-auto grid max-w-[1000px] grid-cols-1 gap-5 px-4 py-6 md:grid-cols-[220px_1fr]">
        <ProfileSidebar />

        <div>
          <div className="mb-4 border border-gray-300 bg-white p-4">
            <h1 className="text-xl font-bold text-[#3b5998]">
              My Wall
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Share your thoughts with everyone.
            </p>
          </div>

          <WallComposer
            onPostCreated={() => setRefreshKey((key) => key + 1)}
          />
          <WallFeed refreshKey={refreshKey} />
        </div>
      </div>
    </main>
  );
}
