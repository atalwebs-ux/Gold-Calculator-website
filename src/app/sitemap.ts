import type { MetadataRoute } from "next";
import { DEFAULT_BLOG_POSTS } from "@/data/siteData";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://scrapgoldcalculatorusa.com";
  const staticRoutes = [
    "",
    "/about-us",
    "/how-it-works",
    "/blog",
    "/faq",
    "/contact-us",
    "/privacy-policy",
    "/terms-and-conditions",
    "/disclaimer",
    "/cookie-policy",
  ];

  const pages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));

  const posts: MetadataRoute.Sitemap = DEFAULT_BLOG_POSTS.map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...pages, ...posts];
}
