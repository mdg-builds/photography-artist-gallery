import { EventForm } from "@/components/admin/EventForm";
import { getSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Page() {
  const content = await getSiteContent();
  return (
    <div>
      <h1 style={{ fontSize: 26, marginBottom: "var(--space-6)" }}>Event &amp; donations</h1>
      <EventForm content={content} />
    </div>
  );
}
