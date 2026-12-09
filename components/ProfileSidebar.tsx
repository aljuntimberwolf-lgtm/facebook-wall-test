"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";

const PROFILE_PHOTO_KEY = "profilePhoto";

let listeners: Array<() => void> = [];

function subscribe(listener: () => void) {
  listeners.push(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === PROFILE_PHOTO_KEY) {
      listener();
    }
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners = listeners.filter((item) => item !== listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot() {
  return localStorage.getItem(PROFILE_PHOTO_KEY);
}

function getServerSnapshot() {
  return null;
}

function setStoredPhoto(url: string) {
  localStorage.setItem(PROFILE_PHOTO_KEY, url);
  listeners.forEach((listener) => listener());
}

export default function ProfileSidebar() {
  const profilePhoto = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handlePhotoUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      return;
    }

    setUploading(true);

    try {
      const extension = file.name.split(".").pop() || "jpg";
      const filePath = `posts/profiles/${crypto.randomUUID()}.${extension}`;

      const { error } = await supabase.storage
        .from("post-media")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("post-media")
        .getPublicUrl(filePath);

      setStoredPhoto(data.publicUrl);
    } catch (error) {
      console.error("Profile photo upload failed:", error);
      alert("Unable to upload profile photo. Please try again.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <aside className="w-full md:w-[220px]">
      <div className="border border-gray-300 bg-white p-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePhotoUpload}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="mb-3 flex h-36 w-full items-center justify-center overflow-hidden bg-[#e9ebee] text-5xl text-gray-400 hover:opacity-90"
          title="Change profile photo"
        >
          {profilePhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profilePhoto}
              alt="Profile"
              className="h-full w-full object-cover"
            />
          ) : (
            "👤"
          )}
        </button>

        <p className="mb-2 text-center text-xs text-[#3b5998]">
          {uploading ? "Uploading photo..." : "Click photo to change"}
        </p>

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
