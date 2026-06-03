import React, { useEffect, useState, useMemo } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BlogCard from "../components/BlogCard2";
import {
  Search,
  SlidersHorizontal,
  RefreshCw,
  X,
  ChevronDown,
  BookOpen,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────
// BlogsPage
// ─────────────────────────────────────────────────────────────
const BlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filter state
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");
  const [selectedAuthor, setSelectedAuthor] = useState("all");
  const [sortBy, setSortBy] = useState("newest"); // newest | oldest | most_liked | most_commented

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get("/blogs");
      const all = Array.isArray(response.data.blogs)
        ? response.data.blogs
        : Array.isArray(response.data.data?.data)
          ? response.data.data.data
          : [];
      setBlogs(all);
    } catch (err) {
      console.error(err);
      setError("Failed to load blogs.");
    } finally {
      setLoading(false);
    }
  };

  // Derive filter options from blog data
  const published = useMemo(
    () => blogs.filter((b) => b.status === "published"),
    [blogs],
  );

  const categories = useMemo(() => {
    const map = new Map();
    published.forEach((b) => {
      if (b.category) map.set(b.category.id, b.category);
    });
    return Array.from(map.values());
  }, [published]);

  const tags = useMemo(() => {
    const map = new Map();
    published.forEach((b) => b.tags?.forEach((t) => map.set(t.id, t)));
    return Array.from(map.values());
  }, [published]);

  const authors = useMemo(() => {
    const map = new Map();
    published.forEach((b) => {
      if (b.user) map.set(b.user.id, b.user);
    });
    return Array.from(map.values());
  }, [published]);

  // Apply filters + sort
  const filteredBlogs = useMemo(() => {
    let list = [...published];

    // Search (title + excerpt + content)
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (b) =>
          b.title?.toLowerCase().includes(q) ||
          b.excerpt?.toLowerCase().includes(q) ||
          b.content?.toLowerCase().includes(q),
      );
    }

    // Category
    if (selectedCategory !== "all") {
      list = list.filter(
        (b) => String(b.category?.id) === String(selectedCategory),
      );
    }

    // Tag
    if (selectedTag !== "all") {
      list = list.filter((b) =>
        b.tags?.some((t) => String(t.id) === String(selectedTag)),
      );
    }

    // Author
    if (selectedAuthor !== "all") {
      list = list.filter((b) => String(b.user?.id) === String(selectedAuthor));
    }

    // Sort
    switch (sortBy) {
      case "oldest":
        list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        break;
      case "most_liked":
        list.sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
        break;
      case "most_commented":
        list.sort((a, b) => (b.comments_count || 0) - (a.comments_count || 0));
        break;
      default: // newest
        list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    return list;
  }, [
    published,
    search,
    selectedCategory,
    selectedTag,
    selectedAuthor,
    sortBy,
  ]);

  const activeFilterCount = [
    selectedCategory !== "all",
    selectedTag !== "all",
    selectedAuthor !== "all",
    sortBy !== "newest",
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedTag("all");
    setSelectedAuthor("all");
    setSortBy("newest");
  };

  return (
    <>
      <Navbar />

      <main className="bg-gray-50 min-h-screen">
        {/* ── Hero ──────────────────────────────────────────── */}
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white py-14 sm:py-20 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 rounded-full text-sm font-medium mb-4">
              <BookOpen size={15} /> All Articles
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">
              Explore Our Blog
            </h1>
            <p className="text-gray-300 text-base sm:text-lg max-w-xl mx-auto">
              Browse, search, and filter through all articles published by our
              community.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {/* ── Search + Filter bar ──────────────────────────── */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 mb-8">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles by title, content..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Filter toggle (mobile) */}
              <button
                onClick={() => setFiltersOpen((o) => !o)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all sm:hidden ${
                  filtersOpen || activeFilterCount > 0
                    ? "bg-blue-50 border-blue-200 text-blue-600"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <SlidersHorizontal size={15} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-1 w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Desktop sort */}
              <div className="hidden sm:block">
                <SelectFilter
                  value={sortBy}
                  onChange={setSortBy}
                  options={SORT_OPTIONS}
                  label="Sort"
                />
              </div>
            </div>

            {/* Desktop filter row */}
            <div className="hidden sm:flex flex-wrap gap-3 mt-3 pt-3 border-t border-gray-100">
              <SelectFilter
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={[{ id: "all", name: "All Categories" }, ...categories]}
                label="Category"
              />
              <SelectFilter
                value={selectedTag}
                onChange={setSelectedTag}
                options={[{ id: "all", name: "All Tags" }, ...tags]}
                label="Tag"
              />
              <SelectFilter
                value={selectedAuthor}
                onChange={setSelectedAuthor}
                options={[
                  { id: "all", name: "All Authors" },
                  ...authors.map((a) => ({ id: a.id, name: a.name })),
                ]}
                label="Author"
              />
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-red-500 hover:bg-red-50 border border-red-200 transition-all font-medium"
                >
                  <X size={13} /> Clear all
                </button>
              )}
            </div>

            {/* Mobile filter panel */}
            {filtersOpen && (
              <div className="sm:hidden mt-3 pt-3 border-t border-gray-100 space-y-3">
                <SelectFilter
                  value={sortBy}
                  onChange={setSortBy}
                  options={SORT_OPTIONS}
                  label="Sort by"
                  fullWidth
                />
                <SelectFilter
                  value={selectedCategory}
                  onChange={setSelectedCategory}
                  options={[
                    { id: "all", name: "All Categories" },
                    ...categories,
                  ]}
                  label="Category"
                  fullWidth
                />
                <SelectFilter
                  value={selectedTag}
                  onChange={setSelectedTag}
                  options={[{ id: "all", name: "All Tags" }, ...tags]}
                  label="Tag"
                  fullWidth
                />
                <SelectFilter
                  value={selectedAuthor}
                  onChange={setSelectedAuthor}
                  options={[
                    { id: "all", name: "All Authors" },
                    ...authors.map((a) => ({ id: a.id, name: a.name })),
                  ]}
                  label="Author"
                  fullWidth
                />
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-red-500 hover:bg-red-50 border border-red-200 transition-all font-medium w-full justify-center"
                  >
                    <X size={13} /> Clear all filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ── Results count ─────────────────────────────────── */}
          {!loading && !error && (
            <p className="text-sm text-gray-500 mb-5">
              {filteredBlogs.length === 0
                ? "No articles found"
                : `Showing ${filteredBlogs.length} article${filteredBlogs.length !== 1 ? "s" : ""}`}
              {(search || activeFilterCount > 0) && (
                <button
                  onClick={clearAllFilters}
                  className="ml-2 text-blue-500 hover:underline"
                >
                  clear filters
                </button>
              )}
            </p>
          )}

          {/* ── Content ──────────────────────────────────────── */}
          {loading ? (
            <BlogsSkeleton />
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-red-500 text-lg mb-4">{error}</p>
              <button
                onClick={fetchBlogs}
                className="flex items-center gap-2 mx-auto px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              >
                <RefreshCw size={16} /> Try Again
              </button>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="text-center py-24">
              <span className="text-5xl">🔍</span>
              <h3 className="mt-4 text-xl font-semibold text-gray-700">
                No articles found
              </h3>
              <p className="text-gray-400 mt-2 text-sm">
                Try adjusting your search or filters.
              </p>
              <button
                onClick={clearAllFilters}
                className="mt-5 px-5 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredBlogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} variant="default" />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

// ── Sort options ──────────────────────────────────────────────
const SORT_OPTIONS = [
  { id: "newest", name: "Newest first" },
  { id: "oldest", name: "Oldest first" },
  { id: "most_liked", name: "Most liked" },
  { id: "most_commented", name: "Most commented" },
];

// ── Select filter component ───────────────────────────────────
const SelectFilter = ({ value, onChange, options, label, fullWidth }) => (
  <div className={`relative ${fullWidth ? "w-full" : ""}`}>
    {fullWidth && (
      <p className="text-xs font-medium text-gray-500 mb-1 ml-1">{label}</p>
    )}
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none bg-gray-50 border border-gray-200 text-sm text-gray-700 rounded-xl pl-3.5 pr-8 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent cursor-pointer transition hover:bg-gray-100 ${
          fullWidth ? "w-full" : ""
        } ${value !== "all" && value !== "newest" ? "border-blue-300 bg-blue-50 text-blue-700" : ""}`}
      >
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>
      <ChevronDown
        size={13}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />
    </div>
  </div>
);

// ── Skeleton ──────────────────────────────────────────────────
const BlogsSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        className="bg-white rounded-2xl p-4 flex gap-4 animate-pulse border border-gray-100"
      >
        <div className="w-28 h-28 rounded-xl bg-gray-200 flex-shrink-0" />
        <div className="flex-1 space-y-2 py-1">
          <div className="h-3 bg-gray-200 rounded w-1/3" />
          <div className="h-5 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-100 rounded w-4/5" />
          <div className="h-4 bg-gray-100 rounded w-3/5" />
        </div>
      </div>
    ))}
  </div>
);

export default BlogsPage;
