import React from "react";
import { motion } from "framer-motion";

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8"
      >
        <h2 className="text-3xl font-bold text-center text-gray-800">
          {title}
        </h2>

        <p className="text-center text-gray-500 mt-2 mb-8">{subtitle}</p>

        {children}
      </motion.div>
    </div>
  );
};

export default AuthLayout;
