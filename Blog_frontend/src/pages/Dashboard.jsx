import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import {
  FaUserCircle,
  FaPenFancy,
  FaEdit,
  FaEnvelope,
  FaSignOutAlt,
} from "react-icons/fa";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [userBlogs, setUserBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEmailBanner, setShowEmailBanner] = useState(true);
  const isVerified = user?.email_verified;
  useEffect(() => {
    if (user?.email_verified) {
      setShowEmailBanner(true);

      const timer = setTimeout(() => {
        setShowEmailBanner(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [user?.email_verified]);
  //fetching blogs
  useEffect(() => {
    fetchUserBlogs();
  }, []);
  const fetchUserBlogs = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await API.get("/my-blogs", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(response.data);

      setUserBlogs(
        Array.isArray(response.data.blogs) ? response.data.blogs : [],
      );
    } catch (error) {
      console.log(error);
      setUserBlogs([]);
    } finally {
      setLoading(false);
    }
  };
  const handleDeleteBlog = async () => {
    try {
      setDeleteLoading(true);

      const token = localStorage.getItem("token");

      const response = await API.delete(`/blogs/${deleteId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        setUserBlogs((prev) => prev.filter((blog) => blog.slug !== deleteId));

        setShowDeleteModal(false);
        setDeleteId(null);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setDeleteLoading(false);
    }
  };
  const handleSendVerification = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await API.post(
        "/email/send-verification",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send email");
    }
  };

  return (
    <>
      {/* Header */}
      <Navbar />

      <div className="min-h-screen bg-gray-100">
        {showEmailBanner && (
          <div
            className={`px-6 py-4 border-b relative ${
              user?.email_verified
                ? "bg-green-100 border-green-300 text-green-800"
                : "bg-yellow-100 border-yellow-300 text-yellow-800"
            }`}
          >
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
              <div className="flex items-center gap-3">
                <FaEnvelope />

                {user?.email_verified ? (
                  <p className="font-medium">
                    🎉 Your email has been successfully verified!
                  </p>
                ) : (
                  <p className="font-medium">
                    Please verify your email to enjoy the full app experience.
                  </p>
                )}
              </div>

              {/* Button only if NOT verified */}
              {!user?.email_verified && (
                <button
                  onClick={handleSendVerification}
                  className="px-5 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
                >
                  Verify Email
                </button>
              )}
            </div>

            {/* CLOSE ICON */}
            <button
              onClick={() => setShowEmailBanner(false)}
              className="absolute top-2 right-3 text-lg font-bold text-gray-600 hover:text-black"
            >
              ✕
            </button>
          </div>
        )}

        {/* Main Dashboard Content */}
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Left Profile Section */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 text-center sticky top-28">
                <FaUserCircle className="text-7xl text-blue-600 mx-auto mb-4" />

                <h2 className="text-2xl font-bold">{user?.name}</h2>
                <p className="text-gray-500 mt-2">{user?.email}</p>

                <div className="mt-6 space-y-3">
                  <Link to="/edit-profile">
                    <button className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-blue-600 text-blue-600 rounded-xl hover:bg-blue-50">
                      <FaEdit />
                      Edit Profile
                    </button>
                  </Link>

                  <button
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600"
                  >
                    <FaSignOutAlt />
                    Logout
                  </button>
                </div>
              </div>
            </div>
            {/* Right Blog Section */}
            <div className="lg:col-span-3">
              {/* Welcome Card */}
              <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                <h1 className="text-3xl font-bold text-gray-800">
                  Welcome back, {user?.name} 👋
                </h1>

                <p className="text-gray-600 mt-3">
                  Manage your profile, write blogs, and share your thoughts with
                  the world.
                </p>

                <Link to="/CreateBlog">
                  <button className="mt-6 flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition">
                    <FaPenFancy />
                    Create New Blog
                  </button>
                </Link>
              </div>

              {/* My Blogs Section */}
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold mb-6">My Blogs</h2>

                {loading ? (
                  <div className="text-center py-10">
                    <p className="text-gray-500 text-lg">Loading blogs...</p>
                  </div>
                ) : userBlogs && userBlogs.length > 0 ? (
                  <div className="space-y-6">
                    {userBlogs.map((blog) => (
                      <div
                        key={blog.id}
                        className="overflow-hidden shadow-lg transition bg-white mb-5"
                      >
                        {/* Clickable Blog Content */}
                        <div
                          onClick={() => navigate(`/blogs/${blog.slug}`)}
                          className="cursor-pointer flex"
                        >
                          {/* Featured Image */}
                          {blog.featured_image && (
                            <img
                              src={`http://127.0.0.1:8000/storage/${blog.featured_image}`}
                              alt={blog.title}
                              className="w-[40%] h-48 object-cover rounded-xl"
                            />
                          )}

                          <div className="p-6">
                            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                              <div>
                                <div className="flex items-center gap-3 mb-2">
                                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                                    {blog.category?.name}
                                  </span>

                                  <span
                                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                      blog.status === "published"
                                        ? "bg-green-100 text-green-700"
                                        : "bg-yellow-100 text-yellow-700"
                                    }`}
                                  >
                                    {blog.status}
                                  </span>
                                </div>

                                <h3 className="text-2xl font-bold text-gray-800 hover:text-blue-600 transition">
                                  {blog.title}
                                </h3>

                                <p className="text-gray-500 text-sm mt-2">
                                  Published on{" "}
                                  {new Date(
                                    blog.created_at,
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                            </div>

                            <p className="text-gray-600 mt-5 leading-relaxed">
                              {blog.excerpt}
                            </p>
                          </div>
                        </div>

                        {/* Separate Action Buttons */}
                        <div className="border-t px-6 mt-2 py-4 flex flex-wrap gap-3 bg-gray-50">
                          {/* View Blog */}
                          <button
                            onClick={() => navigate(`/blogs/${blog.slug}`)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                          >
                            View Blog
                          </button>

                          {/* Edit Blog */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/edit-blog/${blog.slug}`);
                            }}
                            className="px-4 py-2 border border-yellow-500 text-yellow-600 rounded-lg hover:bg-yellow-50 transition"
                          >
                            Edit Blog
                          </button>

                          {/* Delete Blog */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteId(blog.slug); // or blog.id if backend uses id
                              setShowDeleteModal(true);
                            }}
                            className="px-4 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50 transition"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <p className="text-gray-500 text-lg">
                      You have not created any blogs yet.
                    </p>

                    <Link to="/CreateBlog">
                      <button className="mt-5 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700">
                        Create Your First Blog
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteBlog}
        loading={deleteLoading}
      />
    </>
  );
};

export default Dashboard;
