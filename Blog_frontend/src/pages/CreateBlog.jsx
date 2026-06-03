import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import {
  FiImage,
  FiCalendar,
  FiTag,
  FiFileText,
  FiEdit3,
  FiAlertCircle,
  FiCheckCircle,
  FiX,
} from "react-icons/fi";

const CreateBlog = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    category_id: "",
    tags: "",
    status: "draft",
    publish_date: "",
    featured_image: null,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Validation rules
  const validateForm = () => {
    const newErrors = {};

    // Title validation
    if (!form.title.trim()) {
      newErrors.title = "Blog title is required";
    } else if (form.title.trim().length < 5) {
      newErrors.title = "Title must be at least 5 characters long";
    } else if (form.title.trim().length > 200) {
      newErrors.title = "Title cannot exceed 200 characters";
    }

    // Slug validation
    if (!form.slug.trim()) {
      newErrors.slug = "Blog slug is required";
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) {
      newErrors.slug =
        "Slug can only contain lowercase letters, numbers, and hyphens";
    }

    // Excerpt validation
    if (!form.excerpt.trim()) {
      newErrors.excerpt = "Short excerpt is required";
    } else if (form.excerpt.trim().length < 10) {
      newErrors.excerpt = "Excerpt must be at least 10 characters long";
    } else if (form.excerpt.trim().length > 500) {
      newErrors.excerpt = "Excerpt cannot exceed 500 characters";
    }

    // Content validation
    if (!form.content.trim()) {
      newErrors.content = "Blog content is required";
    } else if (form.content.trim().length < 50) {
      newErrors.content = "Content must be at least 50 characters long";
    } else if (form.content.trim().length > 50000) {
      newErrors.content = "Content cannot exceed 50,000 characters";
    }

    // Category validation
    if (!form.category_id) {
      newErrors.category_id = "Please select a category";
    }

    // Tags validation
    if (form.tags.trim()) {
      const tagsArray = form.tags.split(",").map((tag) => tag.trim());
      if (tagsArray.some((tag) => tag.length > 50)) {
        newErrors.tags = "Each tag cannot exceed 50 characters";
      }
      if (tagsArray.length > 10) {
        newErrors.tags = "Maximum 10 tags allowed";
      }
    }

    // Publish date validation
    if (form.publish_date) {
      const selectedDate = new Date(form.publish_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today && form.status === "published") {
        newErrors.publish_date = "Cannot publish to a past date";
      }
    }

    // Featured image validation
    if (form.featured_image) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
      ];
      if (!allowedTypes.includes(form.featured_image.type)) {
        newErrors.featured_image =
          "Only JPEG, PNG, WebP, and GIF images are allowed";
      }
      if (form.featured_image.size > 5 * 1024 * 1024) {
        // 5MB
        newErrors.featured_image = "Image size cannot exceed 5MB";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }

    if (name === "title") {
      setForm({
        ...form,
        title: value,
        slug: generateSlug(value),
      });
      return;
    }

    if (name === "featured_image") {
      const file = files ? files[0] : null;
      setForm({
        ...form,
        featured_image: file,
      });

      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setImagePreview(null);
      }
      return;
    }

    setForm({
      ...form,
      [name]: value,
    });
  };
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await API.get("/categories");

      setCategories(response.data.categories);
    } catch (error) {
      console.log("Failed to fetch categories", error);
    } finally {
      setCategoriesLoading(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        if (key === "featured_image" && form[key]) {
          formData.append(key, form[key]);
        } else if (key !== "featured_image") {
          formData.append(key, form[key]);
        }
      });
      //API CALL TO BACKEND
      const token = localStorage.getItem("token");
      const response = await API.post("/blogs", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      const data = response.data;
      setSuccessMessage("Blog post created successfully!");
      // Reset form
      setForm({
        title: "",
        slug: "",
        excerpt: "",
        content: "",
        category_id: "",
        tags: "",
        status: "draft",
        publish_date: "",
        featured_image: null,
      });
      setImagePreview(null);
      setErrors({});
      setTimeout(() => {
        navigate(`/blogs/${data.slug}`);
      }, 1500);
    } catch (error) {
      console.log("Error creating blog post:", error);
      if (error.response && error.response.data) {
        setErrorMessage(
          error.response.data.message || "Failed to create blog post",
        );
      } else if (error.request) {
        setErrorMessage("No response from server. Please try again later.");
      } else {
        setErrorMessage("An error occurred. Please try again.");
      }
      // Laravel validation errors
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }

      // General API message
      else if (error.response?.data?.message) {
        setErrors({
          submit: error.response.data.message,
        });
      }

      // Network/server error
      else {
        setErrors({
          submit: "Something went wrong. Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const renderFieldError = (fieldName) => {
    if (!errors[fieldName]) return null;

    return (
      <div className="mt-2 flex items-center gap-2 text-red-600 text-sm">
        <FiAlertCircle size={16} />
        <span>{errors[fieldName]}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 py-10 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-5xl font-bold text-gray-900 mb-3">
            Create New Blog Post
          </h1>
          <p className="text-gray-600 text-lg">
            Write, manage and publish your professional blog content with
            complete control.
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3">
            <FiCheckCircle className="text-green-600" size={20} />
            <p className="text-green-800 font-medium">{successMessage}</p>
          </div>
        )}

        {/* Submit Error */}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
            <FiAlertCircle className="text-red-600" size={20} />
            <p className="text-red-800 font-medium">{errorMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* LEFT SIDE */}
            <div className="lg:col-span-2 space-y-6">
              {/* Title */}
              <div
                className={`bg-white p-6 rounded-2xl shadow-sm border-2 transition-colors ${
                  errors.title ? "border-red-300" : "border-gray-200"
                }`}
              >
                <label className="font-semibold text-gray-800 mb-2 block">
                  Blog Title
                </label>
                <div className="relative">
                  <FiEdit3 className="absolute top-4 left-4 text-gray-400" />
                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Enter blog title..."
                    className={`w-full border-2 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 transition-colors ${
                      errors.title
                        ? "border-red-300 focus:ring-red-500"
                        : "border-gray-200 focus:ring-blue-500"
                    }`}
                    required
                  />
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  {form.title.length}/200 characters
                </div>
                {renderFieldError("title")}
              </div>

              {/* Slug */}
              <div
                className={`bg-white p-6 rounded-2xl shadow-sm border-2 transition-colors ${
                  errors.slug ? "border-red-300" : "border-gray-200"
                }`}
              >
                <label className="font-semibold text-gray-800 mb-2 block">
                  Blog Slug
                </label>
                <input
                  type="text"
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="auto-generated-blog-slug"
                  className={`w-full border-2 rounded-xl px-4 py-4 focus:outline-none focus:ring-2 transition-colors ${
                    errors.slug
                      ? "border-red-300 focus:ring-red-500"
                      : "border-gray-200 focus:ring-blue-500"
                  }`}
                />
                <p className="text-sm text-gray-500 mt-2">
                  Auto-generated from title. Use lowercase letters, numbers, and
                  hyphens only.
                </p>
                {renderFieldError("slug")}
              </div>

              {/* Excerpt */}
              <div
                className={`bg-white p-6 rounded-2xl shadow-sm border-2 transition-colors ${
                  errors.excerpt ? "border-red-300" : "border-gray-200"
                }`}
              >
                <label className="font-semibold text-gray-800 mb-2 block">
                  Short Excerpt
                </label>
                <textarea
                  name="excerpt"
                  value={form.excerpt}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Write a short summary of your blog..."
                  className={`w-full border-2 rounded-xl p-4 focus:outline-none focus:ring-2 transition-colors resize-none ${
                    errors.excerpt
                      ? "border-red-300 focus:ring-red-500"
                      : "border-gray-200 focus:ring-blue-500"
                  }`}
                  required
                />
                <div className="mt-2 text-sm text-gray-500">
                  {form.excerpt.length}/500 characters
                </div>
                {renderFieldError("excerpt")}
              </div>

              {/* Content */}
              <div
                className={`bg-white p-6 rounded-2xl shadow-sm border-2 transition-colors ${
                  errors.content ? "border-red-300" : "border-gray-200"
                }`}
              >
                <label className="font-semibold text-gray-800 mb-2 block">
                  Blog Content
                </label>
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  rows="14"
                  placeholder="Write your full blog content here..."
                  className={`w-full border-2 rounded-xl p-4 focus:outline-none focus:ring-2 transition-colors resize-none ${
                    errors.content
                      ? "border-red-300 focus:ring-red-500"
                      : "border-gray-200 focus:ring-blue-500"
                  }`}
                  required
                />
                <div className="mt-2 text-sm text-gray-500">
                  {form.content.length}/50,000 characters
                </div>
                {renderFieldError("content")}
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="space-y-6">
              {/* Category */}
              <div
                className={`bg-white p-6 rounded-2xl shadow-sm border-2 transition-colors ${
                  errors.category_id ? "border-red-300" : "border-gray-200"
                }`}
              >
                <label className="font-semibold text-gray-800 mb-3 block">
                  Category
                </label>
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  className={`w-full border-2 rounded-xl px-4 py-4 focus:outline-none focus:ring-2 transition-colors ${
                    errors.category_id
                      ? "border-red-300 focus:ring-red-500"
                      : "border-gray-200 focus:ring-blue-500"
                  }`}
                  required
                >
                  <option value="">
                    {categoriesLoading ? "Loading..." : "Select Category"}
                  </option>

                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {renderFieldError("category_id")}
              </div>

              {/* Tags */}
              <div
                className={`bg-white p-6 rounded-2xl shadow-sm border-2 transition-colors ${
                  errors.tags ? "border-red-300" : "border-gray-200"
                }`}
              >
                <label className="font-semibold text-gray-800 mb-2 block">
                  Tags
                </label>
                <div className="relative">
                  <FiTag className="absolute top-4 left-4 text-gray-400" />
                  <input
                    type="text"
                    name="tags"
                    value={form.tags}
                    onChange={handleChange}
                    placeholder="React, Laravel, Design"
                    className={`w-full border-2 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 transition-colors ${
                      errors.tags
                        ? "border-red-300 focus:ring-red-500"
                        : "border-gray-200 focus:ring-blue-500"
                    }`}
                  />
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Separate tags using commas (max 10 tags)
                </p>
                {renderFieldError("tags")}
              </div>

              {/* Status */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border-2 border-gray-200">
                <label className="font-semibold text-gray-800 mb-2 block">
                  Publish Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  <option value="draft">Save as Draft</option>
                  <option value="published">Publish Now</option>
                </select>
              </div>

              {/* Publish Date */}
              <div
                className={`bg-white p-6 rounded-2xl shadow-sm border-2 transition-colors ${
                  errors.publish_date ? "border-red-300" : "border-gray-200"
                }`}
              >
                <label className="font-semibold text-gray-800 mb-2 block">
                  Publish Date
                </label>
                <div className="relative">
                  <FiCalendar className="absolute top-4 left-4 text-gray-400" />
                  <input
                    type="date"
                    name="publish_date"
                    value={form.publish_date}
                    onChange={handleChange}
                    className={`w-full border-2 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 transition-colors ${
                      errors.publish_date
                        ? "border-red-300 focus:ring-red-500"
                        : "border-gray-200 focus:ring-blue-500"
                    }`}
                  />
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Optional: schedule for future publishing
                </p>
                {renderFieldError("publish_date")}
              </div>

              {/* Featured Image */}
              <div
                className={`bg-white p-6 rounded-2xl shadow-sm border-2 transition-colors ${
                  errors.featured_image ? "border-red-300" : "border-gray-200"
                }`}
              >
                <label className="font-semibold text-gray-800 mb-4 block">
                  Featured Image
                </label>

                {imagePreview ? (
                  <div className="relative mb-4">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview(null);
                        setForm({ ...form, featured_image: null });
                      }}
                      className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition"
                    >
                      <FiX size={16} />
                    </button>
                  </div>
                ) : null}

                <label
                  className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition ${
                    errors.featured_image
                      ? "border-red-300 hover:border-red-500 bg-red-50"
                      : "border-gray-300 hover:border-blue-500 hover:bg-blue-50"
                  }`}
                >
                  <FiImage className="text-3xl text-gray-400 mb-3" />
                  <p className="text-gray-600 text-sm font-medium">
                    {imagePreview ? "Change image" : "Click to upload image"}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    JPEG, PNG, WebP, or GIF • Max 5MB
                  </p>

                  <input
                    type="file"
                    name="featured_image"
                    accept="image/*"
                    onChange={handleChange}
                    className="hidden"
                  />
                </label>

                {renderFieldError("featured_image")}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full font-semibold py-4 rounded-2xl shadow-md transition duration-300 text-white ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 active:scale-95"
                }`}
              >
                {loading ? "Publishing..." : "Publish Blog Post"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBlog;
