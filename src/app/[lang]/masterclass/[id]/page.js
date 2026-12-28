import Link from "next/link";
import { notFound } from "next/navigation";
import Section from "@/components/Section";
import MasterclassForm from "@/components/MasterclassForm";
import { getMasterclass } from "@/lib/content";
import { formatDate } from "@/config/masterclasses.config";
import { alternates, localePath, makeT } from "@/lib/i18n";
import "../../academy/academy.css";

// Rendered on first visit, then refreshed every 5 minutes.
export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  const mc = await getMasterclass(id);
  if (!mc) return {};
  return { title: `${mc.title} — MLAcademy`, description: mc.subtitle || mc.description, alternates: alternates(lang, `/masterclass/${id}`) };
}

export default async function MasterclassPage({ params }) {
  const { lang, id } = await params;
  const mc = await getMasterclass(id);
  if (!mc) notFound();
  const { tr } = makeT(lang);
  const objectives = Array.isArray(mc.objectives) ? mc.objectives : [];
  const program = Array.isArray(mc.program) ? mc.program : [];

  const event = {
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: mc.title,
    description: mc.subtitle || mc.description,
    startDate: mc.date,
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    organizer: { "@type": "Organization", name: "MLAcademy" },
    ...(mc.speaker?.name ? { performer: { "@type": "Person", name: mc.speaker.name } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(event) }} />
      <header className="wrap page-head">
        <nav className="crumbs" aria-label={tr("Breadcrumb", "Fil d'Ariane")}>
          <Link href={localePath(lang, "/academy")}>MLAcademy</Link><span aria-hidden="true">/</span>
          <Link href={localePath(lang, "/academy#masterclasses")}>{tr("Masterclasses", "Masterclasses")}</Link>
        </nav>
        <p className="label" style={{ marginTop: 18 }}>{[mc.theme, mc.format].filter(Boolean).join(" · ")}</p>
        <h1 className="display" style={{ maxWidth: "20ch" }}>{mc.title}</h1>
        {mc.subtitle && <p className="lead">{mc.subtitle}</p>}
        <dl className="pj-meta">
          <div><dt className="label">Date</dt><dd className="sans">{mc.date ? formatDate(mc.date, lang) : tr("To be announced", "À venir")}</dd></div>
          {mc.time && <div><dt className="label">{tr("Time", "Heure")}</dt><dd className="sans">{mc.time}</dd></div>}
          {mc.duration && <div><dt className="label">{tr("Duration", "Durée")}</dt><dd className="sans">{mc.duration}</dd></div>}
          {mc.price && <div><dt className="label">{tr("Price", "Prix")}</dt><dd className="sans">{mc.price}</dd></div>}
        </dl>
      </header>

      <Section num={1} name={tr("Session", "Session")} id="about" flush>
        <div className="mc-grid">
          <div>
            {mc.description && <p className="measure" style={{ fontSize: "1.2rem" }}>{mc.description}</p>}
            {objectives.length > 0 && (
              <>
                <h2 className="subtitle" style={{ margin: "36px 0 14px" }}>{tr("What you will learn", "Ce que vous allez apprendre")}</h2>
                <ul className="bc-list" style={{ columns: 1 }}>{objectives.map((o) => <li key={o}>{o}</li>)}</ul>
              </>
            )}
            {program.length > 0 && (
              <>
                <h2 className="subtitle" style={{ margin: "36px 0 14px" }}>Programme</h2>
                <table className="tbl">
                  <tbody>{program.map((p, i) => <tr key={i}><td className="num" style={{ width: 90 }}>{p.time}</td><td>{p.title}</td></tr>)}</tbody>
                </table>
              </>
            )}
            {mc.speaker?.name && (
              <div className="mc-speaker">
                {/* eslint-disable-next-line @next/next/no-img-element -- avatar may be hosted anywhere (Notion) */}
                {mc.speaker.avatar && <img src={mc.speaker.avatar} alt={mc.speaker.name} width="64" height="64" loading="lazy" />}
                <div>
                  <p className="label">{tr("Speaker", "Intervenant")}</p>
                  <p style={{ margin: 0 }}><b>{mc.speaker.name}</b></p>
                  {mc.speaker.title && <p className="small muted" style={{ margin: 0 }}>{mc.speaker.title}</p>}
                </div>
              </div>
            )}
          </div>

          <aside className="card mc-aside">
            {mc.isOpen ? (
              <>
                <h2 className="subtitle">{tr("Book your seat", "Réserver votre place")}</h2>
                <p className="small muted">{tr("Fill in the form to confirm your free registration.", "Remplissez le formulaire pour confirmer votre inscription gratuite.")}</p>
                <MasterclassForm masterclass={{ id: mc.id, title: mc.title, prerequisites: Array.isArray(mc.prerequisites) ? mc.prerequisites : [] }} />
              </>
            ) : (
              <>
                <p className="label label--red">{mc.isPast ? tr("Registration closed", "Inscriptions closes") : tr("Registration coming soon", "Inscriptions à venir")}</p>
                <p style={{ marginTop: 10 }}>
                  {mc.isPast
                    ? tr("This event has already taken place. Replays are published on YouTube.", "Cet événement a déjà eu lieu. Les replays sont publiés sur YouTube.")
                    : tr("Registration opens as soon as the previous event ends.", "Les inscriptions ouvrent dès la fin de l'événement précédent.")}
                </p>
                <Link href={localePath(lang, "/academy")} className="btn btn--sm">← {tr("Back to MLAcademy", "Retour à MLAcademy")}</Link>
              </>
            )}
          </aside>
        </div>
      </Section>
      <style>{`
        .mc-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 400px); gap: clamp(32px, 5vw, 64px); align-items: start; }
        .mc-aside { position: sticky; top: 88px; }
        .mc-speaker { display: flex; gap: 16px; align-items: center; margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--rule); }
        .mc-speaker img { border-radius: 50%; object-fit: cover; }
        @media (max-width: 900px) { .mc-grid { grid-template-columns: 1fr; } .mc-aside { position: static; } }
      `}</style>
    </>
  );
}
