import React, { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BlogCard from "../components/BlogCard2";
import FeaturedBlogs from "../components/FeaturedBlogs";
import { Clock, RefreshCw, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const HomePage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await API.get(`/blogs`);

      const blogData = response.data.blogs || response.data.data?.data || [];

      setBlogs(blogData);
    } catch (err) {
      console.error(err);
      setError("Failed to load blogs.");
    } finally {
      setLoading(false);
    }
  };

  const safeBlogs = Array.isArray(blogs) ? blogs : [];

  const published = safeBlogs.filter((b) => b.status === "published");

  // FEATURED (top 3 or featured flag)
  const featuredBlogs =
    published.filter((b) => b.is_featured).length > 0
      ? published.filter((b) => b.is_featured).slice(0, 4)
      : [...published]
          .sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0))
          .slice(0, 4);

  const featuredIds = new Set(featuredBlogs.map((b) => b.id));

  const latestBlogs = [...published]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <SkeletonSection count={4} />
            <SkeletonSection count={4} />
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={fetchBlogs}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
            >
              <RefreshCw size={16} /> Retry
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="bg-gray-50 min-h-screen">
        {/* HERO */}
        <div className="bg-gradient-to-br from-gray-900 via-slate-800 to-blue-950 text-white py-16 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-4xl font-bold mb-3">Stories Worth Reading</h1>
            <p className="text-gray-300 mb-6">
              Discover insights, guides, and ideas from our writers
            </p>

            <Link
              to="/blogs"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition"
            >
              Browse All Articles <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-12 space-y-16">
          {/* FEATURED SECTION */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Featured Articles
              </h2>

              <Link
                to="/featured"
                className="text-blue-600 font-medium hover:text-blue-800 transition"
              >
                View Featured →
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {featuredBlogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          </section>

          {/* LATEST SECTION */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <Clock className="text-blue-500" />
                <h2 className="text-2xl font-bold text-gray-900">
                  Latest Articles
                </h2>
              </div>

              <Link
                to="/blogs"
                className="text-blue-600 font-medium hover:text-blue-800 transition"
              >
                View More →
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {latestBlogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default HomePage;

/* Skeleton */
const SkeletonSection = ({ count }) => (
  <div className="mb-12 grid gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="h-24 bg-gray-200 animate-pulse rounded-xl" />
    ))}
  </div>
);
