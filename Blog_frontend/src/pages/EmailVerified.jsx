import React from "react";
import { Link } from "react-router-dom";

const EmailVerified = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white shadow-xl rounded-2xl p-8 max-w-md text-center">
        <h1 className="text-2xl font-bold text-green-600 mb-4">
          Email Verified Successfully 🎉
        </h1>

        <p className="text-gray-600 mb-6">
          Your email has been verified. You can now login to your account.
        </p>

        <Link
          to="/login"
          className="bg-blue-600 text-white px-6 py-3 rounded-xl"
        >
          Go to Login
        </Link>
      </div>
    </div>
  );
};

export default EmailVerified;
