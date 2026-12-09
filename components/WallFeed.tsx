
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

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
                post.id === updatedPost.id ? updatedPost : post
              )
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

  if (loading) {
    return (
      <p className="mt-4 text-sm text-gray-500">
        Loading posts...
      </p>
    );
  }

  if (error) {
    return (
      <p className="mt-4 text-sm text-red-600">
        Failed to load posts: {error}
      </p>
    );
  }

  return (
    <section className="mt-4 space-y-3">
      <h2 className="border-b border-gray-300 pb-2 text-lg font-bold text-[#3b5998]">
        Recent Posts
      </h2>

      {posts.length === 0 ? (
        <div className="border border-gray-300 bg-white p-5 text-center text-sm text-gray-500">
          No posts yet. Be the first to share something!
        </div>
      ) : (
        posts.map((post) => (
          <article
            key={post.id}
            className="border border-gray-300 bg-white p-4"
          >
            <div className="flex gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#e9ebee] text-2xl">
                👤
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-[#3b5998]">
                  {post.author_name}
                </h3>

                {editingPostId === post.id ? (
                  <div className="mt-2">
                    <textarea
                      value={editedMessage}
                      onChange={(e) => setEditedMessage(e.target.value)}
                      maxLength={280}
                      rows={4}
                      className="w-full resize-y border border-gray-300 p-2 text-sm text-gray-800 outline-none focus:border-[#3b5998]"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {editedMessage.length}/280
                    </p>

                    {editError && (
                      <p className="mt-1 text-xs text-red-600">
                        {editError}
                      </p>
                    )}

                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => savePost(post.id)}
                        disabled={saving}
                        className="bg-[#3b5998] px-3 py-1 text-xs font-bold text-white hover:bg-[#30487b] disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save"}
                      </button>

                      <button
                        onClick={cancelEditing}
                        disabled={saving}
                        className="border border-gray-300 px-3 py-1 text-xs text-gray-600 hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {post.message && (
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-800">
                        {post.message}
                      </p>
                    )}

                    <button
                      onClick={() => startEditing(post)}
                      className="mt-2 text-xs font-semibold text-[#3b5998] hover:underline"
                    >
                      Edit
                    </button>
                  </>
                )}

                {/* Display uploaded photo */}
                {post.media_url && post.media_type === "image" && (
                  <div className="mt-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.media_url}
                      alt="Post attachment"
                      className="max-h-[500px] w-full border border-gray-200 object-contain"
                      loading="lazy"
                    />
                  </div>
                )}

                {/* Display uploaded video */}
                {post.media_url && post.media_type === "video" && (
                  <div className="mt-3">
                    <video
                      src={post.media_url}
                      controls
                      preload="metadata"
                      className="max-h-[500px] w-full border border-gray-200 bg-black"
                    >
                      Your browser does not support video playback.
                    </video>
                  </div>
                )}

                <p className="mt-3 text-xs text-gray-400">
                  {formatDate(post.created_at)}
                </p>
              </div>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
