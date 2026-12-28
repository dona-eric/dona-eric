import { ImageResponse } from "next/og";

const ink = "#1b1a16", paper = "#f7f5ef", red = "#c4401b", blue = "#2445c2", muted = "#77746b";
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Event card: /api/og?lang=fr&title=…&kicker=WEBINAIRE&when=Jeudi 14 janvier · 20:00 */
function eventCard({ fr, title, kicker, when }) {
  const t = clip(title, 110);
  const size = t.length > 70 ? 56 : t.length > 40 ? 68 : 82;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: paper, color: ink, padding: "64px 72px", fontFamily: "serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: red, fontFamily: "monospace", letterSpacing: 3 }}>
          <span>{clip(kicker || "MLACADEMY", 48).toUpperCase()}</span>
          <span style={{ fontSize: 34, fontStyle: "italic" }}>ψ</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: size, lineHeight: 1.06, letterSpacing: -1.5 }}>{t}</div>
          {when && <div style={{ fontSize: 34, marginTop: 26, color: blue, fontFamily: "sans-serif" }}>{clip(when, 70)}</div>}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: `2px solid ${ink}`, paddingTop: 20, fontSize: 24, fontFamily: "sans-serif", color: "#47453f" }}>
          <span>{fr ? "Dona Eric KOULODJI · inscription gratuite" : "Dona Eric KOULODJI · free registration"}</span>
          <span>donerick.vercel.app</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}

// Share card (Open Graph / Twitter), in the paper style. /api/og?lang=fr for French.
export function GET(request) {
  const params = new URL(request.url).searchParams;
  const fr = params.get("lang") === "fr";
  const title = params.get("title")?.trim();
  if (title) return eventCard({ fr, title, kicker: params.get("kicker")?.trim(), when: params.get("when")?.trim() });

  // A posterior-like curve drawn as an SVG path.
  const pts = Array.from({ length: 121 }, (_, i) => {
    const x = -4 + (i * 8) / 120;
    const y = Math.exp(-0.5 * ((x - 0.6) / 0.75) ** 2);
    return `${i ? "L" : "M"}${(i * 520) / 120} ${200 - y * 180}`;
  }).join("");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: paper, color: ink, padding: "64px 72px", fontFamily: "serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: muted, fontFamily: "monospace", letterSpacing: 2 }}>
          <span>{fr ? "DOCUMENT DE TRAVAIL · PORTFOLIO" : "WORKING PAPER · PORTFOLIO"}</span>
          <span style={{ color: red, fontSize: 34, fontStyle: "italic" }}>ψ</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
            <div style={{ fontSize: 76, lineHeight: 1.02, letterSpacing: -2 }}>Dona Eric KOULODJI</div>
            <div style={{ fontSize: 36, marginTop: 18, color: "#47453f", fontStyle: "italic" }}>
              {fr ? "Statisticien & AI Engineer" : "Statistician & AI Engineer"}
            </div>
          </div>
          <svg width="520" height="210" viewBox="0 0 520 210">
            <path d={`${pts}L520 200L0 200Z`} fill={blue} fillOpacity="0.14" />
            <path d={pts} stroke={blue} strokeWidth="4" fill="none" />
            <path d="M0 200H520" stroke={muted} strokeWidth="2" />
          </svg>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: `2px solid ${ink}`, paddingTop: 20, fontSize: 24, fontFamily: "sans-serif", color: "#47453f" }}>
          <span>{fr ? "Modélisation statistique · ML · agents LLM · MLOps" : "Statistical modelling · ML · LLM agents · MLOps"}</span>
          <span>donerick.vercel.app</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
