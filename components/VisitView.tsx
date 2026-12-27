"use client";

import { useLanguage } from "./LanguageProvider";
import { SiteNav } from "./SiteNav";
import { SiteFooter } from "./SiteFooter";
import { mapsUrl } from "@/lib/links";
import type { SiteContentData } from "@/lib/types";

export function VisitView({ content }: { content: SiteContentData }) {
  const { t } = useLanguage();
  // Either language stands in for the other when only one was filled in.
  const when = t(content.eventWhenEn, content.eventWhenEs) || content.eventWhenEn || content.eventWhenEs;
  const hours = t(content.eventHoursEn, content.eventHoursEs) || content.eventHoursEn || content.eventHoursEs;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <SiteNav brand={content.brand} donateUrl={content.donateUrl} />

      <main style={{ flex: 1 }}>
        <section className="wrap" style={{ paddingTop: "var(--space-16)", paddingBottom: "var(--space-10)" }}>
          <h1 style={{ fontSize: "clamp(32px, 5vw, 56px)" }}>{t("Visit the exhibition", "Visite la exhibición")}</h1>
        </section>

        <div className="hr wrap" />

        <section className="wrap" style={{ paddingBlock: "var(--space-12)" }}>
          {when && <p style={{ fontSize: 20, fontWeight: 700, marginBottom: "var(--space-4)" }}>{when}</p>}
          <address className="serif" style={{ fontStyle: "normal", fontSize: "clamp(20px, 3vw, 28px)", lineHeight: 1.45, overflowWrap: "anywhere" }}>
            {content.eventVenue && <div>{content.eventVenue}</div>}
            <div>{content.eventAddress}</div>
          </address>
          {hours && (
            <div style={{ marginTop: "var(--space-8)" }}>
              <h2 style={{ fontSize: 20, marginBottom: "var(--space-2)" }}>{t("Hours", "Horario")}</h2>
              <p className="serif" style={{ fontSize: 19, lineHeight: 1.6, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{hours}</p>
            </div>
          )}
          <a
            href={mapsUrl(content.eventVenue, content.eventAddress)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-solid"
            style={{ marginTop: "var(--space-8)" }}
          >
            {t("Get directions", "Cómo llegar")}
          </a>
        </section>
      </main>

      <SiteFooter creditEn={content.footerCreditEn} creditEs={content.footerCreditEs} />
    </div>
  );
}
