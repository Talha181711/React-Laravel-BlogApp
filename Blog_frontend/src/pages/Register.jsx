import React, { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const Register = () => {
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");
  const [passwordMatch, setPasswordMatch] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });

    // Remove field error while typing
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    // Password Strength Validation
    if (name === "password") {
      if (!value) {
        setPasswordStrength("");
      } else {
        let strengthScore = 0;

        // Minimum length check
        if (value.length >= 8) strengthScore++;

        // Lowercase letter
        if (/[a-z]/.test(value)) strengthScore++;

        // Uppercase letter
        if (/[A-Z]/.test(value)) strengthScore++;

        // Number
        if (/\d/.test(value)) strengthScore++;

        // Special character
        if (/[@$!%*?&]/.test(value)) strengthScore++;

        // Password strength result
        if (strengthScore <= 2) {
          setPasswordStrength("Weak Password");
        } else if (strengthScore <= 4) {
          setPasswordStrength("Medium Password");
        } else {
          setPasswordStrength("Strong Password");
        }
      }

      // Recheck confirm password match when password changes
      if (form.password_confirmation) {
        if (value === form.password_confirmation) {
          setPasswordMatch("Passwords matched");
        } else {
          setPasswordMatch("Passwords do not match");
        }
      }
    }

    // Confirm Password Match Validation
    if (name === "password_confirmation") {
      if (!value) {
        setPasswordMatch("");
      } else if (value === form.password) {
        setPasswordMatch("Passwords matched");
      } else {
        setPasswordMatch("Passwords do not match");
      }
    }
  };

  // Frontend validation
  const validate = () => {
    let newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Full name is required";
    }

    // Better Email Validation
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/;

      if (!emailRegex.test(form.email.trim())) {
        newErrors.email = "Please enter a valid email address";
      }
    }
    // Also update your validate() password section with this

    // Replace ONLY your password validation inside validate()

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(
        form.password,
      )
    ) {
      newErrors.password =
        "Password must contain uppercase, lowercase, number, and special character";
    }

    if (!form.password_confirmation) {
      newErrors.password_confirmation = "Confirm password is required";
    } else if (form.password !== form.password_confirmation) {
      newErrors.password_confirmation = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});
    setVerificationMessage("");

    if (!validate()) return;

    setLoading(true);

    try {
      const result = await register(form);

      if (result.success) {
        setVerificationMessage(
          "Registration successful! Please login to access your account.",
        );
        setForm({
          name: "",
          email: "",
          password: "",
          password_confirmation: "",
        });

        setPasswordStrength("");
        setPasswordMatch("");
      } else {
        setErrors(result.errors || {});
        toast.error("Please fix the errors");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Start your blogging journey today"
    >
      <form onSubmit={handleSubmit}>
        {verificationMessage && (
          <div className="mb-4 p-4 rounded-xl bg-green-100 text-green-700 text-sm">
            {verificationMessage}
          </div>
        )}
        {/* Name */}
        <InputField
          label="Full Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={
            Array.isArray(errors.name) ? errors.name[0] : errors.name || ""
          }
          placeholder="Enter your full name"
        />
        {/* Email */}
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

        {/* Password */}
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
          placeholder="Create password"
        />
        {/* Password Strength Message */}
        {passwordStrength && (
          <p
            className={`text-sm mt-1 ${
              passwordStrength === "Strong Password"
                ? "text-green-600"
                : passwordStrength === "Medium Password"
                  ? "text-yellow-600"
                  : "text-red-500"
            }`}
          >
            {passwordStrength}
          </p>
        )}
        {/* Confirm Password */}
        <PasswordField
          label="Confirm Password"
          name="password_confirmation"
          value={form.password_confirmation}
          onChange={handleChange}
          error={
            Array.isArray(errors.password_confirmation)
              ? errors.password_confirmation[0]
              : errors.password_confirmation || ""
          }
          placeholder="Confirm password"
        />
        {/* Password Match Message */}
        {passwordMatch && (
          <p
            className={`text-sm mt-1 ${
              passwordMatch === "Passwords matched"
                ? "text-green-600"
                : "text-red-500"
            }`}
          >
            {passwordMatch}
          </p>
        )}
        {/* Global Error */}
        {errors.general && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-600 text-sm">
            {Array.isArray(errors.general) ? errors.general[0] : errors.general}
          </div>
        )}
        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-xl font-semibold transition ${
            loading
              ? "bg-gray-400 cursor-not-allowed text-white"
              : "bg-blue-600 hover:bg-blue-700 text-white"
          }`}
        >
          {loading ? "Creating Account..." : "Register"}
        </button>
        {/* Login Link */}
        <p className="text-center mt-6 text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 font-semibold hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Register;
