import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlacesHubTemplate, { placesHubMetadata } from "@/src/components/templates/places/PlacesHubTemplate";
import { getPlacesHub } from "@/src/lib/placeHubs";

/* /somnath/places/ — the hub over every /somnath/places/{place}/ spoke. */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return placesHubMetadata("somnath");
}

export default async function SomnathPlacesHubPage() {
  if (!(await getPlacesHub("somnath"))) notFound();
  return <PlacesHubTemplate destination="somnath" />;
}
