"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { getSupabase } from "@/lib/supabase";
import {
  CameraIcon,
  PhotoIcon,
  UserIcon,
  UsersIcon,
  WallIcon,
} from "@/components/icons";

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

const SIDEBAR_LINKS = [
  { label: "My Profile", href: "#", icon: UserIcon },
  { label: "My Friends", href: "#", icon: UsersIcon },
  { label: "My Photos", href: "#", icon: PhotoIcon },
  { label: "My Wall", href: "#", icon: WallIcon },
];

export default function ProfileSidebar() {
  const profilePhoto = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  async function handlePhotoUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be smaller than 5 MB.");
      return;
    }

    setUploadError("");
    setUploading(true);

    try {
      const supabase = getSupabase();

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
      setUploadError("Unable to upload photo. Please try again.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <aside className="w-full">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="h-20 bg-gradient-to-r from-[#3b5998] to-[#6b8fd6]" />

        <div className="px-4 pb-4">
          <div className="-mt-11 flex justify-center">
            <button
              type="button"
              onClick={openFilePicker}
              disabled={uploading}
              title={profilePhoto ? "Change profile photo" : "Add profile photo"}
              className="group relative h-[88px] w-[88px] overflow-hidden rounded-full border-4 border-white bg-[#eef2f8] shadow-md"
            >
              {profilePhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profilePhoto}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-[#9aa8c2]">
                  <UserIcon className="h-10 w-10" />
                </span>
              )}

              <span className="absolute inset-0 hidden items-center justify-center bg-black/40 text-white group-hover:flex">
                <CameraIcon className="h-6 w-6" />
              </span>

              {uploading && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                </span>
              )}
            </button>
          </div>

          <h2 className="mt-3 text-center text-lg font-bold text-gray-800">
            Your Name
          </h2>
          <p className="mt-0.5 text-center text-xs text-gray-500">
            Welcome to my wall!
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoUpload}
          />

          <button
            type="button"
            onClick={openFilePicker}
            disabled={uploading}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#3b5998] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#324c85] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CameraIcon className="h-4 w-4" />
            {uploading
              ? "Uploading..."
              : profilePhoto
                ? "Change Photo"
                : "Add Photo"}
          </button>

          {uploadError && (
            <p className="mt-2 text-center text-xs text-red-600">
              {uploadError}
            </p>
          )}

          <hr className="my-4 border-gray-100" />

          <nav className="space-y-1 text-sm">
            {SIDEBAR_LINKS.map((link) => {
              const ItemIcon = link.icon;

              return (
                <a
                  key={link.label}
                  href={link.href}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-gray-600 transition hover:bg-[#3b5998]/10 hover:text-[#3b5998]"
                >
                  <ItemIcon className="h-4 w-4" />
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
}
