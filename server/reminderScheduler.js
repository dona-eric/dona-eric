import "./env.js";
import cron from "node-cron";
import { getRegistrantsByMasterclass, getReminderLog, recordReminder } from "./database.js";
import { getMasterclasses } from "./services/notionService.js";
import { generateReminderHTML, generateReminderText } from "./templates/reminderEmail.js";
import { sendEmail } from "./emailService.js";
import { eventStart, isCancelled, localParts } from "../src/config/masterclasses.config.js";

const MIN = 60 * 1000;

/**
 * Reminders, relative to each event's own start time.
 * A reminder goes out once its window opens; a tick that runs late (server asleep,
 * external cron delayed) still sends it as long as the window is open.
 * `minAge`: no reminder to someone who registered only moments ago (they just got
 * the confirmation email).
 */
export const REMINDERS = [
  { kind: "day_before", from: -24 * 60, until: -3 * 60, minAge: 3 * 60 },
  { kind: "one_hour", from: -60, until: -5, minAge: 15 },
  { kind: "started", from: 0, until: 20, minAge: 0 },
];
const MAX_ATTEMPTS = 3;

/** SQLite CURRENT_TIMESTAMP ("YYYY-MM-DD HH:MM:SS", UTC) → Date. */
const sqlDate = (s) => (s ? new Date(`${String(s).replace(" ", "T")}Z`) : null);

function subjectFor(kind, typeLabel, title, { dayWord, minutesLeft }) {
  if (kind === "one_hour") return `Dans ${minutesLeft >= 50 ? "1 heure" : `${minutesLeft} minutes`} : votre ${typeLabel} "${title}"`;
  if (kind === "started") return `En direct : ${typeLabel === "webinaire" ? "le" : "la"} ${typeLabel} "${title}" a commencé`;
  return `${dayWord === "demain" ? "Demain" : "Aujourd'hui"} : votre ${typeLabel} "${title}"`;
}

async function sendReminder(registrant, masterclass, kind, context) {
  const { email, first_name, last_name } = registrant;
  const typeLabel = masterclass.type === "webinaire" ? "webinaire" : "masterclass";
  const fullName = `${first_name || ""} ${last_name || ""}`.trim();
  await sendEmail({
    to: email,
    recipientName: fullName || email.split("@")[0],
    sender: process.env.EMAIL_FROM || `"Rappel" <${process.env.EMAIL_USER}>`,
    subject: subjectFor(kind, typeLabel, masterclass.title, context),
    htmlContent: generateReminderHTML({ registrant, masterclass, reminderType: kind, ...context }),
    textContent: generateReminderText({ registrant, masterclass, reminderType: kind, ...context }),
  });
}

let running = false;

/**
 * Sends every reminder that is due and not sent yet. Idempotent: the reminder log
 * makes repeated calls (internal cron + external cron) safe.
 */
export async function runReminderTick(now = new Date()) {
  if (running) return { skipped: "already running" };
  running = true;
  const report = { checkedAt: now.toISOString(), sent: 0, failed: 0, events: [] };
  try {
    const events = (await getMasterclasses()).filter((mc) => !isCancelled(mc));
    for (const mc of events) {
      const start = eventStart(mc);
      if (!start) continue;
      const offset = (now - start) / MIN; // minutes since start (negative before)
      const due = REMINDERS.filter((r) => offset >= r.from && offset < r.until);
      if (!due.length) continue;

      const registrants = await getRegistrantsByMasterclass(mc.id);
      const context = {
        dayWord: localParts(start).date === localParts(now).date ? "aujourd'hui" : "demain",
        minutesLeft: Math.max(1, Math.round(-offset)),
      };

      for (const reminder of due) {
        const log = await getReminderLog(mc.id, reminder.kind);
        let sent = 0;
        let failed = 0;
        for (const registrant of registrants) {
          const email = String(registrant.email);
          const prev = log[email];
          if (prev && (prev.status === "sent" || prev.attempts >= MAX_ATTEMPTS)) continue;
          const registeredAt = sqlDate(registrant.confirmed_at);
          if (registeredAt && now - registeredAt < reminder.minAge * MIN) continue;
          try {
            await sendReminder(registrant, mc, reminder.kind, context);
            await recordReminder(mc.id, email, reminder.kind, "sent");
            sent++;
          } catch (err) {
            failed++;
            console.error(`Rappel ${reminder.kind} → ${email} :`, err.message);
            await recordReminder(mc.id, email, reminder.kind, "failed", err.message).catch(() => {});
          }
          await new Promise((r) => setTimeout(r, 200)); // pace the email provider
        }
        if (sent || failed) {
          console.log(`📧 ${mc.title} [${reminder.kind}] : ${sent} envoyés, ${failed} échoués`);
          report.events.push({ id: mc.id, title: mc.title, kind: reminder.kind, sent, failed });
        }
        report.sent += sent;
        report.failed += failed;
      }
    }
  } catch (error) {
    console.error("Erreur dans runReminderTick:", error);
    report.error = error.message;
  } finally {
    running = false;
  }
  return report;
}

/** Checks every 5 minutes, plus once at start-up to catch up after the server slept. */
export function startReminderScheduler() {
  cron.schedule("*/5 * * * *", () => runReminderTick(), { timezone: "Africa/Porto-Novo" });
  setTimeout(() => runReminderTick(), 30 * 1000);
  console.log("Rappels actifs : la veille, 1 h avant et au démarrage de chaque événement (vérification toutes les 5 min)");
}
