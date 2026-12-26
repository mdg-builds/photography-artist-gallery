"use client";

import { useLanguage } from "./LanguageProvider";
import { mapsUrl } from "@/lib/links";
import type { SiteContentData } from "@/lib/types";

export function EventSection({ content }: { content: SiteContentData }) {
  const { t } = useLanguage();
  if (!content.eventAddress) return null;
  // Either language stands in for the other when only one was filled in.
  const when = t(content.eventWhenEn, content.eventWhenEs) || content.eventWhenEn || content.eventWhenEs;

  return (
    <section id="event" style={{ borderBottom: "1px solid var(--divider)" }}>
      <div
        className="wrap"
        style={{ paddingBlock: "var(--space-12)", display: "flex", flexWrap: "wrap", gap: "var(--space-6)", alignItems: "flex-end", justifyContent: "space-between" }}
      >
        <div style={{ minWidth: 0, maxWidth: "var(--reading-max)" }}>
          <h2 style={{ fontSize: "clamp(26px, 4vw, 40px)" }}>{t("Visit the exhibition", "Visita la exposición")}</h2>
          {when && <p style={{ fontWeight: 700, marginTop: "var(--space-4)" }}>{when}</p>}
          <address className="serif" style={{ fontStyle: "normal", fontSize: 19, lineHeight: 1.5, marginTop: "var(--space-2)", overflowWrap: "anywhere" }}>
            {content.eventVenue && <div>{content.eventVenue}</div>}
            <div>{content.eventAddress}</div>
          </address>
        </div>
        <a href={mapsUrl(content.eventVenue, content.eventAddress)} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
          {t("Get directions", "Cómo llegar")}
        </a>
      </div>
    </section>
  );
}
