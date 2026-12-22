"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { GlobalSeoConfig, PageSeoFull } from "@/data/siteData";

function safeParseJson(raw?: string): string | null {
  if (!raw || !raw.trim()) return null;
  try {
    return JSON.stringify(JSON.parse(raw));
  } catch {
    return null;
  }
}

export default function LiveCustomSchemas() {
  const pathname = usePathname() || "/";
  const [schemas, setSchemas] = useState<string[]>([]);

  useEffect(() => {
    if (pathname.startsWith("/admin")) {
      setSchemas([]);
      return;
    }

    const computeSchemas = (
      globalSeo?: GlobalSeoConfig | null,
      pageSeoList?: PageSeoFull[] | null,
    ) => {
      const next: string[] = [];
      const globalJson = safeParseJson(globalSeo?.customSchemaJson);
      if (globalJson) next.push(globalJson);

      if (Array.isArray(pageSeoList)) {
        const matched = pageSeoList.find((p) => p.path === pathname);
        if (matched && Array.isArray(matched.customSchemas)) {
          for (const item of matched.customSchemas) {
            const valid = safeParseJson(item.json);
            if (valid) next.push(valid);
          }
        }
      }
      setSchemas(next);
    };

    try {
      const rawGlobal = localStorage.getItem("gw_global_seo");
      const rawPages = localStorage.getItem("gw_page_seo_full");
      computeSchemas(
        rawGlobal ? (JSON.parse(rawGlobal) as GlobalSeoConfig) : null,
        rawPages ? (JSON.parse(rawPages) as PageSeoFull[]) : null,
      );
    } catch {
      // ignore localStorage errors
    }

    fetch("/api/site-data")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.dbConnected) {
          computeSchemas(data.globalSeo, data.pageSeo);
        }
      })
      .catch(() => {});
  }, [pathname]);

  if (schemas.length === 0) return null;

  return (
    <>
      {schemas.map((json, idx) => (
        <script
          key={`${pathname}-custom-schema-${idx}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: json }}
        />
      ))}
    </>
  );
}
