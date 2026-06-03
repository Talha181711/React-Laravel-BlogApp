import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Share2,
  Clock,
  Send,
  X,
  Trash2,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// ─────────────────────────────────────────────────────────────────────────────
// BlogDetails page
// ─────────────────────────────────────────────────────────────────────────────
const BlogDetails = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  // Engagement state
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [shareCount, setShareCount] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Comments state
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentBody, setCommentBody] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [showComments, setShowComments] = useState(true);

  const shareRef = useRef(null);
  const commentInputRef = useRef(null);

  const token = localStorage.getItem("token");
  const currentUserId = (() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.id || null;
    } catch {
      return null;
    }
  })();

  const blogUrl = blog ? `${window.location.origin}/blogs/${blog.slug}` : "";
  const readTime = blog?.content
    ? `${Math.max(1, Math.ceil(blog.content.split(" ").length / 200))} min read`
    : "1 min read";

  // ── Fetch blog ─────────────────────────────────────────────
  useEffect(() => {
    fetchBlog();
  }, [slug]);

  const fetchBlog = async () => {
    try {
      const res = await API.get(`/blogs/${slug}`);
      const data = res.data.data;
      setBlog(data);
      setLiked(data.is_liked || false);
      setLikeCount(data.likes_count || 0);
      setShareCount(data.shares_count || 0);
      // Load comments
      fetchComments(data.id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ── Comments ───────────────────────────────────────────────
  const fetchComments = async (blogId) => {
    setCommentsLoading(true);
    try {
      const res = await API.get(`/blogs/${blogId}/comments`);
      setComments(res.data.data || []);
      console.log(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!token) {
      setCommentError("Please login to comment.");
      return;
    }

    if (!commentBody.trim()) {
      setCommentError("Comment cannot be empty.");
      return;
    }

    setCommentSubmitting(true);
    setCommentError("");

    try {
      const res = await API.post(
        `/blogs/${blog.id}/comments`,
        {
          comment: commentBody.trim(), // ✅ FIXED HERE
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setComments((prev) => [res.data.data, ...prev]);
      setCommentBody("");
    } catch (err) {
      setCommentError(err.response?.data?.message || "Failed to post comment.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await API.delete(`/comments/${commentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      alert("Could not delete comment.");
    }
  };

  // ── Like ───────────────────────────────────────────────────
  const handleLike = async () => {
    if (!token) {
      alert("Please login to like this article.");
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
      setLiked(res.data.liked);
      setLikeCount(res.data.likes_count);
    } catch {
      setLiked((l) => !l);
      setLikeCount((c) => (liked ? c + 1 : c - 1));
    }
  };

  // ── Share ──────────────────────────────────────────────────
  const recordShare = async (platform) => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await API.post(
        `/blogs/${blog.id}/share`,
        { platform },
        { headers },
      );
      setShareCount(res.data.shares_count);
    } catch {}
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

  const handleSocialShare = (platform) => {
    recordShare(platform);
    setShareOpen(false);
  };

  // ── Close share popup on outside click ────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (shareRef.current && !shareRef.current.contains(e.target)) {
        setShareOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Render ─────────────────────────────────────────────────
  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex items-center gap-3 text-gray-500">
            <Loader2 className="animate-spin" size={20} />
            <span className="text-lg">Loading article...</span>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!blog) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-xl text-red-500">Blog not found.</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="bg-gray-50 min-h-screen">
        {/* ── Hero Image ─────────────────────────────────────── */}
        {blog.featured_image && (
          <div className="flex justify-center my-8 px-4">
            <div className="w-full max-w-4xl h-[350px] md:h-[450px] overflow-hidden rounded-2xl shadow-lg relative">
              <img
                src={`http://127.0.0.1:8000/storage/${blog.featured_image}`}
                alt={blog.title}
                className="w-full h-full object-contain bg-gray-100"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            </div>
          </div>
        )}

        {/* ── Main content ────────────────────────────────────── */}
        <div className="max-w-3xl mx-auto px-6 py-12">
          {/* Category + Status */}
          <div className="flex flex-wrap items-center gap-3 mb-5">
            {blog.category?.name && (
              <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                {blog.category.name}
              </span>
            )}
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${
                blog.status === "published"
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {blog.status}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl font-bold text-gray-900 leading-tight">
            {blog.title}
          </h1>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-4 mt-5 text-gray-500 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                {blog.user?.name?.charAt(0).toUpperCase()}
              </div>
              <span>
                By <strong className="text-gray-700">{blog.user?.name}</strong>
              </span>
            </div>
            <span>•</span>
            <span>
              {new Date(blog.created_at).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock size={14} /> {readTime}
            </span>
          </div>

          {/* ── Engagement bar ───────────────────────────────── */}
          <div className="mt-6 flex items-center gap-2 py-4 border-y border-gray-200">
            {/* Like */}
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                liked
                  ? "bg-rose-50 text-rose-500 border border-rose-200"
                  : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              <Heart size={16} className={liked ? "fill-rose-500" : ""} />
              <span>{likeCount}</span>
              <span className="hidden sm:inline">
                {liked ? "Liked" : "Like"}
              </span>
            </button>

            {/* Comment (scroll to comments) */}
            <button
              onClick={() => {
                setShowComments(true);
                setTimeout(
                  () =>
                    commentInputRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    }),
                  100,
                );
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 transition-all"
            >
              <MessageCircle size={16} />
              <span>{comments.length}</span>
              <span className="hidden sm:inline">Comments</span>
            </button>

            {/* Share */}
            <div className="relative" ref={shareRef}>
              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 transition-all"
              >
                <Share2 size={16} />
                <span>{shareCount}</span>
                <span className="hidden sm:inline">Share</span>
              </button>

              {shareOpen && (
                <div className="absolute top-12 left-0 z-50 w-56 bg-white rounded-xl shadow-xl border border-gray-100 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-semibold text-gray-500">
                      Share this article
                    </p>
                    <button onClick={() => setShareOpen(false)}>
                      <X
                        size={14}
                        className="text-gray-400 hover:text-gray-600"
                      />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <a
                      href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(blogUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-xs text-gray-700 transition-colors"
                      onClick={() => handleSocialShare("twitter")}
                    >
                      <span className="text-base">𝕏</span> Share on X (Twitter)
                    </a>
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(blogUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-xs text-gray-700 transition-colors"
                      onClick={() => handleSocialShare("facebook")}
                    >
                      <span className="text-base">📘</span> Share on Facebook
                    </a>
                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(blogUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-xs text-gray-700 transition-colors"
                      onClick={() => handleSocialShare("linkedin")}
                    >
                      <span className="text-base">💼</span> Share on LinkedIn
                    </a>
                    <button
                      onClick={handleCopyLink}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-xs text-gray-700 w-full transition-colors"
                    >
                      <span className="text-base">{copied ? "✅" : "🔗"}</span>
                      {copied ? "Link copied!" : "Copy link"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Excerpt */}
          {blog.excerpt && (
            <div className="mt-8 text-xl text-gray-600 leading-relaxed border-l-4 border-blue-500 pl-6 italic">
              {blog.excerpt}
            </div>
          )}

          {/* Content */}
          <div className="mt-10 prose prose-lg max-w-none">
            <p className="whitespace-pre-line text-gray-800 leading-8">
              {blog.content}
            </p>
          </div>

          {/* Tags */}
          {blog.tags?.length > 0 && (
            <div className="mt-10">
              <h3 className="text-lg font-semibold mb-3 text-gray-700">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {blog.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="px-3 py-1.5 bg-gray-200 text-gray-600 rounded-full text-sm hover:bg-blue-100 hover:text-blue-700 transition-colors cursor-default"
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ── Bottom engagement repeat ─────────────────────── */}
          <div className="mt-10 flex items-center gap-2 py-5 border-y border-gray-200">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                liked
                  ? "bg-rose-50 text-rose-500 border border-rose-200"
                  : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              <Heart size={16} className={liked ? "fill-rose-500" : ""} />
              <span>
                {likeCount} {liked ? "Liked" : "Like"}
              </span>
            </button>
            <span className="text-gray-400 text-sm ml-2">
              {comments.length} comment{comments.length !== 1 ? "s" : ""} ·{" "}
              {shareCount} share{shareCount !== 1 ? "s" : ""}
            </span>
          </div>

          {/* ── Comments section ─────────────────────────────── */}
          <div className="mt-10">
            {/* Header */}
            <button
              onClick={() => setShowComments((s) => !s)}
              className="flex items-center gap-2 w-full text-left group"
            >
              <h2 className="text-2xl font-bold text-gray-900">
                Comments
                <span className="ml-2 text-lg font-normal text-gray-400">
                  ({comments.length})
                </span>
              </h2>
              <span className="ml-auto text-gray-400 group-hover:text-gray-600 transition-colors">
                {showComments ? (
                  <ChevronUp size={20} />
                ) : (
                  <ChevronDown size={20} />
                )}
              </span>
            </button>

            {showComments && (
              <div className="mt-6 space-y-6">
                {/* ── Add comment form ────────────────────────── */}
                <div
                  ref={commentInputRef}
                  className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm"
                >
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    {token ? "Leave a comment" : "Login to comment"}
                  </p>
                  <form onSubmit={handleAddComment}>
                    <textarea
                      value={commentBody}
                      onChange={(e) => setCommentBody(e.target.value)}
                      placeholder={
                        token
                          ? "Share your thoughts..."
                          : "You need to be logged in to comment."
                      }
                      disabled={!token || commentSubmitting}
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none disabled:bg-gray-50 disabled:cursor-not-allowed transition"
                    />
                    {commentError && (
                      <p className="text-rose-500 text-xs mt-1">
                        {commentError}
                      </p>
                    )}
                    <div className="flex justify-end mt-3">
                      <button
                        type="submit"
                        disabled={
                          !token || commentSubmitting || !commentBody.trim()
                        }
                        className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {commentSubmitting ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Send size={15} />
                        )}
                        {commentSubmitting ? "Posting..." : "Post Comment"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* ── Comment list ─────────────────────────────── */}
                {commentsLoading ? (
                  <div className="flex items-center gap-2 text-gray-400 text-sm py-4">
                    <Loader2 size={16} className="animate-spin" />
                    Loading comments...
                  </div>
                ) : comments.length === 0 ? (
                  <div className="text-center py-10 text-gray-400">
                    <MessageCircle
                      size={36}
                      className="mx-auto mb-3 opacity-30"
                    />
                    <p className="text-sm">
                      No comments yet. Be the first to share your thoughts!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {comments.map((comment) => (
                      <CommentCard
                        key={comment.id}
                        comment={comment}
                        currentUserId={currentUserId}
                        onDelete={handleDeleteComment}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// CommentCard
// ─────────────────────────────────────────────────────────────────────────────
const CommentCard = ({ comment, currentUserId, onDelete }) => {
  const isOwner = currentUserId && comment.user?.id === currentUserId;
  const initials = comment.user?.name?.charAt(0).toUpperCase() || "?";

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex gap-3 group">
      {/* Avatar */}
      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
        {initials}
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-800">
              {comment.user?.name || "Anonymous"}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(comment.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          {isOwner && (
            <button
              onClick={() => onDelete(comment.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-rose-50 text-gray-400 hover:text-rose-500"
              title="Delete comment"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        <p className="mt-1 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
          {comment.comment}
        </p>
      </div>
    </div>
  );
};

export default BlogDetails;
