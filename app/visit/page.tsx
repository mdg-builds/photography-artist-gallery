import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VisitView } from "@/components/VisitView";
import { getSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Visit the exhibition — Sin Pedir Permiso",
};

export default async function Page() {
  const content = await getSiteContent();
  if (!content.eventAddress) notFound();
  return <VisitView content={content} />;
}
