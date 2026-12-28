import EventPage, { eventMetadata, resolveEvent } from "@/components/EventPage";
import "../../academy/academy.css";

// Rendered on first visit, then refreshed every 5 minutes.
// Accepts a slug or a Notion id; webinars and id links redirect to their canonical URL.
export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  return eventMetadata(lang, id);
}

export default async function MasterclassPage({ params }) {
  const { lang, id } = await params;
  const mc = await resolveEvent(lang, "masterclass", id);
  return <EventPage lang={lang} mc={mc} />;
}
