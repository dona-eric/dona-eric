import EventPage, { eventMetadata, resolveEvent } from "@/components/EventPage";
import "../../academy/academy.css";

// Rendered on first visit, then refreshed every 5 minutes (new Notion events appear within 5 min).
export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  return eventMetadata(lang, slug);
}

export default async function WebinarPage({ params }) {
  const { lang, slug } = await params;
  const mc = await resolveEvent(lang, "webinars", slug);
  return <EventPage lang={lang} mc={mc} />;
}
