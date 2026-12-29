import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Section from "./Section";
import MasterclassForm from "./MasterclassForm";
import CopyButton from "./CopyButton";
import { getEvent } from "@/lib/content";
import { calendarLink, durationMs, eventPath, formatDate } from "@/config/masterclasses.config";
import { alternates, localePath, makeT } from "@/lib/i18n";
import { PORTRAIT, SITE_URL } from "@/lib/site";

const typeName = (mc, t) => (mc.type === "webinaire" ? t("Webinaire") : "Masterclass");
const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** "Thursday 14 January 2027 · 20:00 (Cotonou)" */
function whenLabel(mc, lang) {
  if (!mc.date) return "";
  return `${capitalize(formatDate(mc.date, lang))}${mc.time ? ` · ${mc.time} (Cotonou)` : ""}`;
}

/**
 * Loads the event behind a URL and sends visitors to its canonical address:
 * /webinars/<slug> for webinars, /masterclass/<slug> for masterclasses.
 * Old links (/masterclass/<notion-id>) keep working through this redirect.
 */
export async function resolveEvent(lang, segment, key) {
  const mc = await getEvent(decodeURIComponent(key));
  if (!mc) notFound();
  const canonical = eventPath(mc);
  if (canonical !== `/${segment}/${decodeURIComponent(key)}`) redirect(localePath(lang, canonical));
  return mc;
}

