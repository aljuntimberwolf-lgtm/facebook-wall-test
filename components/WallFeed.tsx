
const samplePosts = [
  {
    id: 1,
    author: "Alex Morgan",
    message: "Welcome to my Facebook wall! It's great to be here.",
    time: "Just now",
  },
  {
    id: 2,
    author: "Jamie Smith",
    message: "Having a wonderful day! Hope everyone is doing great.",
    time: "Yesterday",
  },
];

export default function WallFeed() {
  return (
    <section className="mt-4 space-y-3">
      <h2 className="border-b border-gray-300 pb-2 text-lg font-bold text-[#3b5998]">
        Recent Posts
      </h2>

      {samplePosts.map((post) => (
        <article
          key={post.id}
          className="border border-gray-300 bg-white p-4"
        >
          <div className="flex gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#e9ebee] text-2xl">
              👤
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#3b5998]">
                {post.author}
              </h3>

              <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">
                {post.message}
              </p>

              <p className="mt-3 text-xs text-gray-400">
                {post.time}
              </p>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
