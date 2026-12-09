
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

interface WallComposerProps {
  onPostCreated: () => void;
}

export default function WallComposer({
  onPostCreated,
}: WallComposerProps) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  
const handleShare = async () => {
  const trimmedMessage = message.trim();

  if (!trimmedMessage || loading) return;

  setLoading(true);
  setError("");

  try {
    const { error: insertError } = await supabase
      .from("posts")
      .insert({
        author_name: "Guest",
        message: trimmedMessage,
      });

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setMessage("");
    onPostCreated();
  } catch (error) {
    console.error("Supabase connection error:", error);

    setError(
      error instanceof Error
        ? error.message
        : "An unexpected error occurred."
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <section className="border border-gray-300 bg-white p-4">
      <h2 className="mb-3 border-b border-gray-200 pb-2 text-lg font-bold text-[#3b5998]">
        Write something...
      </h2>

      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        maxLength={280}
        placeholder="What's on your mind?"
        disabled={loading}
        className="min-h-24 w-full resize-y border border-gray-300 p-3 text-sm text-gray-800 outline-none focus:border-[#3b5998] disabled:bg-gray-100"
      />

      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {message.length}/280 characters
        </span>

        <button
          onClick={handleShare}
          disabled={!message.trim() || loading}
          className="bg-[#3b5998] px-5 py-2 text-sm font-bold text-white hover:bg-[#314d86] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Sharing..." : "Share"}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          Failed to share: {error}
        </p>
      )}
    </section>
  );
}
