import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  Mail,
  MessageSquare,
  User,
  Send,
  CheckCircle,
  Loader2,
  MapPin,
  Clock,
} from "lucide-react";

const ContactPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success | error

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required.";
    if (!form.email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Please enter a valid email.";
    if (!form.subject.trim()) e.subject = "Subject is required.";
    if (!form.message.trim()) e.message = "Message is required.";
    else if (form.message.trim().length < 20)
      e.message = "Message must be at least 20 characters.";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((err) => ({ ...err, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e_ = validate();
    if (Object.keys(e_).length > 0) {
      setErrors(e_);
      return;
    }

    setStatus("loading");
    // Simulate API call — replace with your actual API endpoint
    try {
      await new Promise((res) => setTimeout(res, 1500));
      // await API.post("/contact", form);
      setStatus("success");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      <Navbar />

      <main className="bg-gray-50 min-h-screen">
        {/* ── Hero ─────────────────────────────────────────── */}
        <div className="bg-gradient-to-br from-indigo-950 via-blue-900 to-slate-900 text-white py-14 sm:py-20 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 text-blue-200 rounded-full text-sm font-medium mb-4">
              <Mail size={14} /> Get in Touch
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">
              Contact Us
            </h1>
            <p className="text-gray-300 text-base sm:text-lg max-w-lg mx-auto">
              Have a question, suggestion, or just want to say hello? We'd love
              to hear from you.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {/* ── Info cards ──────────────────────────────────── */}
            <div className="space-y-5 lg:pt-2">
              <InfoCard
                icon={<Mail size={20} className="text-blue-500" />}
                title="Email Us"
                desc="Our team typically replies within 24 hours."
                value="hello@blogverse.com"
                bg="bg-blue-50"
              />
              <InfoCard
                icon={<Clock size={20} className="text-emerald-500" />}
                title="Working Hours"
                desc="We're available during these hours."
                value="Mon–Fri, 9am – 6pm PKT"
                bg="bg-emerald-50"
              />
              <InfoCard
                icon={<MapPin size={20} className="text-rose-500" />}
                title="Based In"
                desc="We're a remote-first team."
                value="Pakistan 🇵🇰"
                bg="bg-rose-50"
              />
            </div>

            {/* ── Contact form ─────────────────────────────────── */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
              {status === "success" ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                    <CheckCircle size={32} className="text-green-500" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    Message Sent!
                  </h3>
                  <p className="text-gray-500 text-sm max-w-sm">
                    Thanks for reaching out. We'll get back to you within 24
                    hours.
                  </p>
                  <button
                    onClick={() => setStatus("idle")}
                    className="mt-6 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <h2 className="text-xl font-bold text-gray-900">
                      Send a Message
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">
                      Fill in the form and we'll get back to you.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Name + Email row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <FormField
                        label="Your Name"
                        icon={<User size={15} />}
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        error={errors.name}
                      />
                      <FormField
                        label="Email Address"
                        icon={<Mail size={15} />}
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        error={errors.email}
                      />
                    </div>

                    {/* Subject */}
                    <FormField
                      label="Subject"
                      icon={<MessageSquare size={15} />}
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="What's this about?"
                      error={errors.subject}
                    />

                    {/* Message */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Message
                      </label>
                      <textarea
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        rows={5}
                        placeholder="Write your message here..."
                        className={`w-full px-4 py-3 rounded-xl border text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none transition ${
                          errors.message
                            ? "border-red-300 bg-red-50"
                            : "border-gray-200"
                        }`}
                      />
                      {errors.message && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.message}
                        </p>
                      )}
                    </div>

                    {/* Error banner */}
                    {status === "error" && (
                      <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                        Something went wrong. Please try again.
                      </div>
                    )}

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
                    >
                      {status === "loading" ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />{" "}
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send size={16} /> Send Message
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

// ── Info card ─────────────────────────────────────────────────
const InfoCard = ({ icon, title, desc, value, bg }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex gap-4">
    <div
      className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}
    >
      {icon}
    </div>
    <div>
      <p className="text-sm font-semibold text-gray-800">{title}</p>
      <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
      <p className="text-sm text-gray-700 font-medium mt-1.5">{value}</p>
    </div>
  </div>
);

// ── Form field ────────────────────────────────────────────────
const FormField = ({
  label,
  icon,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {label}
    </label>
    <div className="relative">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
        {icon}
      </span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition ${
          error ? "border-red-300 bg-red-50" : "border-gray-200"
        }`}
      />
    </div>
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

export default ContactPage;
