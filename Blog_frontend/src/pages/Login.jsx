import React, { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
    remember_me: false,
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const validate = () => {
    let newErrors = {};

    if (!form.email) {
      newErrors.email = "Email is required";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});

    if (validate()) {
      const result = await login(form);

      if (!result.success) {
        setErrors(result.errors || {});
      }
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Login to continue your blogging journey"
    >
      <form onSubmit={handleSubmit}>
        <InputField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={
            Array.isArray(errors.email) ? errors.email[0] : errors.email || ""
          }
          placeholder="Enter your email"
        />

        <PasswordField
          label="Password"
          name="password"
          value={form.password}
          onChange={handleChange}
          error={
            Array.isArray(errors.password)
              ? errors.password[0]
              : errors.password || ""
          }
          placeholder="Enter your password"
        />
        <div className="mb-4 flex items-center gap-2">
          <input
            type="checkbox"
            name="remember_me"
            checked={form.remember_me}
            onChange={handleChange}
          />
          <label className="text-sm text-gray-600">Remember Me</label>
        </div>

        {errors.general && (
          <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-lg text-sm">
            {Array.isArray(errors.general) ? errors.general[0] : errors.general}
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
        >
          Login
        </button>

        <p className="text-center mt-6 text-gray-600">
          Don’t have an account?{" "}
          <Link to="/register" className="text-blue-600 font-semibold">
            Register
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
