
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

  useEffect(() => {
    let active = true;

    const channel = supabase
      .channel("posts-feed")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "posts",
        },
        (payload) => {
          const newPost = payload.new as Post;

          if (!active) return;

          setPosts((currentPosts) => {
            const updatedPosts = [
              newPost,
              ...currentPosts.filter((post) => post.id !== newPost.id),
            ];

            return updatedPosts
              .sort(
                (a, b) =>
                  new Date(b.created_at).getTime() -
                  new Date(a.created_at).getTime()
              )
              .slice(0, 50);
          });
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

                {post.message && (
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-800">
                    {post.message}
                  </p>
                )}

                {/* Display uploaded photo */}
                {post.media_url && post.media_type === "image" && (
                  <div className="mt-3">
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
