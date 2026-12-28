// Schematic statistical figures, rendered as SVG on the server.
// They illustrate the *kind* of problem each project solves; they carry no real results.

const W = 480;
const H = 300;
const PAD = { l: 36, r: 16, t: 20, b: 32 };

/* ── helpers ─────────────────────────────────────────────────── */
function rng(seedText) {
  let s = 2166136261;
  for (let i = 0; i < seedText.length; i++) s = Math.imul(s ^ seedText.charCodeAt(i), 16777619);
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
const gauss = (x, mu, sd) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
const normal = (r) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
const fmt = (n) => Math.round(n * 10) / 10;

function scale(d0, d1, r0, r1) {
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}
function line(points) {
  return points.map(([x, y], i) => `${i ? "L" : "M"}${fmt(x)} ${fmt(y)}`).join("");
}
function area(points, y0) {
  return `${line(points)}L${fmt(points.at(-1)[0])} ${fmt(y0)}L${fmt(points[0][0])} ${fmt(y0)}Z`;
}

function Axes({ w = W, h = H, xLabel, yLabel }) {
  return (
    <g>
      <path className="axis" d={`M${PAD.l} ${PAD.t}V${h - PAD.b}H${w - PAD.r}`} />
      {xLabel && <text x={w - PAD.r} y={h - 10} textAnchor="end">{xLabel}</text>}
      {yLabel && <text x={PAD.l} y={PAD.t - 6}>{yLabel}</text>}
    </g>
  );
}

function Svg({ children, w = W, h = H, title }) {
  return (
    <svg className="plot" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={title} preserveAspectRatio="xMidYMid meet">
      <title>{title}</title>
      {children}
    </svg>
  );
}

/* ── Fig. — prior × likelihood → posterior (home) ────────────── */
export function BayesPlot({ labels }) {
  const w = 960, h = 340;
  const prior = { mu: -1.1, sd: 1.5 };
  const lik = { mu: 1.4, sd: 0.85 };
  const pp = 1 / prior.sd ** 2, lp = 1 / lik.sd ** 2;
  const post = { mu: (prior.mu * pp + lik.mu * lp) / (pp + lp), sd: Math.sqrt(1 / (pp + lp)) };

  const x = scale(-5, 5, 40, w - 40);
  const peak = gauss(post.mu, post.mu, post.sd);
  const y = scale(0, peak * 1.12, h - 44, 24);
  const xs = Array.from({ length: 241 }, (_, i) => -5 + (i * 10) / 240);
  const curve = (d) => xs.map((v) => [x(v), y(gauss(v, d.mu, d.sd))]);
  const pPost = curve(post);

  return (
    <Svg w={w} h={h} title={labels.title}>
      {[-4, -2, 0, 2, 4].map((t) => (
        <g key={t}>
          <line className="tick" x1={x(t)} x2={x(t)} y1={h - 44} y2={h - 38} />
          <text x={x(t)} y={h - 20} textAnchor="middle">{t}</text>
        </g>
      ))}
      <path className="axis" d={`M40 ${h - 44}H${w - 40}`} />
      <text x={w - 40} y={h - 4} textAnchor="end">θ</text>

      <path className="f-blue fade" d={area(pPost, h - 44)} />
      <path className="c-ink c-dash draw" pathLength="1" d={line(curve(prior))} />
      <path className="c-red draw draw-2" pathLength="1" d={line(curve(lik))} />
      <path className="c-blue draw draw-3" pathLength="1" d={line(pPost)} style={{ strokeWidth: 2.5 }} />
      <line className="gridline fade" x1={x(post.mu)} x2={x(post.mu)} y1={y(peak)} y2={h - 44} />

      <g className="fade">
        <text className="ann" x={x(-4.6)} y={y(gauss(-1.1, prior.mu, prior.sd)) - 14}>{labels.prior}</text>
        <text className="ann ann-red" x={x(2.55)} y={y(gauss(2.3, lik.mu, lik.sd)) - 6}>{labels.likelihood}</text>
        <text className="ann ann-blue" x={x(post.mu) + 14} y={y(peak) + 6}>{labels.posterior}</text>
      </g>
    </Svg>
  );
}

/* ── Project figures ─────────────────────────────────────────── */
function Retrieval({ seed, t }) {
  const r = rng(seed);
  const x = scale(-3, 3, PAD.l, W - PAD.r), y = scale(-3, 3, H - PAD.b, PAD.t);
  const q = [0.6, 0.4];
  const pts = Array.from({ length: 70 }, () => [normal(r) * 1.2, normal(r) * 1.1]);
  const dist = (p) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const top = [...pts].sort((a, b) => dist(a) - dist(b)).slice(0, 5);
  const radius = dist(top.at(-1));
  return (
    <Svg title={t.title}>
      <Axes xLabel={t.x} yLabel={t.y} />
      {pts.map((p, i) => <circle key={i} className="dot-ink" cx={x(p[0])} cy={y(p[1])} r="3" opacity="0.55" />)}
      <circle cx={x(q[0])} cy={y(q[1])} r={(radius * (W - PAD.l - PAD.r)) / 6} className="c-blue c-dash" />
      {top.map((p, i) => (
        <g key={i}>
          <line x1={x(q[0])} y1={y(q[1])} x2={x(p[0])} y2={y(p[1])} className="c-blue" style={{ strokeWidth: 1 }} />
          <circle className="dot-blue" cx={x(p[0])} cy={y(p[1])} r="4.5" />
        </g>
      ))}
      <rect x={x(q[0]) - 6} y={y(q[1]) - 6} width="12" height="12" className="dot-red" transform={`rotate(45 ${x(q[0])} ${y(q[1])})`} />
      <text className="ann ann-red" x={x(q[0]) + 14} y={y(q[1]) - 12}>{t.query}</text>
      <text className="ann ann-blue" x={x(-2.7)} y={y(2.5)}>top-k</text>
    </Svg>
  );
}

function Confusion({ t }) {
  const cells = [
    [0.86, t.tp], [0.14, t.fn],
    [0.1, t.fp], [0.9, t.tn],
  ];
  const size = 104, ox = 150, oy = 46;
  return (
    <Svg title={t.title}>
      <text x={ox + size} y={oy - 14} textAnchor="middle">{t.predicted}</text>
      <text x={ox - 52} y={oy + size} textAnchor="middle" transform={`rotate(-90 ${ox - 52} ${oy + size})`}>{t.actual}</text>
      {cells.map(([v, label], i) => {
        const cx = ox + (i % 2) * size, cy = oy + Math.floor(i / 2) * size;
        const diag = i === 0 || i === 3;
        return (
          <g key={i}>
            <rect x={cx} y={cy} width={size - 4} height={size - 4} className={diag ? "dot-blue" : "dot-red"} opacity={0.12 + v * 0.7} />
            <text className="ann" x={cx + (size - 4) / 2} y={cy + size / 2 + 4} textAnchor="middle" style={{ fill: v > 0.5 ? "var(--paper)" : "var(--ink)" }}>{label}</text>
          </g>
        );
      })}
      <text x={ox + size / 2 - 2} y={oy + 2 * size + 16} textAnchor="middle">{t.real}</text>
      <text x={ox + size * 1.5 - 2} y={oy + 2 * size + 16} textAnchor="middle">{t.fake}</text>
    </Svg>
  );
}

function Shap({ t }) {
  const feats = t.features;
  const vals = [0.82, -0.61, 0.47, -0.33, 0.24, -0.12];
  const cx = 260, bw = 170, top = 28, rowH = 38;
  return (
    <Svg title={t.title}>
      <line className="axis" x1={cx} x2={cx} y1={top - 8} y2={top + feats.length * rowH} />
      {feats.map((f, i) => {
        const v = vals[i], len = Math.abs(v) * bw, yy = top + i * rowH;
        return (
          <g key={f}>
            <text x={cx - 12 - (v < 0 ? len : 0)} y={yy + 18} textAnchor="end" style={{ fill: "var(--ink-2)" }}>{f}</text>
            <rect x={v < 0 ? cx - len : cx} y={yy + 6} width={len} height={18} className={v > 0 ? "dot-red" : "dot-blue"} opacity="0.8" />
          </g>
        );
      })}
      <text x={cx + 8} y={H - 10}>{t.up}</text>
      <text x={cx - 8} y={H - 10} textAnchor="end">{t.down}</text>
    </Svg>
  );
}

function Load({ t }) {
  const weeks = [3, 3.6, 4.2, 2.8, 4.4, 5, 5.6, 3.4, 5.8, 6.4, 7, 4];
  const x = scale(0, weeks.length, PAD.l + 6, W - PAD.r), y = scale(0, 8, H - PAD.b, PAD.t);
  const bw = (W - PAD.l - PAD.r) / weeks.length - 8;
  const trend = weeks.map((_, i) => [x(i) + bw / 2, y(3 + i * 0.36)]);
  return (
    <Svg title={t.title}>
      <Axes xLabel={t.x} yLabel={t.y} />
      {weeks.map((v, i) => (
        <rect key={i} x={x(i)} y={y(v)} width={bw} height={y(0) - y(v)} className={(i + 1) % 4 === 0 ? "dot-red" : "dot-blue"} opacity={(i + 1) % 4 === 0 ? 0.55 : 0.75} />
      ))}
      <path className="c-ink c-dash" d={line(trend)} />
      <text className="ann ann-red" x={x(3) + bw / 2} y={y(5.3)} textAnchor="middle">{t.deload}</text>
    </Svg>
  );
}

function Series({ seed, t }) {
  const r = rng(seed);
  const n = 90, split = 70;
  const x = scale(0, n, PAD.l, W - PAD.r), y = scale(0, 140, H - PAD.b, PAD.t);
  const val = (i) => 62 + 26 * Math.sin(i / 7) + 10 * Math.sin(i / 2.3) + i * 0.15;
  const obs = Array.from({ length: split }, (_, i) => [x(i), y(val(i) + normal(r) * 7)]);
  const fc = Array.from({ length: n - split + 1 }, (_, k) => [x(split - 1 + k), y(val(split - 1 + k))]);
  const band = (sign) => fc.map(([px], k) => [px, y(val(split - 1 + k) + sign * (6 + k * 1.1))]);
  const upper = band(1), lower = band(-1).reverse();
  return (
    <Svg title={t.title}>
      <Axes xLabel={t.x} yLabel="AQI" />
      <line className="gridline" x1={PAD.l} x2={W - PAD.r} y1={y(100)} y2={y(100)} />
      <text x={PAD.l + 6} y={y(100) - 6}>{t.threshold}</text>
      <path className="f-blue" d={`${line(upper)}L${lower.map(([a, b]) => `${fmt(a)} ${fmt(b)}`).join("L")}Z`} />
      <path className="c-ink" d={line(obs)} />
      <path className="c-blue" d={line(fc)} />
      <line className="gridline" x1={x(split - 1)} x2={x(split - 1)} y1={PAD.t} y2={H - PAD.b} />
      <text className="ann ann-blue" x={x(split) + 4} y={PAD.t + 14}>{t.forecast}</text>
    </Svg>
  );
}

function Clusters({ seed, t }) {
  const r = rng(seed);
  const x = scale(-4, 4, PAD.l, W - PAD.r), y = scale(-3.2, 3.2, H - PAD.b, PAD.t);
  const centers = [[-2, 1.2, "dot-blue"], [1.8, 1.4, "dot-red"], [0.2, -1.6, "dot-ink"]];
  return (
    <Svg title={t.title}>
      <Axes xLabel="UMAP 1" yLabel="UMAP 2" />
      {centers.map(([cx, cy, cls], c) => (
        <g key={c}>
          {Array.from({ length: 34 }, (_, i) => (
            <circle key={i} className={cls} cx={x(cx + normal(r) * 0.6)} cy={y(cy + normal(r) * 0.5)} r="3.2" opacity="0.7" />
          ))}
          <text className={`ann ${c === 0 ? "ann-blue" : c === 1 ? "ann-red" : ""}`} x={x(cx) + 30} y={y(cy) - 34}>{t.topics[c]}</text>
        </g>
      ))}
    </Svg>
  );
}

function Drift({ t }) {
  const x = scale(-4, 6, PAD.l, W - PAD.r);
  const peak = gauss(0, 0, 1);
  const y = scale(0, peak * 1.15, H - PAD.b, PAD.t);
  const xs = Array.from({ length: 161 }, (_, i) => -4 + i / 16);
  const ref = xs.map((v) => [x(v), y(gauss(v, 0, 1))]);
  const cur = xs.map((v) => [x(v), y(gauss(v, 1.6, 1.25))]);
  return (
    <Svg title={t.title}>
      <Axes xLabel={t.x} yLabel={t.y} />
      <path className="f-blue" d={area(ref, H - PAD.b)} />
      <path className="f-red" d={area(cur, H - PAD.b)} />
      <path className="c-blue" d={line(ref)} />
      <path className="c-red" d={line(cur)} />
      <text className="ann ann-blue" x={x(-2.9)} y={y(0.2)}>{t.train}</text>
      <text className="ann ann-red" x={x(3.1)} y={y(0.17)}>{t.prod}</text>
      <text x={x(0.8)} y={PAD.t + 4} textAnchor="middle" style={{ fill: "var(--red)" }}>{t.alert}</text>
    </Svg>
  );
}

function Agent({ t }) {
  const nodes = [
    { id: "q", x: 60, y: 150, label: t.nodes[0] },
    { id: "plan", x: 190, y: 150, label: t.nodes[1], main: true },
    { id: "rag", x: 320, y: 70, label: t.nodes[2] },
    { id: "tool", x: 320, y: 230, label: t.nodes[3] },
    { id: "ans", x: 430, y: 150, label: t.nodes[4] },
  ];
  const at = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const edges = [["q", "plan"], ["plan", "rag"], ["plan", "tool"], ["rag", "ans"], ["tool", "ans"]];
  return (
    <Svg title={t.title}>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="var(--ink-3)" />
        </marker>
      </defs>
      {edges.map(([a, b]) => {
        const A = at[a], B = at[b];
        const ang = Math.atan2(B.y - A.y, B.x - A.x);
        return (
          <line key={a + b} x1={A.x + Math.cos(ang) * 30} y1={A.y + Math.sin(ang) * 30} x2={B.x - Math.cos(ang) * 32} y2={B.y - Math.sin(ang) * 32}
            className="c-ink" style={{ stroke: "var(--ink-3)" }} markerEnd="url(#arr)" />
        );
      })}
      <path d="M318 98 C 300 150, 300 150, 318 202" className="c-red c-dash" style={{ strokeWidth: 1.2 }} />
      {nodes.map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r="28" style={{ fill: n.main ? "var(--blue)" : "var(--paper)", stroke: n.main ? "var(--blue)" : "var(--ink-3)", strokeWidth: 1.4 }} />
          <text x={n.x} y={n.y + 46} textAnchor="middle" style={{ fill: "var(--ink-2)" }}>{n.label}</text>
        </g>
      ))}
      <text className="ann" x={190} y={156} textAnchor="middle" style={{ fill: "var(--paper)" }}>LLM</text>
    </Svg>
  );
}

