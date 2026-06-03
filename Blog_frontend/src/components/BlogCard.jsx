import React from "react";
import { motion } from "framer-motion";

const BlogCard = ({ title, image, desc }) => {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden"
    >
      <img src={image} alt={title} className="h-56 w-full object-cover" />

      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800">{title}</h3>
        <p className="text-gray-600 mt-3">{desc}</p>

        <button className="mt-5 text-blue-600 font-semibold hover:underline">
          Read More →
        </button>
      </div>
    </motion.div>
  );
};

export default BlogCard;
