import React from "react";
import BlogCard from "./BlogCard";

const blogs = [
  {
    title: "Mastering React in 2026",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
    desc: "Learn modern React development with best practices.",
  },
  {
    title: "Laravel API Best Practices",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c",
    desc: "Build scalable backend APIs using Laravel.",
  },
  {
    title: "Tailwind CSS Tricks",
    image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6",
    desc: "Create beautiful responsive UIs faster than ever.",
  },
];

const LatestBlogs = () => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-14">Latest Blogs</h2>

        <div className="grid md:grid-cols-3 gap-8">
          {blogs.map((blog, index) => (
            <BlogCard key={index} {...blog} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default LatestBlogs;
