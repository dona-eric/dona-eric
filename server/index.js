import "./env.js";
import express from "express";
import cors from "cors";
import dns from "dns";
// Contournement d'un bug réseau Node.js fréquent (IPv6 -> Notion)
dns.setDefaultResultOrder("ipv4first");
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { initDatabase } from "./database.js";
import registrationRoutes from "./routes/registrations.js";
import masterclassesRoutes from "./routes/masterclasses.js";
import postsRoutes from "./routes/posts.js";
import academyRoutes from "./routes/academy.js";
import chatRoutes from "./routes/chat.js";
import productsRoutes from "./routes/products.js";
import customersRoutes from "./routes/customers.js";
import reviewsRoutes from "./routes/reviews.js";
import { startReminderScheduler, runReminderTick } from "./reminderScheduler.js";
import { isPastEvent } from "../src/config/masterclasses.config.js";
import crypto from "crypto";
import {
  verifyTransport,
  sendTestEmail,
  sendAcademyConfirmationEmail,
  sendConfirmationEmail,
  sendAcademyMeetInvite,
  sendAcademySeatConfirmation,
} from "./emailService.js";
import { upcomingSlots, COHORT } from "./config/academy.js";
import {
  getEmailStats,
  getAcademyRegistrationsWithoutEmail,
  getRegistrationsWithoutEmail,
  logAcademyEmail,
  logEmail,
  getAcademyPipeline,
  getAcademyRegistrationById,
} from "./database.js";
import { getMasterclassById } from "./services/notionService.js";


const app = express();
const PORT = process.env.PORT || 3001;

// Nécessaire sur Render/Vercel pour récupérer la vraie IP du client derrière le proxy
app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://dona-eric.onrender.com",
    "https://donerick.vercel.app",
    process.env.FRONTEND_URL,
  ].filter(Boolean),
  methods: ["GET", "POST"],
  credentials: true,
}));
app.use(express.json());

// Limiteur de requêtes équilibré pour les formulaires d'inscription
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 tentatives max par IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Trop de tentatives d'inscription. Veuillez réessayer dans quelques minutes.", code: "TOO_MANY_REQUESTS" },
});

// Limiteur de requêtes pour le Chat AI
const chatLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 10 minutes
  max: 60, // 60 messages par IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Limite de messages atteinte. Veuillez repatienter quelques minutes.", code: "TOO_MANY_REQUESTS" },
});

// Limiteur pour la soumission d'avis étudiants
const reviewsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Trop de soumissions d'avis. Veuillez patienter avant d'en poster un nouveau.", code: "TOO_MANY_REQUESTS" },
});

app.use("/api/register", registrationLimiter);
app.use("/api/academy/register", registrationLimiter);
app.use("/api/reviews", reviewsLimiter);
app.use("/api/chat", chatLimiter);

// Admin: rate-limited (the token is long and random, this only blunts brute force)
app.use("/api/admin", rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Trop de requêtes admin. Réessayez plus tard.", code: "TOO_MANY_REQUESTS" },
}));

app.use("/api", registrationRoutes);
app.use("/api/masterclasses", masterclassesRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/academy", academyRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/customers", customersRoutes);
app.use("/api/reviews", reviewsRoutes);
app.get("/api/health", (_, res) => res.json({ status: "ok" }));


