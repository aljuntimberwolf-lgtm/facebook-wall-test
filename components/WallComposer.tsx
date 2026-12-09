
"use client";

import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface WallComposerProps {
  onPostCreated: () => void;
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

export default function WallComposer({
  onPostCreated,
}: WallComposerProps) {
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelect = (file?: File) => {
    if (!file) return;

    setError("");

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

    if (!isImage && !isVideo) {
      setError("Please select a supported image or video file.");
      return;
    }

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      setError("Images must be 5 MB or smaller.");
      return;
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      setError("Videos must be 50 MB or smaller.");
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleShare = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    setLoading(true);
    setError("");

    try {
      let mediaUrl: string | null = null;
      let mediaType: string | null = null;

      if (selectedFile) {
        const isImage = ALLOWED_IMAGE_TYPES.includes(selectedFile.type);

        mediaType = isImage ? "image" : "video";

        const fileExtension =
          selectedFile.name.split(".").pop()?.toLowerCase() || "bin";

        const filePath = `posts/${crypto.randomUUID()}.${fileExtension}`;

        const { error: uploadError } = await supabase.storage
          .from("post-media")
          .upload(filePath, selectedFile, {
            contentType: selectedFile.type,
            upsert: false,
          });

        if (uploadError) {
          throw uploadError;
        }

        const { data: publicUrlData } = supabase.storage
          .from("post-media")
          .getPublicUrl(filePath);

        mediaUrl = publicUrlData.publicUrl;
      }

      const { error: insertError } = await supabase
        .from("posts")
        .insert({
          author_name: "Guest",
          message: trimmedMessage,
          media_url: mediaUrl,
          media_type: mediaType,
        });

      if (insertError) {
        throw insertError;
      }

      setMessage("");
      setSelectedFile(null);
      setPreviewUrl("");

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }

      if (videoInputRef.current) {
        videoInputRef.current.value = "";
      }

      onPostCreated();
    } catch (error) {
      console.error("Post upload error:", error);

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

      {/* Selected media preview */}
      {selectedFile && previewUrl && (
        <div className="relative mt-3 border border-gray-200 p-2">
          <button
            type="button"
            onClick={() => {
              setSelectedFile(null);
              setPreviewUrl("");
            }}
            disabled={loading}
            className="absolute right-3 top-3 z-10 bg-black/70 px-2 py-1 text-xs text-white hover:bg-black"
          >
            Remove
          </button>

          {selectedFile.type.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Selected upload preview"
              className="max-h-72 w-full object-contain"
            />
          ) : (
            <video
              src={previewUrl}
              controls
              className="max-h-72 w-full"
            />
          )}

          <p className="mt-2 truncate text-xs text-gray-500">
            {selectedFile.name}
          </p>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        disabled={loading}
        onChange={(event) =>
          handleFileSelect(event.target.files?.[0])
        }
      />

      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="hidden"
        disabled={loading}
        onChange={(event) =>
          handleFileSelect(event.target.files?.[0])
        }
      />

      {/* Upload buttons */}
      <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-200 pt-3">
        <button
          type="button"
          onClick={() => imageInputRef.current?.click()}
          disabled={loading}
          className="border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        >
          📷 Photo
        </button>

        <button
          type="button"
          onClick={() => videoInputRef.current?.click()}
          disabled={loading}
          className="border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        >
          🎥 Video
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-gray-500">
          {message.length}/280 characters
        </span>

        <button
          onClick={handleShare}
          disabled={!message.trim() || loading}
          className="bg-[#3b5998] px-5 py-2 text-sm font-bold text-white hover:bg-[#314d86] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Share"}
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
