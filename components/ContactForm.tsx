"use client";

import { useState, type FormEvent } from "react";
import { Send, CheckCircle2 } from "lucide-react";

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "247db73c-3d82-4e72-b23c-8854b61ee427",
          name: formData.name,
          email: formData.email,
          message: formData.message,
          subject: `Qayam Contact Form: Message from ${formData.name}`,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setSubmitted(true);
        setFormData({ name: "", email: "", message: "" });
      } else {
        setError("Unable to send message right now. Please try WhatsApp or email.");
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-10 rounded-2xl bg-surface border border-border text-center space-y-3 animate-fade-in">
        <div className="w-12 h-12 rounded-full bg-brand-soft text-brand flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-ink">Message sent</h3>
        <p className="text-sm text-ink-muted max-w-sm mx-auto">
          Thank you for reaching out. Our Peshawar support team will get back to you
          shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-2 text-sm font-semibold text-brand hover:underline cursor-pointer"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 rounded-2xl bg-surface border border-border card-elevation space-y-5"
    >
      {error && (
        <div className="p-3.5 rounded-xl bg-error-soft text-error text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="contact-name" className="block text-xs font-semibold text-ink">
          Full Name
        </label>
        <input
          id="contact-name"
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Your name"
          className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-brand transition-colors"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-email" className="block text-xs font-semibold text-ink">
          Email Address
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="you@university.edu.pk"
          className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-brand transition-colors"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold text-ink"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder="Tell us what area or hostel you're looking for..."
          className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-brand transition-colors resize-y"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        {submitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
