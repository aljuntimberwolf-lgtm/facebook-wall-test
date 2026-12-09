
"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { PencilIcon, UserIcon } from "@/components/icons";

interface Post {
  id: number;
  author_name: string;
  message: string;
  created_at: string;
  media_url: string | null;
  media_type: "image" | "video" | null;
}

interface WallFeedProps {
  refreshKey: number;
}

export default function WallFeed({ refreshKey }: WallFeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [editedMessage, setEditedMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");

  useEffect(() => {
    let active = true;

    const supabase = getSupabase();

    const channel = supabase
      .channel("posts-feed")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "posts",
        },
        (payload) => {
          if (!active) return;

          if (payload.eventType === "INSERT") {
            const newPost = payload.new as Post;

            setPosts((currentPosts) =>
              [newPost, ...currentPosts.filter((post) => post.id !== newPost.id)]
                .sort(
                  (a, b) =>
                    new Date(b.created_at).getTime() -
                    new Date(a.created_at).getTime()
                )
                .slice(0, 50)
            );
          }

          if (payload.eventType === "UPDATE") {
            const updatedPost = payload.new as Post;

            setPosts((currentPosts) =>
              currentPosts.map((post) =>
                post.id === updatedPost.id
                  ? { ...post, ...updatedPost }
                  : post
              )
            );
          }

          if (payload.eventType === "DELETE") {
            const deletedId = Number(payload.old.id);

            setPosts((currentPosts) =>
              currentPosts.filter((post) => post.id !== deletedId)
            );
          }
        }
      )
      .subscribe();

    const fetchPosts = async () => {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setPosts((data ?? []) as Post[]);
      }

      setLoading(false);
    };

    fetchPosts();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [refreshKey]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-PH", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const startEditing = (post: Post) => {
    setEditingPostId(post.id);
    setEditedMessage(post.message);
    setEditError("");
  };

  const cancelEditing = () => {
    setEditingPostId(null);
    setEditedMessage("");
    setEditError("");
  };

  const savePost = async (postId: number) => {
    const message = editedMessage.trim();

    if (!message) {
      setEditError("Post message cannot be empty.");
      return;
    }

    if (message.length > 280) {
      setEditError("Message cannot exceed 280 characters.");
      return;
    }

    setSaving(true);
    setEditError("");

    const supabase = getSupabase();

    const { data, error: updateError } = await supabase
      .from("posts")
      .update({ message })
      .eq("id", postId)
      .select()
      .single();

    if (updateError) {
      setEditError(updateError.message);
    } else {
      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === postId ? (data as Post) : post
        )
      );

      cancelEditing();
    }

    setSaving(false);
  };

  const heading = (
    <h2 className="flex items-center justify-between border-b border-gray-200 pb-2 text-lg font-bold text-[#3b5998]">
      Recent Posts
      {posts.length > 0 && (
        <span className="rounded-full bg-[#3b5998]/10 px-2 py-0.5 text-xs font-semibold text-[#3b5998]">
          {posts.length}
        </span>
      )}
    </h2>
  );

  if (loading) {
    return (
      <section className="mt-4 space-y-3">
        {heading}
        {[0, 1].map((item) => (
          <div
            key={item}
            className="animate-pulse rounded-xl border border-gray-200 bg-white p-4"
          >
            <div className="flex gap-3">
              <div className="h-11 w-11 rounded-full bg-gray-200" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 w-24 rounded bg-gray-200" />
                <div className="h-3 w-full rounded bg-gray-100" />
                <div className="h-3 w-2/3 rounded bg-gray-100" />
              </div>
            </div>
          </div>
        ))}
      </section>
    );
  }

  if (error && posts.length === 0) {
    return (
      <section className="mt-4 space-y-3">
        {heading}
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          Failed to load posts: {error}
        </div>
      </section>
    );
  }

  return (
    <section className="mt-4 space-y-3">
      {heading}

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#3b5998]/10 text-[#3b5998]">
            <PencilIcon className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-gray-700">
            No posts yet
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Be the first to share something on the wall!
          </p>
        </div>
      ) : (
        posts.map((post) => (
          <article
            key={post.id}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
          >
            <div className="flex gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3b5998] to-[#6b8fd6] text-white shadow-sm">
                <UserIcon className="h-6 w-6" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">
                      {post.author_name}
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      {formatDate(post.created_at)}
                    </p>
                  </div>

                  {editingPostId !== post.id && (
                    <button
                      type="button"
                      onClick={() => startEditing(post)}
                      className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-gray-400 transition hover:bg-[#3b5998]/10 hover:text-[#3b5998]"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  )}
                </div>

                {editingPostId === post.id ? (
                  <div className="mt-2">
                    <textarea
                      value={editedMessage}
                      onChange={(event) =>
                        setEditedMessage(event.target.value)
                      }
                      maxLength={280}
                      rows={4}
                      className="w-full resize-y rounded-lg border border-gray-200 bg-gray-50 p-2 text-sm text-gray-800 outline-none transition focus:border-[#3b5998] focus:bg-white focus:ring-2 focus:ring-[#3b5998]/20"
                    />

                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span
                        className={`text-xs ${
                          editedMessage.length >= 260
                            ? "text-red-500"
                            : "text-gray-400"
                        }`}
                      >
                        {editedMessage.length}/280
                      </span>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={cancelEditing}
                          disabled={saving}
                          className="rounded-full border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          onClick={() => savePost(post.id)}
                          disabled={saving}
                          className="rounded-full bg-[#3b5998] px-4 py-1 text-xs font-bold text-white transition hover:bg-[#324c85] disabled:opacity-50"
                        >
                          {saving ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </div>

                    {editError && (
                      <p className="mt-1 text-xs text-red-600">{editError}</p>
                    )}
                  </div>
                ) : (
                  post.message && (
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-800">
                      {post.message}
                    </p>
                  )
                )}

                {post.media_url && post.media_type === "image" && (
                  <div className="mt-3 overflow-hidden rounded-lg border border-gray-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.media_url}
                      alt="Post attachment"
                      className="max-h-[500px] w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                )}

                {post.media_url && post.media_type === "video" && (
                  <div className="mt-3 overflow-hidden rounded-lg border border-gray-200 bg-black">
                    <video
                      src={post.media_url}
                      controls
                      preload="metadata"
                      className="max-h-[500px] w-full"
                    >
                      Your browser does not support video playback.
                    </video>
                  </div>
                )}
              </div>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
