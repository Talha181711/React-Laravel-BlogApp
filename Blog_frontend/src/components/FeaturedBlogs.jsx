import React from "react";
import { Sparkles } from "lucide-react";
import BlogCard from "./BlogCard2";

const FeaturedBlogs = ({
  blogs = [],
  preFiltered = false,
  title = "Featured Articles",
  subtitle = "Hand-picked stories from our editors",
  maxCount = 6,
  columns = 3,
}) => {
  // Derive featured list if not pre-filtered
  const featuredBlogs = preFiltered
    ? blogs.slice(0, maxCount)
    : (() => {
        const published = blogs.filter((b) => b.status === "published");
        const flagged = published.filter((b) => b.is_featured);
        const list =
          flagged.length > 0
            ? flagged
            : [...published].sort(
                (a, b) => (b.likes_count || 0) - (a.likes_count || 0),
              );
        return list.slice(0, maxCount);
      })();

  if (featuredBlogs.length === 0) return null;

  const gridClass =
    columns === 2
      ? "grid grid-cols-1 md:grid-cols-2 gap-6"
      : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6";

  return (
    <section>
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 bg-yellow-100 rounded-xl">
          <Sparkles size={20} className="text-yellow-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <p className="text-gray-400 text-sm mt-0.5">{subtitle}</p>
        </div>
      </div>

      {/* Cards */}
      <div className={gridClass}>
        {featuredBlogs.map((blog) => (
          <BlogCard key={blog.id} blog={blog} variant="featured" />
        ))}
      </div>
    </section>
  );
};

export default FeaturedBlogs;
