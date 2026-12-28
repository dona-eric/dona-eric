import Image from "next/image";
import Section from "@/components/Section";
import { getMasterclasses, getPosts, getProducts } from "@/lib/content";
import { sanitizeHtml, stripTags } from "@/lib/sanitize";
import { alternates, dateLocale, makeT } from "@/lib/i18n";

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  return {
    title: tr("Writing, books & events", "Écrits, livres & événements"),
    description: tr(
      "Articles on RAG, machine learning and data architecture, digital books and past MLAcademy events by Dona Eric KOULODJI.",
      "Articles sur le RAG, le machine learning et l'architecture de données, livres numériques et événements MLAcademy passés de Dona Eric KOULODJI."
    ),
    alternates: alternates(lang, "/blog"),
  };
}

const year = (ts) => new Date((ts > 1e12 ? ts : ts * 1000)).getFullYear();

export default async function Blog({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  const [posts, products, events] = await Promise.all([getPosts(), getProducts(), getMasterclasses()]);
  const past = events.filter((e) => e.isPast);
  const sorted = [...posts].sort((a, b) => (b.pub_date || 0) - (a.pub_date || 0));

  return (
    <>
      <header className="wrap page-head">
        <p className="label">§ {tr("Writing", "Écrits")}</p>
        <h1 className="display">{tr("Writing, books & events.", "Écrits, livres & événements.")}</h1>
        <p className="lead">
          {tr("Articles on RAG systems, machine learning and data architecture, published on Medium; digital books; and what happened at past MLAcademy events.",
            "Des articles sur les systèmes RAG, le machine learning et l'architecture de données, publiés sur Medium ; des livres numériques ; et le bilan des événements MLAcademy passés.")}
        </p>
      </header>

      <Section num={1} name={tr("Bibliography", "Bibliographie")} id="articles" flush>
        <ol className="bib">
          {sorted.map((p, i) => (
            <li key={p.id || p.url}>
              <span className="ref-n num">[{i + 1}]</span>
              <div>
                <p className="bib-entry">
                  Koulodji, D. E. ({p.pub_date ? year(p.pub_date) : "n.d."}).{" "}
                  <a href={p.url} target="_blank" rel="noopener noreferrer"><cite>{p.title}</cite></a>. Medium.
                </p>
                {p.excerpt && <p className="bib-abs">{stripTags(p.excerpt)}</p>}
                {p.tags?.length > 0 && <ul className="kw-list">{p.tags.slice(0, 4).map((t) => <li key={t}>{t}</li>)}</ul>}
              </div>
            </li>
          ))}
        </ol>
        <p style={{ marginTop: 32 }}>
          <a href="https://medium.com/@koulodjiric" target="_blank" rel="noopener noreferrer" className="link-arrow">{tr("All articles on Medium", "Tous les articles sur Medium")} ↗</a>
        </p>
      </Section>

      <Section num={2} name={tr("Books & products", "Livres & produits")} id="books">
        {products.length ? (
          <div className="bk-grid">
            {products.map((p) => {
              const img = p.pictures?.thumbnail || p.pictures?.cover;
              const free = p.is_free || p.pricing?.type === "free";
              const price = free ? tr("Free", "Gratuit") : p.pricing?.current_price?.formatted;
              const was = p.pricing?.price?.formatted;
              const url = p.buy_url || p.url || `https://cykrhzat.mychariow.shop/${p.slug}`;
              return (
                <article key={p.id} className="bk">
                  {img && (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="bk-cover fig-frame" tabIndex={-1} aria-hidden="true">
                      <Image src={img} alt="" width={600} height={600} sizes="(max-width: 700px) 100vw, 280px" />
                    </a>
                  )}
                  <div>
                    {p.category?.label && <p className="label">{p.category.label}</p>}
                    <h3 className="subtitle" style={{ margin: "6px 0 10px" }}>
                      <a href={url} target="_blank" rel="noopener noreferrer">{p.name}</a>
                    </h3>
                    <p className="small muted">{stripTags(p.description)}</p>
                    <p className="sans">
                      {price && <b>{price}</b>} {was && !free && <s className="muted small">{was}</s>}
                    </p>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn--sm">{tr("Get it", "L'obtenir")} ↗</a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="empty">{tr("No products available yet.", "Aucun produit disponible pour le moment.")}</p>
        )}
      </Section>

      {past.length > 0 && (
        <Section num={3} name={tr("Past events", "Événements passés")} id="events">
          <h2 className="title">{tr("What happened at our events.", "Le bilan de nos événements.")}</h2>
          <div>
            {past.map((e) => (
              <details key={e.id} className="qa">
                <summary>
                  <span>
                    {e.title}
                    <span className="muted small sans" style={{ display: "block", marginTop: 4 }}>
                      {e.date && new Date(e.date).toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" })}
                      {e.registrantsCount ? ` · ${e.registrantsCount} ${tr("participants", "participants")}` : ""}
                    </span>
                  </span>
                </summary>
                <div className="qa-body">
                  {e.storytelling ? (
                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(e.storytelling) }} />
                  ) : (
                    <p>{e.subtitle || e.description}</p>
                  )}
                  <p className="small muted">{tr("Presented by", "Présenté par")} {e.speaker?.name || "DTech-Africa"}</p>
                </div>
              </details>
            ))}
          </div>
        </Section>
      )}

      <style>{`
        .bib { list-style: none; padding: 0; margin: 0; display: grid; gap: 26px; max-width: 76ch; }
        .bib > li { display: grid; grid-template-columns: 44px 1fr; }
        .bib .ref-n { color: var(--ink-3); font-size: 0.82rem; padding-top: 4px; }
        .bib-entry { margin: 0 0 6px; }
        .bib-entry a { text-decoration: none; }
        .bib-entry a:hover cite { text-decoration: underline; }
        .bib-entry cite { font-style: italic; }
        .bib-abs { font-size: 1rem; color: var(--ink-2); margin: 0 0 8px; }
        .bk-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr)); gap: 40px; }
        .bk { display: grid; grid-template-columns: 140px 1fr; gap: 22px; align-items: start; }
        .bk-cover { display: block; aspect-ratio: 1; padding: 0; }
        .bk-cover img { width: 100%; height: 100%; object-fit: cover; }
        @media (max-width: 520px) { .bk { grid-template-columns: 1fr; } .bk-cover { max-width: 200px; } }
      `}</style>
    </>
  );
}
