// src/pages/EditBlog.jsx

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";

const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [categories, setCategories] = useState([]);
  const [previewImage, setPreviewImage] = useState("");

  const [form, setForm] = useState({
    title: "",
    slug: "",
    category_id: "",
    excerpt: "",
    content: "",
    featured_image: "",
    tags: "",
    status: "draft",
  });

  // ================= FETCH BLOG =================
  useEffect(() => {
    fetchBlog();
  }, []);

  const fetchBlog = async () => {
    try {
      setLoading(true);

      const response = await API.get(`/blogs/${id}/edit`);

      if (response.data.success) {
        const blog = response.data.blog;
        console.log("BLOG DATA:", blog);
        setCategories(response.data.categories);
        setForm({
          title: blog.title || "",
          slug: blog.slug || "",
          category_id: blog.category_id || "",
          excerpt: blog.excerpt || "",
          content: blog.content || "",
          featured_image: null,
          existing_image: blog.featured_image_url || "",
          tags: blog.tags ? blog.tags.map((tag) => tag.name).join(", ") : "",
          status: blog.status || "draft",
        });
      }
    } catch (error) {
      console.error(error);

      setErrorMessage(error.response?.data?.message || "Failed to load blog");
    } finally {
      setLoading(false);
    }
  };

  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    // Image handling
    if (name === "featured_image") {
      const file = files[0];
      setForm({
        ...form,
        featured_image: file,
      });
      // Show live preview
      if (file) {
        setPreviewImage(URL.createObjectURL(file));
      }
      return;
    }
    // Auto generate slug from title
    if (name === "title") {
      const generatedSlug = value
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "") // remove special chars
        .replace(/\s+/g, "-"); // spaces to hyphens
      setForm({
        ...form,
        title: value,
        slug: generatedSlug,
      });

      return;
    }
    // Other fields
    setForm({
      ...form,
      [name]: value,
    });
  };

  // ================= VALIDATION =================
  const validateForm = () => {
    if (!form.title.trim()) {
      setErrorMessage("Title is required");
      return false;
    }
    if (!form.slug.trim()) {
      setErrorMessage("Slug is required");
      return false;
    }

    if (!form.category_id) {
      setErrorMessage("Please select a category");
      return false;
    }

    if (!form.excerpt.trim()) {
      setErrorMessage("Excerpt is required");
      return false;
    }

    if (!form.content.trim()) {
      setErrorMessage("Content is required");
      return false;
    }
    return true;
  };

  // ================= UPDATE BLOG =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!validateForm()) return;

    try {
      setUpdating(true);

      const formData = new FormData();

      formData.append("title", form.title);
      formData.append("slug", form.slug);
      formData.append("category_id", form.category_id);
      formData.append("excerpt", form.excerpt);
      formData.append("content", form.content);
      formData.append("tags", form.tags);
      formData.append("status", form.status);

      // for laravel PUT request with formdata
      formData.append("_method", "PUT");

      if (form.featured_image) {
        formData.append("featured_image", form.featured_image);
      }

      const response = await API.post(`/blogs/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        setSuccessMessage("Blog updated successfully");

        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      }
    } catch (error) {
      console.log(error.response.data);
      console.error(error);

      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const firstError = Object.values(errors)[0][0];
        setErrorMessage(firstError);
      } else {
        setErrorMessage(
          error.response?.data?.message || "Failed to update blog",
        );
      }
    } finally {
      setUpdating(false);
    }
  };

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-lg font-semibold text-gray-700">
          Loading blog...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-5xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden">
        {/* HEADER */}
        <div className="bg-black text-white p-6">
          <h1 className="text-3xl font-bold">Edit Blog</h1>
          <p className="text-gray-300 mt-2">Update your article information</p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          {/* SUCCESS MESSAGE */}
          {successMessage && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
              {successMessage}
            </div>
          )}

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
              {errorMessage}
            </div>
          )}

          {/* TITLE */}
          <div>
            <label className="block mb-2 font-semibold text-gray-700">
              Blog Title
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter blog title"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          {/* SLUG */}
          <div>
            <label className="block mb-2 font-semibold text-gray-700">
              Slug
            </label>

            <input
              type="text"
              name="slug"
              value={form.slug}
              readOnly
              className="w-full border border-gray-300 rounded-xl px-4 py-3 bg-gray-100"
            />
          </div>
          {/* CATEGORY */}
          <div>
            <label className="block mb-2 font-semibold text-gray-700">
              Category
            </label>

            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* EXCERPT */}
          <div>
            <label className="block mb-2 font-semibold text-gray-700">
              Short Excerpt
            </label>

            <textarea
              name="excerpt"
              value={form.excerpt}
              onChange={handleChange}
              rows="3"
              placeholder="Write short description..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black resize-none"
            />
          </div>

          {/* CONTENT */}
          <div>
            <label className="block mb-2 font-semibold text-gray-700">
              Blog Content
            </label>

            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              rows="10"
              placeholder="Write your blog content..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          {/* TAGS */}
          <div>
            <label className="block mb-2 font-semibold text-gray-700">
              Tags
            </label>

            <input
              type="text"
              name="tags"
              value={form.tags}
              onChange={handleChange}
              placeholder="react, laravel, programming"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
            />

            <p className="text-sm text-gray-500 mt-2">
              Separate tags with commas
            </p>
          </div>

          {/* STATUS */}
          <div>
            <label className="block mb-2 font-semibold text-gray-700">
              Status
            </label>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          {/* FEATURED IMAGE */}
          {/* FEATURED IMAGE */}
          <div>
            <label className="block mb-3 font-semibold text-gray-700">
              Featured Image
            </label>

            <div className="relative w-full max-w-md">
              {/* IMAGE PREVIEW */}
              <img
                src={
                  previewImage
                    ? previewImage
                    : form.existing_image
                      ? form.existing_image
                      : "https://via.placeholder.com/600x400?text=No+Image"
                }
                alt="Preview"
                className="w-full h-64 object-cover rounded-2xl border shadow"
              />

              {/* EDIT BUTTON */}
              <label
                htmlFor="featuredImageInput"
                className="absolute bottom-3 right-3 bg-black text-white p-3 rounded-full cursor-pointer hover:bg-gray-800 transition"
              >
                ✏️
              </label>

              {/* HIDDEN INPUT */}
              <input
                id="featuredImageInput"
                type="file"
                name="featured_image"
                accept="image/*"
                onChange={handleChange}
                className="hidden"
              />
            </div>

            <p className="text-sm text-gray-500 mt-3">
              Click the edit icon to replace the image
            </p>
          </div>

          {/* BUTTONS */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={updating}
              className="bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-xl transition duration-300 disabled:opacity-50"
            >
              {updating ? "Updating..." : "Update Blog"}
            </button>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="bg-gray-200 hover:bg-gray-300 text-black px-6 py-3 rounded-xl transition duration-300"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBlog;
