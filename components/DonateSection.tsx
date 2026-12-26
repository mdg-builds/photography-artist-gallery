"use client";

import { useLanguage } from "./LanguageProvider";
import type { SiteContentData } from "@/lib/types";

export function DonateSection({ content }: { content: SiteContentData }) {
  const { t } = useLanguage();
  if (!content.donateUrl) return null;
  const text = t(content.donateTextEn, content.donateTextEs) || content.donateTextEn || content.donateTextEs;

  return (
    <section id="donate" style={{ background: "var(--surface)" }}>
      <div className="wrap" style={{ paddingBlock: "var(--space-16)" }}>
        <h2 style={{ fontSize: "clamp(26px, 4vw, 40px)" }}>{t("Support this project", "Apoya este proyecto")}</h2>
        {text && (
          <p className="serif" style={{ fontSize: 19, lineHeight: 1.7, marginTop: "var(--space-4)", maxWidth: "var(--reading-max)", whiteSpace: "pre-line" }}>
            {text}
          </p>
        )}
        <a href={content.donateUrl} target="_blank" rel="noopener noreferrer" className="btn btn-signal" style={{ marginTop: "var(--space-6)" }}>
          {t("Donate", "Donar")}
        </a>
      </div>
    </section>
  );
}