// ── Admin authentication ─────────────────────────────────────────
// Admin routes need ADMIN_TOKEN (Render env var), sent as the `x-admin-token` header
// or `?token=`. Without ADMIN_TOKEN configured, they are disabled.
function safeEqual(a, b) {
  const x = Buffer.from(String(a ?? ""));
  const y = Buffer.from(String(b ?? ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function isAdmin(req) {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) return false;
  return safeEqual(req.get("x-admin-token") || req.query.token, expected);
}
function requireAdmin(req, res, next) {
  if (!process.env.ADMIN_TOKEN) {
    return res.status(503).json({ error: "ADMIN_TOKEN non configuré sur le serveur." });
  }
  if (!isAdmin(req)) return res.status(401).json({ error: "Non autorisé." });
  return next();
}

// ── Route de test email (DEBUG) ──────────────────────────────────
// Public callers can only test the platform's own mailbox; a custom `to`
// requires the admin token (otherwise anyone could make the server send email).
app.get("/api/test-email", async (req, res) => {
  const from = process.env.EMAIL_FROM || "";
  const ownMailbox = process.env.EMAIL_USER || (from.match(/<([^>]+)>/)?.[1] ?? from).trim();
  const to = isAdmin(req) && req.query.to ? String(req.query.to) : ownMailbox;
  if (!to) return res.status(500).json({ success: false, error: "EMAIL_USER non configuré." });
  try {
    const info = await sendTestEmail(to);
    return res.json({
      success: true,
      message: "Email de test envoyé.",
      provider: info.provider,
      messageId: info.messageId,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      brevo: err.brevo,
      smtp: err.smtp,
      hint: "Vérifiez BREVO_API_KEY, l'expéditeur validé dans Brevo (EMAIL_FROM) et les IP autorisées Brevo.",
    });
  }
});

// ── Admin: état du pipeline email ────────────────────────────────
app.get("/api/admin/email-status", requireAdmin, async (req, res) => {
  try {
    const [transport, stats, pendingAcademy, pendingMc] = await Promise.all([
      verifyTransport(),
      getEmailStats(),
      getAcademyRegistrationsWithoutEmail(),
      getRegistrationsWithoutEmail(),
    ]);
    return res.json({
      transport,
      stats,
      withoutEmail: { academy: pendingAcademy.length, masterclass: pendingMc.length },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ── Admin: renvoyer les emails jamais reçus ──────────────────────
// POST /api/admin/resend-emails?dry=1 to preview. Masterclass confirmations are only
// re-sent for events that have not happened yet.
app.post("/api/admin/resend-emails", requireAdmin, async (req, res) => {
  const dry = req.query.dry === "1";
  const report = { academy: { sent: 0, failed: 0, pending: 0 }, masterclass: { sent: 0, failed: 0, pending: 0, skippedPast: 0 } };
  const pause = () => new Promise((r) => setTimeout(r, 300));
  try {
    const academy = await getAcademyRegistrationsWithoutEmail();
    report.academy.pending = academy.length;
    if (!dry) {
      for (const reg of academy) {
        try {
          const info = await sendAcademyConfirmationEmail(reg);
          await logAcademyEmail(Number(reg.id), reg.email, "sent", info?.provider, null);
          report.academy.sent++;
        } catch (err) {
          await logAcademyEmail(Number(reg.id), reg.email, "failed", null, err.message).catch(() => {});
          report.academy.failed++;
        }
        await pause();
      }
    }

    const mcRegs = await getRegistrationsWithoutEmail();
    const cache = new Map();
    for (const reg of mcRegs) {
      if (!cache.has(reg.masterclass_id)) cache.set(reg.masterclass_id, await getMasterclassById(reg.masterclass_id));
      const mc = cache.get(reg.masterclass_id);
      const upcoming = mc && mc.startsAt && !isPastEvent(mc);
      if (!upcoming) { report.masterclass.skippedPast++; continue; }
      report.masterclass.pending++;
      if (dry) continue;
      try {
        await sendConfirmationEmail(reg, mc);
        await logEmail(Number(reg.id), reg.email, "sent", null);
        report.masterclass.sent++;
      } catch (err) {
        await logEmail(Number(reg.id), reg.email, "failed", err.message).catch(() => {});
        report.masterclass.failed++;
      }
      await pause();
    }
    return res.json({ dry, report });
  } catch (err) {
    return res.status(500).json({ error: err.message, report });
  }
});

// ── Admin MLAcademy : pipeline des 3 emails ─────────────────────
// GET  /api/admin/academy/registrations          → chaque inscrit + statut bienvenue / invitation / place
// POST /api/admin/academy/send-invites[?dry=1]   → invitations aux inscrits qui n'en ont pas encore reçu
// POST /api/admin/academy/:id/confirm-seat       → email de confirmation de place
//      body (optionnel) : { "paymentInstructions": "...", "discount": "30 %" } ; ?force=1 pour renvoyer
app.get("/api/admin/academy/registrations", requireAdmin, async (req, res) => {
  try {
    const rows = await getAcademyPipeline();
    return res.json({
      cohort: { name: COHORT.name, seats: COHORT.seats, deadline: COHORT.registrationDeadline, start: COHORT.startDate },
      upcomingSlots: upcomingSlots().map((s) => ({ id: s.id, label: s.label, time: s.time })),
      count: rows.length,
      registrations: rows,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/academy/send-invites", requireAdmin, async (req, res) => {
  const dry = req.query.dry === "1";
  const slots = upcomingSlots();
  if (!slots.length) {
    return res.status(400).json({ error: "Aucun créneau à venir avec un lien Meet (config/academy.js, ACADEMY_MEET_URL)." });
  }
  try {
    const targets = (await getAcademyPipeline()).filter((r) => r.welcome === "sent" && r.invite !== "meet_invite_sent");
    const report = { dry, slots: slots.map((s) => `${s.label} ${s.time}`), pending: targets.length, sent: 0, failed: 0 };
    if (!dry) {
      for (const r of targets) {
        try {
          const info = await sendAcademyMeetInvite(r, slots);
          await logAcademyEmail(Number(r.id), r.email, "meet_invite_sent", info?.provider, slots.map((s) => s.id).join(","));
          report.sent++;
        } catch (err) {
          await logAcademyEmail(Number(r.id), r.email, "meet_invite_failed", null, err.message).catch(() => {});
          report.failed++;
        }
        await new Promise((r2) => setTimeout(r2, 300));
      }
    }
    return res.json(report);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/academy/:id/confirm-seat", requireAdmin, async (req, res) => {
  try {
    const reg = await getAcademyRegistrationById(Number(req.params.id));
    if (!reg) return res.status(404).json({ error: "Inscrit introuvable." });
    const pipeline = (await getAcademyPipeline()).find((r) => Number(r.id) === Number(reg.id));
    if (pipeline?.seat === "seat_sent" && req.query.force !== "1") {
      return res.status(409).json({ error: "Confirmation déjà envoyée (ajoutez ?force=1 pour renvoyer)." });
    }
    const opts = {
      paymentInstructions: typeof req.body?.paymentInstructions === "string" ? req.body.paymentInstructions.slice(0, 1500) : undefined,
      discount: typeof req.body?.discount === "string" ? req.body.discount.slice(0, 40) : undefined,
    };
    try {
      const info = await sendAcademySeatConfirmation(reg, opts);
      await logAcademyEmail(Number(reg.id), reg.email, "seat_sent", info?.provider, null);
      return res.json({ success: true, to: reg.email, provider: info?.provider, messageId: info?.messageId });
    } catch (err) {
      await logAcademyEmail(Number(reg.id), reg.email, "seat_failed", null, err.message).catch(() => {});
      return res.status(502).json({ success: false, error: err.message });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ── Route de déclenchement de rappels (pour cron externe) ───────
// Call it every 5–10 minutes (cron-job.org…): it wakes the Render instance and sends
// the reminders that are due. Idempotent, so extra calls never send duplicates.
// If CRON_SECRET is set, the caller must send it (`x-cron-secret` header or `?secret=`).
// The legacy `/:type` form still works; the type is ignored.
async function remindersHandler(req, res) {
  if (process.env.CRON_SECRET && !safeEqual(req.get("x-cron-secret") || req.query.secret, process.env.CRON_SECRET)) {
    return res.status(401).json({ error: "Non autorisé." });
  }
  // Answer at once: sending can take longer than the cron service waits.
  runReminderTick().catch((err) => console.error("Rappels (cron externe):", err));
  return res.status(202).json({ accepted: true });
}
app.get("/api/send-reminders", remindersHandler);
app.get("/api/send-reminders/:type", remindersHandler);

app.listen(PORT, async () => {
  await initDatabase();
  await verifyTransport(); // Vérifie le SMTP dès le démarrage
  startReminderScheduler();
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
});