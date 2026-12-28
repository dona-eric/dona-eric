import { notFound } from "next/navigation";
import Script from "next/script";
import { Newsreader, Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import { LangProvider } from "@/components/LangProvider";
import { hasLocale, localeParams, makeT, alternates } from "@/lib/i18n";
import { SITE_URL, AUTHOR, GTM_ID, ROLE } from "@/lib/site";
import "../globals.css";

const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-mono", display: "swap" });

export const generateStaticParams = localeParams;
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { tr, tx } = makeT(lang);
  const title = `${AUTHOR} — ${tx(ROLE)}`;
  const description = tr(
    "Statistician & AI Engineer at Becotrac (Re) Assurances. Statistical modelling, machine learning, LLM agents and MLOps: deployed projects, public code and CV.",
    "Statisticien & AI Engineer chez Becotrac (Re) Assurances. Modélisation statistique, machine learning, agents LLM et MLOps : projets déployés, code public et CV."
  );
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s — ${AUTHOR}` },
    description,
    authors: [{ name: AUTHOR, url: SITE_URL }],
    alternates: alternates(lang, "/"),
    verification: { google: "p0JA5FWsWzp57SXgiZi3YAp89LKLKcpNfJ4uViX8mAY" },
    openGraph: {
      type: "website",
      siteName: AUTHOR,
      locale: lang === "fr" ? "fr_FR" : "en_US",
      title,
      description,
      images: [{ url: `/api/og?lang=${lang}`, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", site: "@EricSchrodinger", title, description, images: [`/api/og?lang=${lang}`] },
  };
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5ef" },
    { media: "(prefers-color-scheme: dark)", color: "#13130f" },
  ],
};

// Runs before paint: applies the saved theme (or the system one) without a flash.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})()`;

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { tr } = makeT(lang);

  return (
    <html lang={lang} className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
        <noscript>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="GTM" />
        </noscript>
        <LangProvider lang={lang}>
          <a className="skip" href="#content">{tr("Skip to content", "Aller au contenu")}</a>
          <Header lang={lang} />
          <main id="content">{children}</main>
          <Footer lang={lang} />
          <ChatWidget />
        </LangProvider>
        <Analytics />
      </body>
    </html>
  );
}
