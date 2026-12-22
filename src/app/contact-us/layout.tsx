import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | Scrap Gold Calculator",
  description:
    "Get in touch with the Scrap Gold Calculator team for questions, feedback, or support.",
  alternates: {
    canonical: "/contact-us",
  },
};

export default function ContactUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
