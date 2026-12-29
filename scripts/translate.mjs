#!/usr/bin/env node
// Fills src/i18n/en.json with English translations of the site's French copy.
//
//   npm run translate              translate the missing texts with Gemini
//   npm run translate -- --prune   also remove the translations no longer used
//   npm run i18n:check             list missing/unused texts without calling Gemini (exit 1 if missing)
//
// Texts are found in t("…") and msg("…") calls under src/. Needs GEMINI_API_KEY in the
// environment or in .env.local (GEMINI_MODEL is optional). Review the diff of en.json
// before committing: you can fix any translation by hand, the script never overwrites one.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DICT = path.join(ROOT, "src/i18n/en.json");
const SKIP = new Set(["src/lib/i18n.js"]);
const BATCH = 60;
const args = new Set(process.argv.slice(2));

// Same key format as msgKey() in src/lib/i18n.js.
const msgKey = (text, context) => (context ? `${text} [${context}]` : text);

// ── 1. Collect the French texts ────────────────────────────────────
const STR = String.raw`"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\x60(?:[^\x60\\$]|\\.)*\x60`;
const CALL = new RegExp(String.raw`\b(t|msg)\(\s*(${STR})(\s*,\s*(?:\{[^}]*\}|${STR}))?`, "g");
const CONTEXT_T = new RegExp(String.raw`\bcontext:\s*(${STR})`);
const unquote = (lit) => {
  const body = lit.slice(1, -1);
  if (lit[0] === '"') return JSON.parse(lit);
  return JSON.parse(`"${body.replace(/\\'/g, "'").replace(/\\`/g, "`").replace(/"/g, '\\"')}"`);
};

function sourceFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) sourceFiles(p, out);
    else if (/\.(js|jsx|mjs|ts|tsx)$/.test(e.name)) out.push(p);
  }
  return out;
}

const used = new Map(); // key -> { text, context, where }
for (const file of sourceFiles(path.join(ROOT, "src"))) {
  const rel = path.relative(ROOT, file);
  if (SKIP.has(rel)) continue;
  const code = fs.readFileSync(file, "utf8");
  for (const m of code.matchAll(CALL)) {
    const [, fn, lit, rest = ""] = m;
    const text = unquote(lit);
    let context;
    if (fn === "t") {
      const c = rest.match(CONTEXT_T);
      if (c) context = unquote(c[1]);
    } else if (/^\s*,\s*["'\x60]/.test(rest)) {
      context = unquote(rest.replace(/^\s*,\s*/, ""));
    }
    const key = msgKey(text, context);
    if (!used.has(key)) used.set(key, { text, context, where: `${rel}:${code.slice(0, m.index).split("\n").length}` });
  }
}

const dict = fs.existsSync(DICT) ? JSON.parse(fs.readFileSync(DICT, "utf8")) : {};
const missing = [...used.keys()].filter((k) => !(k in dict));
const unused = Object.keys(dict).filter((k) => !used.has(k));

console.log(`${used.size} texts in the code · ${missing.length} missing · ${unused.length} unused`);
for (const k of missing) console.log(`  + ${JSON.stringify(k)}  (${used.get(k).where})`);
if (unused.length && !args.has("--prune")) {
  console.log(`  ${unused.length} unused translations (run with --prune to remove them):`);
  for (const k of unused) console.log(`  - ${JSON.stringify(k)}`);
}

if (args.has("--check")) process.exit(missing.length ? 1 : 0);

// ── 2. Translate the missing ones ──────────────────────────────────
function readEnv(name) {
  if (process.env[name]) return process.env[name];
  for (const f of [".env.local", ".env", "server/.env"]) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    const line = fs.readFileSync(p, "utf8").split(/\r?\n/).find((l) => l.trim().startsWith(`${name}=`));
    if (line) return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
  }
  return undefined;
}

const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

async function translateBatch(items, apiKey, model) {
  const prompt = [
    "You translate the French copy of a personal portfolio website into natural, concise English.",
    "The site belongs to a statistician and AI engineer from Benin who also teaches data science (MLAcademy).",
    "Rules:",
    "- Keep every {placeholder} exactly as written.",
    "- Keep product, brand, company and technology names unchanged (e.g. MLAcademy, Becotrac, RAG, PyTorch).",
    "- Keep the punctuation style and capitalisation pattern of the source (labels stay short, sentences stay sentences).",
    "- Use French spacing rules only in French: no space before ? ! : in English.",
    "- `context` (when given) tells you where the text appears; do not translate it.",
    "Answer with a JSON object mapping each `id` to its English translation, and nothing else.",
    "",
    JSON.stringify(items.map((it, i) => ({ id: String(i), fr: it.text, ...(it.context ? { context: it.context } : {}) }))),
  ].join("\n");

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ?? "";
  return JSON.parse(text);
}

let added = 0;
if (missing.length) {
  const apiKey = readEnv("GEMINI_API_KEY");
  if (!apiKey) {
    console.error("\nGEMINI_API_KEY is not set: add it to .env.local, or translate by hand in src/i18n/en.json.");
    process.exit(1);
  }
  const model = readEnv("GEMINI_MODEL") || "gemini-3.8-flash";
  for (let i = 0; i < missing.length; i += BATCH) {
    const keys = missing.slice(i, i + BATCH);
    const items = keys.map((k) => used.get(k));
    const out = await translateBatch(items, apiKey, model);
    keys.forEach((k, j) => {
      const en = out[String(j)];
      if (typeof en !== "string" || !en.trim()) return console.warn(`  ! no translation for ${JSON.stringify(k)}`);
      if (placeholders(en) !== placeholders(items[j].text)) {
        return console.warn(`  ! placeholders differ, skipped: ${JSON.stringify(k)} -> ${JSON.stringify(en)}`);
      }
      dict[k] = en.trim();
      added++;
      console.log(`  ✓ ${JSON.stringify(k)} -> ${JSON.stringify(dict[k])}`);
    });
  }
}

// ── 3. Write en.json (sorted, so diffs stay readable) ──────────────
if (args.has("--prune")) for (const k of unused) delete dict[k];
if (added || (args.has("--prune") && unused.length)) {
  const sorted = Object.keys(dict)
    .sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0))
    .reduce((o, k) => ((o[k] = dict[k]), o), {});
  fs.writeFileSync(DICT, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(`\nsrc/i18n/en.json updated: ${added} added${args.has("--prune") ? `, ${unused.length} removed` : ""}. Review the diff before committing.`);
} else if (!missing.length) {
  console.log("Nothing to translate.");
}
