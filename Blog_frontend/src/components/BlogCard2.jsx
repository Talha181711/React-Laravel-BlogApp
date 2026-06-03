import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Clock,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Tag,
} from "lucide-react";
import API from "../services/api";

const BlogCard = ({ blog, variant = "default" }) => {
  const [liked, setLiked] = useState(blog.is_liked || false);
  const [likeCount, setLikeCount] = useState(blog.likes_count || 0);
  const [shareCount, setShareCount] = useState(blog.shares_count || 0);
  const [bookmarked, setBookmarked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const imageUrl = blog.featured_image
    ? `http://127.0.0.1:8000/storage/${blog.featured_image}`
    : null;

  const blogUrl = `${window.location.origin}/blogs/${blog.slug}`;
  const readTime = blog.content
    ? `${Math.max(1, Math.ceil(blog.content.split(" ").length / 200))} min read`
    : "1 min read";

  // ── Like toggle ──────────────────────────────────────────────
  const handleLike = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login to like blogs.");
      return;
    }
    try {
      const newLiked = !liked;
      setLiked(newLiked);
      setLikeCount((c) => (newLiked ? c + 1 : c - 1));
      const res = await API.post(
        `/blogs/${blog.id}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      // Sync with server's authoritative count
      setLiked(res.data.liked);
      setLikeCount(res.data.likes_count);
    } catch {
      // revert on error
      setLiked((l) => !l);
      setLikeCount((c) => (liked ? c + 1 : c - 1));
    }
  };

  // ── Share ────────────────────────────────────────────────────
  const recordShare = async (platform) => {
    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await API.post(
        `/blogs/${blog.id}/share`,
        { platform },
        { headers },
      );
      setShareCount(res.data.shares_count);
    } catch {
      // non-critical: share count update failure is silent
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: blog.title, url: blogUrl });
        await recordShare("native");
        return;
      } catch {}
    }
    setShareOpen((o) => !o);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(blogUrl).then(async () => {
      setCopied(true);
      await recordShare("copy_link");
      setTimeout(() => {
        setCopied(false);
        setShareOpen(false);
      }, 2000);
    });
  };

  const handleSocialShare = async (platform) => {
    await recordShare(platform);
    setShareOpen(false);
  };

  // ── Featured (large) variant ─────────────────────────────────
  if (variant === "featured") {
    return (
      <article className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100">
        {/* Image */}
        <div className="relative h-72 overflow-hidden bg-gradient-to-br from-slate-200 to-slate-300">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={blog.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
              <span className="text-6xl opacity-30">✍️</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <span className="absolute top-4 left-4 px-3 py-1.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full uppercase tracking-wider shadow">
            ⭐ Featured
          </span>
          <button
            onClick={() => setBookmarked((b) => !b)}
            className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur rounded-full shadow hover:bg-white transition-colors"
          >
            <Bookmark
              size={16}
              className={
                bookmarked ? "fill-blue-600 text-blue-600" : "text-gray-500"
              }
            />
          </button>
          {blog.category?.name && (
            <span className="absolute bottom-4 left-4 px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">
              {blog.category.name}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="flex items-center gap-3 text-gray-400 text-xs mb-3">
            <Clock size={13} />
            <span>{readTime}</span>
            <span>•</span>
            <span>
              {new Date(blog.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          <h2 className="text-xl font-bold text-gray-900 leading-snug mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
            {blog.title}
          </h2>

          <div>
            <p
              className={`text-gray-500 text-sm leading-relaxed ${expanded ? "" : "line-clamp-2"}`}
            >
              {blog.excerpt || blog.content?.slice(0, 200)}
            </p>
            {(blog.excerpt || blog.content) && (
              <button
                onClick={() => setExpanded((e) => !e)}
                className="flex items-center gap-1 text-blue-500 text-xs mt-1 hover:text-blue-700 transition-colors font-medium"
              >
                {expanded ? (
                  <>
                    <ChevronUp size={13} /> Show less
                  </>
                ) : (
                  <>
                    <ChevronDown size={13} /> See more
                  </>
                )}
              </button>
            )}
          </div>

          {blog.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {blog.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag.id}
                  className="flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-500 rounded-full text-xs"
                >
                  <Tag size={10} />
                  {tag.name}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                {blog.user?.name?.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-gray-700">
                {blog.user?.name}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <ActionButton
                icon={<Heart size={15} />}
                count={likeCount}
                active={liked}
                activeClass="text-rose-500"
                onClick={handleLike}
              />
              <Link to={`/blogs/${blog.slug}`}>
                <ActionButton
                  icon={<MessageCircle size={15} />}
                  count={blog.comments_count || 0}
                />
              </Link>
              <div className="relative">
                <ActionButton
                  icon={<Share2 size={15} />}
                  count={shareCount}
                  onClick={handleShare}
                />
                {shareOpen && (
                  <SharePopup
                    onCopy={handleCopyLink}
                    onSocialShare={handleSocialShare}
                    copied={copied}
                    url={blogUrl}
                    onClose={() => setShareOpen(false)}
                  />
                )}
              </div>
            </div>
          </div>

          <Link
            to={`/blogs/${blog.slug}`}
            className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition-colors group"
          >
            Read Article{" "}
            <ArrowRight
              size={15}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>
      </article>
    );
  }

  // ── Default (latest) variant ─────────────────────────────────
  return (
    <article className="group flex gap-4 bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-blue-100">
      <div className="relative flex-shrink-0 w-28 h-28 rounded-xl overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={blog.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl opacity-20">
            ✍️
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1.5">
          {blog.category?.name && (
            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full">
              {blog.category.name}
            </span>
          )}
          <span className="text-gray-400 text-xs flex items-center gap-1">
            <Clock size={11} /> {readTime}
          </span>
        </div>

        <h3 className="font-bold text-gray-900 text-sm leading-snug mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
          {blog.title}
        </h3>

        <div>
          <p
            className={`text-gray-400 text-xs leading-relaxed ${expanded ? "" : "line-clamp-1"}`}
          >
            {blog.excerpt || blog.content?.slice(0, 120)}
          </p>
          {(blog.excerpt || blog.content) && (
            <button
              onClick={() => setExpanded((e) => !e)}
              className="flex items-center gap-0.5 text-blue-400 text-xs mt-0.5 hover:text-blue-600 transition-colors"
            >
              {expanded ? (
                <>
                  <ChevronUp size={11} />
                  Less
                </>
              ) : (
                <>
                  <ChevronDown size={11} />
                  More
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-[9px] font-bold">
              {blog.user?.name?.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-gray-500">{blog.user?.name}</span>
            <span className="text-gray-300 text-xs">•</span>
            <span className="text-xs text-gray-400">
              {new Date(blog.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>

          <div className="flex items-center gap-0.5">
            <ActionButton
              icon={<Heart size={13} />}
              count={likeCount}
              active={liked}
              activeClass="text-rose-500"
              onClick={handleLike}
              compact
            />
            <Link to={`/blogs/${blog.slug}`}>
              <ActionButton
                icon={<MessageCircle size={13} />}
                count={blog.comments_count || 0}
                compact
              />
            </Link>
            <div className="relative">
              <ActionButton
                icon={<Share2 size={13} />}
                count={shareCount}
                onClick={handleShare}
                compact
              />
              {shareOpen && (
                <SharePopup
                  onCopy={handleCopyLink}
                  onSocialShare={handleSocialShare}
                  copied={copied}
                  url={blogUrl}
                  onClose={() => setShareOpen(false)}
                />
              )}
            </div>
            <Link
              to={`/blogs/${blog.slug}`}
              className="ml-1 px-2.5 py-1 bg-gray-900 text-white text-xs font-semibold rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-1"
            >
              Read <ArrowRight size={11} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

// ── Reusable action button ────────────────────────────────────
const ActionButton = ({
  icon,
  count,
  active,
  activeClass = "text-blue-500",
  onClick,
  compact,
}) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors text-xs font-medium ${
      active ? activeClass : ""
    }`}
  >
    <span className={active ? activeClass : ""}>{icon}</span>
    {count !== undefined && count > 0 && <span>{count}</span>}
  </button>
);

// ── Share popup ───────────────────────────────────────────────
const SharePopup = ({ onCopy, onSocialShare, copied, url, onClose }) => (
  <div className="absolute bottom-10 right-0 z-50 w-56 bg-white rounded-xl shadow-xl border border-gray-100 p-3">
    <p className="text-xs font-semibold text-gray-500 mb-2">
      Share this article
    </p>
    <div className="space-y-1.5">
      <a
        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-xs text-gray-700 transition-colors"
        onClick={() => onSocialShare("twitter")}
      >
        <span className="text-base">𝕏</span> Share on X (Twitter)
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-xs text-gray-700 transition-colors"
        onClick={() => onSocialShare("facebook")}
      >
        <span className="text-base">📘</span> Share on Facebook
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-xs text-gray-700 transition-colors"
        onClick={() => onSocialShare("linkedin")}
      >
        <span className="text-base">💼</span> Share on LinkedIn
      </a>
      <button
        onClick={onCopy}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-xs text-gray-700 w-full transition-colors"
      >
        <span className="text-base">{copied ? "✅" : "🔗"}</span>
        {copied ? "Link copied!" : "Copy link"}
      </button>
    </div>
  </div>
);

export default BlogCard;
