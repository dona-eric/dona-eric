import { createHash } from "node:crypto";
import Section from "@/components/Section";
import ContactForm from "@/components/ContactForm";
import { SOCIALS } from "@/data/profile";
import { alternates, makeT } from "@/lib/i18n";
import { EMAIL } from "@/lib/site";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  return {
    title: "Contact",
    description: tr(
      "Contact Dona Eric KOULODJI about a data science or machine learning opportunity, a collaboration or an AI assignment. Reply within 24 hours.",
      "Contactez Dona Eric KOULODJI pour une opportunité en data science ou machine learning, une collaboration ou une mission IA. Réponse sous 24 heures."
    ),
    alternates: alternates(lang, "/contact"),
  };
}

export default async function Contact({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  const hash = createHash("sha256").update(EMAIL.trim().toLowerCase()).digest("hex");
  const qr = `https://gravatar.com/${hash}.qr?type=gravatar&version=3&s=240`;

  return (
    <>
      <header className="wrap page-head">
        <p className="label">§ {tr("Correspondence", "Correspondance")} · {tr("reply within 24h", "réponse sous 24h")}</p>
        <h1 className="display">{tr("Let's talk.", "Parlons-en.")}</h1>
        <p className="lead">
          {tr("A data or ML opportunity, a collaboration or an AI assignment? Describe the problem and I will come back to you with a first approach.",
            "Une opportunité data ou ML, une collaboration ou une mission IA ? Décrivez le problème : je reviens vers vous avec une première approche.")}
        </p>
      </header>

      <Section num={1} name={tr("Write", "Écrire")} id="form" flush>
        <div className="ct-grid">
          <ContactForm />
          <aside>
            <p className="label" style={{ marginBottom: 14 }}>{tr("Direct channels", "Canaux directs")}</p>
            <ol className="refs">
              {SOCIALS.map((s, i) => (
                <li key={s.label}>
                  <span className="ref-n">[{i + 1}]</span>
                  <span>{s.label}. <a href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{s.value}</a></span>
                </li>
              ))}
            </ol>
            <figure className="fig" style={{ marginTop: 32, maxWidth: 200 }}>
              <div className="fig-frame" style={{ padding: 12, background: "#fff" }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- external QR image */}
                <img src={qr} alt={tr("QR code to the Gravatar profile", "QR code vers le profil Gravatar")} width="176" height="176" loading="lazy" />
              </div>
              <figcaption className="fig-cap"><b>Fig. 1.</b> {tr("Scan to save my contact.", "Scannez pour enregistrer mon contact.")}</figcaption>
            </figure>
          </aside>
        </div>
      </Section>
      <style>{`
        .ct-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: clamp(32px, 6vw, 80px); align-items: start; }
        @media (max-width: 900px) { .ct-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
