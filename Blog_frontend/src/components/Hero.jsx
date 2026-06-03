import React from "react";
import { motion } from "framer-motion";

const Hero = () => {
  return (
    <section className="bg-linear-to-r from-blue-50 to-indigo-100 py-24">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 items-center gap-10">
        <motion.div
          initial={{ x: -80, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl font-bold leading-tight text-gray-800">
            Share Your Ideas With The World
          </h1>
          <p className="mt-6 text-lg text-gray-600">
            Discover amazing stories, create your own blogs, and inspire others
            through your words.
          </p>

          <div className="mt-8 flex gap-4">
            <button className="px-7 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg">
              Start Writing
            </button>
            <button className="px-7 py-3 border border-gray-400 rounded-xl hover:bg-white">
              Explore Blogs
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ x: 80, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <img
            src="https://images.unsplash.com/photo-1499750310107-5fef28a66643"
            alt="Blog Hero"
            className="rounded-3xl shadow-2xl"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
