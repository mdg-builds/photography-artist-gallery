import { SponsorManager } from "@/components/admin/SponsorManager";
import { getSponsors } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Page() {
  const sponsors = await getSponsors();
  return (
    <div>
      <h1 style={{ fontSize: 26, marginBottom: "var(--space-6)" }}>Sponsors</h1>
      <SponsorManager sponsors={sponsors} />
    </div>
  );
}
