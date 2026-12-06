
"use client";

import { useState } from "react";

export default function WallComposer() {
  const [message, setMessage] = useState("");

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
        className="min-h-24 w-full resize-y border border-gray-300 p-3 text-sm text-gray-800 outline-none focus:border-[#3b5998]"
      />

      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {message.length}/280 characters
        </span>

        <button
          disabled={!message.trim()}
          className="bg-[#3b5998] px-5 py-2 text-sm font-bold text-white hover:bg-[#314d86] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Share
        </button>
      </div>
    </section>
  );
}
