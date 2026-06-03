import React, { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import FeaturedBlogs from "../components/FeaturedBlogs";
import { RefreshCw, Sparkles } from "lucide-react";

const FeaturedPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBlogs(page);
  }, [page]);

  const fetchBlogs = async (pageNumber = 1) => {
    setLoading(true);
    setError(null);

    try {
      const response = await API.get(`/blogs?page=${pageNumber}`);

      const all = Array.isArray(response.data.blogs) ? response.data.blogs : [];

      setBlogs(all);
      setPagination(response.data.pagination);
    } catch (err) {
      console.error(err);
      setError("Failed to load featured blogs.");
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (pagination?.current_page < pagination?.last_page) {
      setPage((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (pagination?.current_page > 1) {
      setPage((prev) => prev - 1);
    }
  };

  return (
    <>
      <Navbar />

      <main className="bg-gray-50 min-h-screen">
        {/* Hero */}
        <div className="bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50 border-b border-yellow-100 py-14 sm:py-20 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-full text-sm font-semibold mb-4">
              <Sparkles size={16} /> Editor's Picks
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 leading-tight mb-4">
              Featured Articles
            </h1>

            <p className="text-gray-500 text-base sm:text-lg max-w-xl mx-auto">
              Our editors' hand-picked collection of the best stories, guides,
              and insights on the platform.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {loading ? (
            <FeaturedSkeleton />
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-red-500 text-lg mb-4">{error}</p>

              <button
                onClick={() => fetchBlogs(page)}
                className="flex items-center gap-2 mx-auto px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              >
                <RefreshCw size={16} /> Try Again
              </button>
            </div>
          ) : (
            <>
              <FeaturedBlogs
                blogs={blogs}
                columns={3}
                title="All Featured Articles"
                subtitle="The best content curated for you"
              />

              {/* Pagination */}
              {pagination && (
                <div className="flex items-center justify-center gap-4 mt-12">
                  <button
                    onClick={handlePrev}
                    disabled={pagination.current_page === 1}
                    className="px-4 py-2 rounded-lg border bg-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                  >
                    Previous
                  </button>

                  <span className="text-gray-700 font-medium">
                    Page {pagination.current_page} of {pagination.last_page}
                  </span>

                  <button
                    onClick={handleNext}
                    disabled={pagination.current_page === pagination.last_page}
                    className="px-4 py-2 rounded-lg border bg-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

const FeaturedSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        className="bg-white rounded-2xl overflow-hidden animate-pulse border border-gray-100"
      >
        <div className="h-56 bg-gray-200" />

        <div className="p-5 space-y-3">
          <div className="h-3 bg-gray-200 rounded w-1/3" />
          <div className="h-5 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-100 rounded w-4/5" />
          <div className="h-4 bg-gray-100 rounded w-3/5" />
        </div>
      </div>
    ))}
  </div>
);

export default FeaturedPage;
