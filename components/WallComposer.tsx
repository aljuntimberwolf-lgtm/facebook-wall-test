
"use client";

import { useState, useRef, useEffect } from "react";
import { getSupabase } from "@/lib/supabase";
import { CameraIcon, PencilIcon, VideoIcon, XIcon } from "@/components/icons";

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

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    if (imageInputRef.current) imageInputRef.current.value = "";
    if (videoInputRef.current) videoInputRef.current.value = "";
  };

  const handleShare = async () => {
    const trimmedMessage = message.trim();

    if ((!trimmedMessage && !selectedFile) || loading) return;

    setLoading(true);
    setError("");

    try {
      const supabase = getSupabase();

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

  const canShare = (message.trim().length > 0 || selectedFile !== null) && !loading;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 border-b border-gray-100 pb-3 text-base font-bold text-gray-800">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3b5998]/10 text-[#3b5998]">
          <PencilIcon className="h-4 w-4" />
        </span>
        Write something...
      </h2>

      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        maxLength={280}
        placeholder="What's on your mind?"
        disabled={loading}
        className="min-h-28 w-full resize-y rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800 outline-none transition focus:border-[#3b5998] focus:bg-white focus:ring-2 focus:ring-[#3b5998]/20 disabled:bg-gray-100"
      />

      {selectedFile && previewUrl && (
        <div className="relative mt-3 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 p-2">
          <button
            type="button"
            onClick={removeSelectedFile}
            disabled={loading}
            aria-label="Remove attachment"
            className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80 disabled:opacity-60"
          >
            <XIcon className="h-4 w-4" />
          </button>

          {selectedFile.type.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Selected upload preview"
              className="mx-auto max-h-72 w-full rounded object-contain"
            />
          ) : (
            <video
              src={previewUrl}
              controls
              className="mx-auto max-h-72 w-full rounded"
            />
          )}

          <p className="mt-2 truncate px-1 text-xs text-gray-500">
            {selectedFile.name}
          </p>
        </div>
      )}

      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        disabled={loading}
        onChange={(event) => handleFileSelect(event.target.files?.[0])}
      />

      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="hidden"
        disabled={loading}
        onChange={(event) => handleFileSelect(event.target.files?.[0])}
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-[#3b5998]/30 hover:bg-[#3b5998]/5 hover:text-[#3b5998] disabled:opacity-50"
          >
            <CameraIcon className="h-4 w-4" />
            Photo
          </button>

          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-[#3b5998]/30 hover:bg-[#3b5998]/5 hover:text-[#3b5998] disabled:opacity-50"
          >
            <VideoIcon className="h-4 w-4" />
            Video
          </button>

          <span
            className={`ml-1 text-xs ${
              message.length >= 260 ? "text-red-500" : "text-gray-400"
            }`}
          >
            {message.length}/280
          </span>
        </div>

        <button
          type="button"
          onClick={handleShare}
          disabled={!canShare}
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3b5998] to-[#4a6fb5] px-6 py-2 text-sm font-bold text-white shadow-sm transition hover:from-[#324c85] hover:to-[#3f63a3] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Sharing...
            </>
          ) : (
            "Share"
          )}
        </button>
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}
