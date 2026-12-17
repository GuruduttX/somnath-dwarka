import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlacesHubTemplate, { placesHubMetadata } from "@/src/components/templates/places/PlacesHubTemplate";
import { getPlacesHub } from "@/src/lib/placeHubs";

/* /dwarka/places/ — the hub over every /dwarka/places/{place}/ spoke. */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return placesHubMetadata("dwarka");
}

export default async function DwarkaPlacesHubPage() {
  if (!(await getPlacesHub("dwarka"))) notFound();
  return <PlacesHubTemplate destination="dwarka" />;
}
