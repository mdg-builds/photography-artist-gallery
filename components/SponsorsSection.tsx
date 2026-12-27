"use client";

import Image from "next/image";
import { useLanguage } from "./LanguageProvider";
import type { Sponsor } from "@/lib/types";

export function SponsorsSection({ sponsors }: { sponsors: Sponsor[] }) {
  const { t } = useLanguage();
  if (sponsors.length === 0) return null;

  return (
    <section id="sponsors" className="wrap" style={{ paddingBlock: "var(--space-16)" }}>
      <h2 style={{ fontSize: 22, marginBottom: "var(--space-8)" }}>{t("Sponsors", "Patrocinadores")}</h2>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: "var(--space-8) var(--space-12)", alignItems: "flex-start" }}>
        {sponsors.map((s) => {
          const logo = (
            <>
              <span style={{ display: "block", position: "relative", width: "100%", height: 200 }}>
                <Image src={s.logoUrl} alt="" fill sizes="260px" style={{ objectFit: "contain", objectPosition: "left bottom" }} />
              </span>
              <span style={{ display: "block", marginTop: "var(--space-3)", fontWeight: 700 }}>{s.name}</span>
            </>
          );
          return (
            <li key={s.id} style={{ width: 260, maxWidth: "100%" }}>
              {s.linkUrl ? (
                <a href={s.linkUrl} target="_blank" rel="noopener noreferrer" style={{ display: "block" }}>{logo}</a>
              ) : (
                logo
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
