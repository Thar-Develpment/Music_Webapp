"use client";

import React, { useState } from "react";
import { contactFormSchema, ContactFormData } from "@music-label/shared";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "@/components/theme/ThemeProvider";

export default function ContactForm() {
  const { isDark } = useTheme();
  const [formData, setFormData] = useState<ContactFormData>({
    firstName: "",
    email: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedName, setSubmittedName] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev: ContactFormData) => ({ ...prev, [name]: value }));
    // Clear field-specific error on change
    if (errors[name]) {
      setErrors((prev: Record<string, string>) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    // Validate with Zod schema from packages/shared
    const result = contactFormSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0] as string] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        const errMsg =
          typeof data.error === "string"
            ? data.error
            : data.error?.message || "Failed to submit enquiry.";
        throw new Error(errMsg);
      }

      setSubmittedName(formData.firstName);
      setSubmitted(true);
      setFormData({ firstName: "", email: "", phone: "", message: "" });
      setErrors({});
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`w-full p-6 sm:p-10 rounded-3xl border shadow-2xl relative overflow-hidden transition-all ${
        isDark ? "bg-[#121217] border-white/10 shadow-black/50" : "bg-white border-black/10"
      }`}
    >
      <div className="mb-8">
        <h3
          className={`font-heading font-extrabold text-2xl sm:text-3xl uppercase ${
            isDark ? "text-white" : "text-zinc-900"
          }`}
        >
          Send Us a Message
        </h3>
        <p
          className={`mt-2 text-sm font-semibold ${
            isDark ? "text-zinc-400" : "text-[#09090B]"
          }`}
        >
          Tell us a little about what you&apos;re working on. We read every message ourselves.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-red-50 border-2 border-[#e11d48] flex items-center justify-center text-[#e11d48] mb-6 shadow-md shadow-[#e11d48]/15">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3
              className={`font-heading font-extrabold text-2xl sm:text-3xl uppercase ${
                isDark ? "text-white" : "text-zinc-900"
              }`}
            >
              Message Received
            </h3>

            <p
              className={`mt-4 text-sm sm:text-base max-w-md font-light leading-relaxed ${
                isDark ? "text-zinc-300" : "text-[#09090B]"
              }`}
            >
              Thanks, {submittedName || "there"}! We have got your message and will get back to you within 24 hours. For anything urgent, WhatsApp us on +91 98765 43210.
            </p>

            <button
              onClick={() => setSubmitted(false)}
              className="mt-8 px-8 py-3 rounded-full border border-[#e11d48] bg-red-50 hover:bg-[#e11d48] text-[#e11d48] hover:text-white text-xs font-bold tracking-widest uppercase transition-all cursor-pointer"
            >
              Send Another Message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col space-y-6"
            noValidate
          >
            {submitError && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-sm flex items-center space-x-3">
                <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Your Name */}
              <div className="flex flex-col space-y-2">
                <label
                  htmlFor="firstName"
                  className={`text-xs font-bold tracking-wider uppercase ${
                    isDark ? "text-zinc-300" : "text-[#09090B]"
                  }`}
                >
                  Your Name <span className="text-[#e11d48]">*</span>
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="e.g. Karthik"
                  className={`w-full px-4 py-3.5 rounded-xl border transition-colors text-sm focus:outline-none ${
                    isDark
                      ? "bg-[#181820] text-white placeholder-zinc-500 focus:bg-[#20202a]"
                      : "bg-zinc-50 text-zinc-900 placeholder-zinc-400 focus:bg-white"
                  } ${
                    errors.firstName
                      ? "border-red-500 focus:border-red-500"
                      : isDark
                      ? "border-white/10 focus:border-[#e11d48]"
                      : "border-black/10 focus:border-[#e11d48]"
                  }`}
                />
                {errors.firstName && (
                  <span className="text-xs text-red-500 font-medium">
                    {errors.firstName}
                  </span>
                )}
              </div>

              {/* Email Address */}
              <div className="flex flex-col space-y-2">
                <label
                  htmlFor="email"
                  className={`text-xs font-bold tracking-wider uppercase ${
                    isDark ? "text-zinc-300" : "text-[#09090B]"
                  }`}
                >
                  Email Address <span className="text-[#e11d48]">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. karthik@gmail.com"
                  className={`w-full px-4 py-3.5 rounded-xl border transition-colors text-sm focus:outline-none ${
                    isDark
                      ? "bg-[#181820] text-white placeholder-zinc-500 focus:bg-[#20202a]"
                      : "bg-zinc-50 text-zinc-900 placeholder-zinc-400 focus:bg-white"
                  } ${
                    errors.email
                      ? "border-red-500 focus:border-red-500"
                      : isDark
                      ? "border-white/10 focus:border-[#e11d48]"
                      : "border-black/10 focus:border-[#e11d48]"
                  }`}
                />
                {errors.email && (
                  <span className="text-xs text-red-500 font-medium">
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            {/* Phone / WhatsApp */}
            <div className="flex flex-col space-y-2">
              <label
                htmlFor="phone"
                className={`text-xs font-bold tracking-wider uppercase ${
                  isDark ? "text-zinc-300" : "text-[#09090B]"
                }`}
              >
                Phone / WhatsApp <span className="text-[#e11d48]">*</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className={`w-full px-4 py-3.5 rounded-xl border transition-colors text-sm focus:outline-none ${
                  isDark
                    ? "bg-[#181820] text-white placeholder-zinc-500 focus:bg-[#20202a]"
                    : "bg-zinc-50 text-zinc-900 placeholder-zinc-400 focus:bg-white"
                } ${
                  errors.phone
                    ? "border-red-500 focus:border-red-500"
                    : isDark
                    ? "border-white/10 focus:border-[#e11d48]"
                    : "border-black/10 focus:border-[#e11d48]"
                }`}
              />
              {errors.phone && (
                <span className="text-xs text-red-500 font-medium">
                  {errors.phone}
                </span>
              )}
            </div>

            {/* Message with 500 character limit */}
            <div className="flex flex-col space-y-2">
              <div className="flex justify-between items-center">
                <label
                  htmlFor="message"
                  className={`text-xs font-bold tracking-wider uppercase ${
                    isDark ? "text-zinc-300" : "text-[#09090B]"
                  }`}
                >
                  Your Message <span className="text-[#e11d48]">*</span>
                </label>
                <span
                  className={`text-xs font-mono ${
                    isDark ? "text-zinc-500" : "text-zinc-800"
                  }`}
                >
                  {formData.message.length}/500
                </span>
              </div>
              <textarea
                id="message"
                name="message"
                rows={4}
                maxLength={500}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us about your song, film or channel, and when you'd like it out."
                className={`w-full px-4 py-3.5 rounded-xl border transition-colors text-sm resize-none focus:outline-none ${
                  isDark
                    ? "bg-[#181820] text-white placeholder-zinc-500 focus:bg-[#20202a]"
                    : "bg-zinc-50 text-zinc-900 placeholder-zinc-400 focus:bg-white"
                } ${
                  errors.message
                    ? "border-red-500 focus:border-red-500"
                    : isDark
                    ? "border-white/10 focus:border-[#e11d48]"
                    : "border-black/10 focus:border-[#e11d48]"
                }`}
              />
              {errors.message && (
                <span className="text-xs text-red-500 font-medium">
                  {errors.message}
                </span>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                id="contact-submit-button"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center space-x-3 px-8 py-4 rounded-xl bg-[#e11d48] hover:bg-[#D81A26] text-white font-bold text-sm tracking-wider uppercase shadow-xl shadow-[#e11d48]/20 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 transition-all duration-200 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <>
                    <span>Send Message</span>
                    <Send className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>
              <p
                className={`mt-3 text-center text-xs ${
                  isDark ? "text-zinc-500" : "text-zinc-800"
                }`}
              >
                We never share your details.
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
