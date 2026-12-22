"use client";

import { useState } from "react";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import type { ContactMessage } from "@/data/siteData";

export default function ContactUsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    const entry: ContactMessage = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim() || "General inquiry",
      message: message.trim(),
      createdAt: new Date().toISOString(),
      read: false,
    };

    try {
      const existing = JSON.parse(localStorage.getItem("gw_contact_messages") || "[]");
      localStorage.setItem("gw_contact_messages", JSON.stringify([entry, ...existing]));
    } catch {
      // ignore
    }

    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
    } catch {
      // ignore network error
    }

    setSubmitted(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <section className="sc-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} />
            <span className="sc-pill">GET IN TOUCH</span>
            <h1>Contact Us – Your Feedback Matters</h1>
            <p className="sc-hero-lead">
              Have a question about gold purity, live spot pricing, or a feature suggestion? Send
              us a note anytime.
            </p>
          </div>
        </section>

        <section className="sc-contact-layout">
          <aside className="sc-contact-aside">
            <div>
              <div className="sc-aside-icon">✉️</div>
              <h2>Start a conversation</h2>
              <p>
                Whether you noticed a hallmark question, want to suggest a calculator feature, or
                have feedback on buyer offer comparisons, our team reads every message.
              </p>
            </div>
            <div className="sc-aside-note">
              <strong>Direct Email:</strong> hello@scrapgoldcalculatorusa.com
              <br />
              Typical response time: 1–2 business days.
            </div>
          </aside>

          <form className="sc-contact-form" onSubmit={handleSubmit}>
            {submitted && (
              <div className="form-success-banner">
                Thank you! Your message has been sent and logged for review.
              </div>
            )}
            <label>
              <span>Your Name</span>
              <input
                type="text"
                required
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              <span>Email Address</span>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              <span>Subject</span>
              <input
                type="text"
                placeholder="Calculator feedback, hallmark question..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </label>
            <label>
              <span>Message</span>
              <textarea
                rows={4}
                required
                placeholder="Write your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <button type="submit" className="sc-btn-primary" style={{ justifySelf: "start" }}>
              Send Message
            </button>
          </form>
        </section>

        <section className="sc-contact-after">
          <span className="sc-pill">RESPONSE PROCESS</span>
          <h2 className="mt-4" style={{ fontSize: "22px", fontWeight: 800 }}>
            What Happens After You Send a Message?
          </h2>
          <p className="mt-2" style={{ color: "#587083", fontSize: "14.5px", lineHeight: 1.7 }}>
            Your inquiry is routed directly to our editorial &amp; product inbox (visible in the
            Admin Inquiries tab). We never sell or share your email address with gold buyers or
            third-party marketers.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