export async function eventMetadata(lang, key) {
  const mc = await getEvent(decodeURIComponent(key));
  if (!mc) return {};
  const { t } = makeT(lang);
  const path = eventPath(mc);
  const title = `${mc.title} — MLAcademy`;
  const description = mc.subtitle || mc.description || t("Session en direct gratuite par MLAcademy.");
  const og = `/api/og?${new URLSearchParams({ lang, title: mc.title, kicker: `${typeName(mc, t)} · MLAcademy`, when: whenLabel(mc, lang) })}`;
  return {
    title,
    description,
    alternates: alternates(lang, path),
    openGraph: { title, description, url: localePath(lang, path), type: "website", images: [{ url: og, width: 1200, height: 630, alt: mc.title }] },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

export default function EventPage({ lang, mc }) {
  const { t } = makeT(lang);
  const path = eventPath(mc);
  const url = `${SITE_URL}${localePath(lang, path)}`;
  const objectives = Array.isArray(mc.objectives) ? mc.objectives : [];
  const program = Array.isArray(mc.program) ? mc.program : [];
  const seats = Number(mc.seats) || 0;
  const left = seats > 0 ? Math.max(0, seats - (Number(mc.registrantsCount) || 0)) : null;
  const isFull = mc.isFull || left === 0;
  const isWebinar = mc.type === "webinaire";
  // Older API versions default to a photo that no longer exists.
  const avatar = !mc.speaker?.avatar || mc.speaker.avatar === "/eric.jpg" ? PORTRAIT : mc.speaker.avatar;
  const listPath = isWebinar ? "/webinars" : "/academy#masterclasses";
  const calendar = !mc.isPast && !mc.isCancelled ? calendarLink(mc, { url }) : null;

  const status = mc.isCancelled
    ? { cls: "status--wip", text: t("Annulé") }
    : mc.isPast
      ? { cls: "", text: t("Terminé") }
      : !mc.startsAt
        ? { cls: "status--wip", text: t("Date à venir") }
        : isFull
          ? { cls: "status--wip", text: t("Complet") }
        : { cls: "status--live", text: t("Inscriptions ouvertes") };

  // Why the form is not shown, when it is not.
  const closed = mc.isCancelled
    ? { label: t("Événement annulé"), text: t("Cette session n'aura pas lieu. Consultez les autres sessions à venir.") }
    : mc.isPast
      ? { label: t("Inscriptions closes"), text: t("Cet événement a déjà eu lieu. Les replays sont publiés sur YouTube.") }
      : !mc.startsAt
        ? { label: t("Inscriptions bientôt ouvertes"), text: t("La date sera annoncée très bientôt.") }
        : { label: t("Événement complet"), text: t("Toutes les places sont prises. Consultez les autres sessions à venir.") };

  const start = mc.startsAt ? new Date(mc.startsAt) : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: mc.title,
    description: mc.subtitle || mc.description,
    url,
    ...(start ? { startDate: start.toISOString(), endDate: new Date(start.getTime() + durationMs(mc.duration)).toISOString() } : {}),
    eventStatus: mc.isCancelled ? "https://schema.org/EventCancelled" : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: { "@type": "VirtualLocation", url },
    isAccessibleForFree: /gratuit|free/i.test(mc.price || "Gratuit"),
    inLanguage: "fr",
    organizer: { "@type": "Organization", name: "MLAcademy", url: `${SITE_URL}/academy` },
    ...(mc.speaker?.name ? { performer: { "@type": "Person", name: mc.speaker.name } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="wrap page-head">
        <nav className="crumbs" aria-label={t("Fil d'Ariane")}>
          <Link href={localePath(lang, "/academy")}>MLAcademy</Link><span aria-hidden="true">/</span>
          <Link href={localePath(lang, listPath)}>{isWebinar ? t("Webinaires") : "Masterclasses"}</Link>
        </nav>
        <p className="label ev-kicker">
          <span className={`status ${status.cls}`}>{status.text}</span>
          <span>{[typeName(mc, t), mc.theme, mc.format].filter(Boolean).join(" · ")}</span>
        </p>
        <h1 className={`display${(mc.title || "").length > 60 ? " ev-title--long" : ""}`} style={{ maxWidth: "22ch" }}>{mc.title}</h1>
        {mc.subtitle && <p className="lead">{mc.subtitle}</p>}
        <dl className="pj-meta">
          <div><dt className="label">Date</dt><dd className="sans">{mc.date ? capitalize(formatDate(mc.date, lang)) : t("À venir", { context: "date" })}</dd></div>
          {mc.time && <div><dt className="label">{t("Heure")}</dt><dd className="sans">{mc.time} <span className="muted small">{t("Cotonou, UTC+1")}</span></dd></div>}
          {mc.duration && <div><dt className="label">{t("Durée")}</dt><dd className="sans">{mc.duration}</dd></div>}
          <div>
            <dt className="label">{t("Places")}</dt>
            <dd className="sans">
              {mc.price || t("Gratuit")}
              {left !== null && !mc.isPast && <span className="muted small"> · {isFull ? t("complet") : t("{left} restantes", { left })}</span>}
            </dd>
          </div>
        </dl>
        <div className="ev-actions">
          {mc.isOpen && !isFull && <a href="#inscription" className="btn btn--sm btn--ink">{t("Réserver ma place")} <span className="arrow">→</span></a>}
          {calendar && <a href={calendar} target="_blank" rel="noopener noreferrer" className="btn btn--sm">{t("Ajouter à l'agenda")} ↗</a>}
          <CopyButton text={url} label={t("Copier le lien")} done={t("Lien copié")} />
        </div>
      </header>

      <Section num={1} name={t("Session")} id="about" flush>
        <div className="mc-grid">
          <div>
            {mc.description && <p className="measure ev-desc">{mc.description}</p>}
            {objectives.length > 0 && (
              <>
                <h2 className="subtitle" style={{ margin: "36px 0 14px" }}>{t("Ce que vous allez apprendre")}</h2>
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
                <img src={avatar} alt={mc.speaker.name} width="64" height="64" loading="lazy" />
                <div>
                  <p className="label">{t("Intervenant")}</p>
                  <p style={{ margin: 0 }}><b>{mc.speaker.name}</b></p>
                  {mc.speaker.title && <p className="small muted" style={{ margin: 0 }}>{mc.speaker.title}</p>}
                </div>
              </div>
            )}
          </div>

          <aside className="card mc-aside" id="inscription">
            {mc.isOpen && !isFull ? (
              <>
                <h2 className="subtitle">{t("Réserver votre place")}</h2>
                <p className="small muted">
                  {t("Inscription gratuite. Le lien d'accès vous est envoyé par email, avec un rappel la veille, 1 h avant et au démarrage.")}
                </p>
                <MasterclassForm masterclass={{ id: mc.id, title: mc.title, prerequisites: Array.isArray(mc.prerequisites) ? mc.prerequisites : [] }} />
              </>
            ) : (
              <>
                <p className="label label--red">{closed.label}</p>
                <p style={{ marginTop: 10 }}>{closed.text}</p>
                <Link href={localePath(lang, "/webinars")} className="btn btn--sm">{t("Sessions à venir")} →</Link>
              </>
            )}
          </aside>
        </div>
      </Section>
      <style>{`
        .ev-title--long { font-size: clamp(2rem, 4vw, 3.3rem); }
        .ev-kicker { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 18px; }
        .ev-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
        .ev-desc { font-size: 1.2rem; white-space: pre-line; }
        .mc-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 400px); gap: clamp(32px, 5vw, 64px); align-items: start; }
        .mc-aside { position: sticky; top: 88px; scroll-margin-top: 88px; }
        .mc-speaker { display: flex; gap: 16px; align-items: center; margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--rule); }
        .mc-speaker img { border-radius: 50%; object-fit: cover; }
        @media (max-width: 900px) { .mc-grid { grid-template-columns: 1fr; } .mc-aside { position: static; } }
      `}</style>
    </>
  );
}
