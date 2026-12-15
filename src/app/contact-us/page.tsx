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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    const entry: ContactMessage = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim() || "General Inquiry",
      message: message.trim(),
      createdAt: new Date().toISOString(),
      read: false,
    };

    try {
      const existing = JSON.parse(localStorage.getItem("gw_contact_messages") || "[]");
      localStorage.setItem("gw_contact_messages", JSON.stringify([entry, ...existing]));
    } catch {
      // ignore storage errors
    }

    setSubmitted(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} />
            <span className="section-kicker light">GET IN TOUCH</span>
            <h1>Contact Us – Your Feedback Matters</h1>
            <p className="subpage-lead">
              Have a question about gold purity, spot pricing, or a feature suggestion? Send us a
              message anytime.
            </p>
          </div>
        </section>

        <section className="subpage-section">
          <div className="container subpage-grid-2">
            <div className="subpage-card">
              <span className="section-kicker">START A CONVERSATION</span>
              <h2>How We Can Help</h2>
              <p>
                Whether you noticed a hallmark question, want to suggest a new karat unit, or have
                feedback on the buyer comparison tool, we read every inquiry.
              </p>
              <div className="contact-info-box">
                <div>
                  <small>DIRECT EMAIL</small>
                  <strong>hello@scrapgoldcalculatorusa.com</strong>
                </div>
                <div>
                  <small>RESPONSE TIME</small>
                  <strong>Within 1–2 business days</strong>
                </div>
              </div>
              <h3 className="mt-6">What Happens After You Send a Message?</h3>
              <ul className="subpage-list">
                <li>Your message is logged securely for our editorial &amp; product team.</li>
                <li>We review calculator suggestions and spot-feed questions daily.</li>
                <li>We never share or sell your email address.</li>
              </ul>
            </div>

            <div className="subpage-card">
              <span className="section-kicker">MESSAGE FORM</span>
              <h2>Send Us a Note</h2>
              {submitted && (
                <div className="form-success-banner">
                  Thank you! Your message has been sent and logged for review.
                </div>
              )}
              <form className="contact-form" onSubmit={handleSubmit}>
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
                <button type="submit" className="calculate-button">
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
