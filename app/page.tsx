import { HomeView } from "@/components/HomeView";
import { getSiteContent, getPhotos, getSponsors } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [content, photos, sponsors] = await Promise.all([getSiteContent(), getPhotos(), getSponsors()]);
  return <HomeView content={content} photos={photos} sponsors={sponsors} />;
}