const KINDS = { retrieval: Retrieval, confusion: Confusion, shap: Shap, load: Load, series: Series, clusters: Clusters, drift: Drift, agent: Agent };

/** Labels for every figure kind, in one language. */
export function figureText(tr) {
  return {
    retrieval: { title: tr("Nearest-neighbour retrieval in embedding space", "Recherche des plus proches voisins dans l'espace des embeddings"), x: tr("dim 1", "dim 1"), y: tr("dim 2", "dim 2"), query: tr("query", "requête") },
    confusion: { title: tr("Confusion matrix", "Matrice de confusion"), predicted: tr("predicted", "prédit"), actual: tr("actual", "réel"), tp: tr("hit", "vrai +"), fn: tr("miss", "faux −"), fp: tr("false alarm", "faux +"), tn: tr("correct", "vrai −"), real: tr("real", "vraie"), fake: tr("fake", "fausse") },
    shap: { title: tr("SHAP contributions to one credit decision", "Contributions SHAP à une décision de crédit"), features: tr("debt ratio|income|late payments|seniority|age|loan term", "taux d'endettement|revenu|retards|ancienneté|âge|durée du prêt").split("|"), up: tr("→ higher risk", "→ risque plus élevé"), down: tr("lower risk ←", "risque plus faible ←") },
    load: { title: tr("Weekly training load with deload weeks", "Charge d'entraînement hebdomadaire avec semaines de décharge"), x: tr("week", "semaine"), y: tr("load", "charge"), deload: tr("deload", "décharge") },
    series: { title: tr("Air-quality index: observations and forecast", "Indice de qualité de l'air : observations et prévision"), x: tr("days", "jours"), threshold: tr("unhealthy for sensitive groups", "malsain pour les personnes sensibles"), forecast: tr("forecast ± interval", "prévision ± intervalle") },
    clusters: { title: tr("Document embeddings grouped by topic", "Embeddings de documents regroupés par thème"), topics: tr("contracts|reports|regulation", "contrats|rapports|réglementation").split("|") },
    drift: { title: tr("Feature distribution: training vs. production", "Distribution d'une variable : entraînement vs production"), x: tr("feature value", "valeur de la variable"), y: tr("density", "densité"), train: tr("training", "entraînement"), prod: tr("production", "production"), alert: tr("drift detected", "dérive détectée") },
    agent: { title: tr("Agent graph: plan, retrieve, act, answer", "Graphe d'agent : planifier, chercher, agir, répondre"), nodes: tr("question|planner|retrieval|tools|answer", "question|planificateur|recherche|outils|réponse").split("|") },
  };
}

/** The schematic figure of a project. `labels` comes from figureText(tr)[project.figure]. */
export function ProjectPlot({ project, labels }) {
  const Kind = KINDS[project.figure];
  if (!Kind) return null;
  return <Kind seed={project.id} t={labels} />;
}
