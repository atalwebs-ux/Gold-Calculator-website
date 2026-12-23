import type { Metadata } from "next";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/contact-us", {
    title: "Contact Us | Scrap Gold Calculator",
    description:
      "Get in touch with the Scrap Gold Calculator team for questions, feedback, or support.",
  });
}

export default function ContactUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
