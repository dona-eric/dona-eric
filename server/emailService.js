import "./env.js";
import nodemailer from "nodemailer";
import { generateEmailHTML, generateEmailText } from "./templates/confirmationEmail.js";
import { generateAcademyWelcomeHTML, generateAcademyWelcomeText } from "./templates/academyWelcomeEmail.js";
import { academyMeetInviteSubject, generateMeetInviteHTML, generateMeetInviteText } from "./templates/academyMeetInvite.js";
import { academySeatSubject, generateSeatConfirmationHTML, generateSeatConfirmationText } from "./templates/academySeatConfirmation.js";

// Credentials come from the environment only — never hard-code them in the repository.
const SMTP_CONFIGURED = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
const BREVO_TIMEOUT_MS = 15_000;

// Gmail SMTP fallback with short timeouts: a blocked SMTP port must not keep an
// HTTP request hanging for two minutes.
const nodemailerTransporter = SMTP_CONFIGURED
  ? nodemailer.createTransport({
      service: "gmail",
      // Gmail logs in with the bare address (EMAIL_USER) and an App Password, never
      // with the display sender (EMAIL_FROM, e.g. "DTech-Africa" <x@gmail.com>).
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    })
  : null;

/**
 * Extraire nom et email depuis "Nom <email@domaine.com>" ou "email@domaine.com"
 */
function parseEmailSender(senderStr) {
  const defaultEmail = process.env.EMAIL_FROM;
  if (!senderStr) return { name: "DTech-Africa", email: defaultEmail };

  const match = senderStr.match(/^(?:"?([^"]*)"?\s)?<?([^>]+)>?$/);
  if (match) {
    return {
      name: match[1]?.trim() || "DTech-Africa",
      email: match[2]?.trim() || defaultEmail
    };
  }
  return { name: "DTech-Africa", email: senderStr.trim() };
}

/**
 * Envoie un email transactionnel via l'API REST de Brevo
 */
export async function sendBrevoEmail({ to, subject, htmlContent, textContent, sender, recipientName, attachment }) {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    throw new Error("Clé d'API BREVO_API_KEY manquante dans le fichier d'environnement.");
  }

  const senderObj = parseEmailSender(sender || process.env.EMAIL_FROM || process.env.EMAIL_USER);

  const payload = {
    sender: senderObj,
    to: [
      {
        email: to,
        name: recipientName || to.split("@")[0]
      }
    ],
    subject,
    htmlContent,
    textContent: textContent || undefined,
    // [{ name, content (base64) }] — e.g. a .ics calendar invitation
    ...(attachment?.length ? { attachment } : {}),
  };

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    if (response.status === 401 && errData.message?.includes("unrecognised IP")) {
      console.error("⚠️ [Brevo IP Restriction] Votre adresse IP n'est pas autorisée sur votre compte Brevo.");
    }
    throw new Error(`Erreur API Brevo (${response.status}): ${errData.message || response.statusText}`);
  }

  const result = await response.json();
  console.log(`📧 Email Brevo envoyé avec succès à ${to} (messageId: ${result.messageId})`);
  return { ...result, provider: "brevo" };
}

/**
 * Envoie un email via Nodemailer (Gmail SMTP Fallback)
 */
export async function sendNodemailerEmail({ to, subject, htmlContent, textContent, sender }) {
  if (!nodemailerTransporter) {
    throw new Error("SMTP non configuré (EMAIL_USER / EMAIL_PASS manquants).");
  }
  const mailOptions = {
    from: sender || process.env.EMAIL_FROM || `"MLAcademy" <${process.env.EMAIL_USER || "dtech.afrik@gmail.com"}>`,
    to,
    subject,
    html: htmlContent,
    text: textContent,
  };

  const info = await nodemailerTransporter.sendMail(mailOptions);
  console.log(`📧 Email SMTP Nodemailer envoyé avec succès à ${to} (messageId: ${info.messageId})`);
  return { messageId: info.messageId, provider: "smtp" };
}

/**
 * Système unifié d'envoi d'email avec Fallback automatique sur SMTP Nodemailer
 */
export async function sendEmail({ to, subject, htmlContent, textContent, sender, recipientName }) {
  let brevoError;
  try {
    return await sendBrevoEmail({ to, subject, htmlContent, textContent, sender, recipientName });
  } catch (err) {
    brevoError = err;
    console.warn(`⚠️ Brevo indisponible (${err.message}) -> Repli automatique sur Gmail SMTP...`);
  }
  try {
    return await sendNodemailerEmail({ to, subject, htmlContent, textContent, sender });
  } catch (smtpErr) {
    // Surface both causes: the Brevo one is usually the actionable one.
    const err = new Error(`Brevo: ${brevoError.message} | SMTP: ${smtpErr.message}`);
    err.brevo = brevoError.message;
    err.smtp = smtpErr.message;
    throw err;
  }
}

/**
 * Vérifie la validité des transports (Brevo & Gmail SMTP)
 */
export async function verifyTransport() {
  let brevoOk = false;
  let smtpOk = false;

  if (nodemailerTransporter) {
    smtpOk = await nodemailerTransporter.verify().then(() => true).catch((e) => {
      console.warn("⚠️ Gmail SMTP indisponible:", e.message);
      return false;
    });
    if (smtpOk) console.log("✅ Gmail SMTP Transport prêt !");
  } else {
    console.warn("⚠️ Gmail SMTP non configuré (EMAIL_USER / EMAIL_PASS).");
  }

  const apiKey = process.env.BREVO_API_KEY;
  if (apiKey) {
    try {
      const response = await fetch("https://api.brevo.com/v3/account", {
        method: "GET",
        headers: { "api-key": apiKey, "Accept": "application/json" }
      });
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ API Brevo vérifiée — Compte prêt: ${data.email}`);
        brevoOk = true;
      } else {
        const errData = await response.json().catch(() => ({}));
        console.error(`❌ API Brevo refusée (${response.status}): ${errData.message || response.statusText}`);
      }
    } catch (e) {
      console.error("❌ API Brevo injoignable:", e.message);
    }
  } else {
    console.error("❌ BREVO_API_KEY manquante : aucun email ne partira par Brevo.");
  }

  return { brevo: brevoOk, smtp: smtpOk, ok: smtpOk || brevoOk };
}

/**
 * Envoie l'email de confirmation à un inscrit masterclass
 */
export async function sendConfirmationEmail(registration, masterclass) {
  const { first_name, last_name, email } = registration;
  const { emailContent } = masterclass;
  const fullName = `${first_name} ${last_name}`;

  return sendEmail({
    to: email,
    recipientName: fullName,
    sender: process.env.EMAIL_FROM || `"DTech-Africa" <${process.env.EMAIL_USER}>`,
    subject: emailContent.subject,
    htmlContent: generateEmailHTML({ fullName, masterclass, registration }),
    textContent: generateEmailText({ fullName, masterclass })
  });
}

/**
 * Envoie l'email de confirmation à un inscrit MLAcademy
 */
export async function sendAcademyConfirmationEmail(registration) {
  const { first_name, last_name, email } = registration;
  const fullName = `${first_name} ${last_name}`;

  return sendEmail({
    to: email,
    recipientName: fullName,
    sender: process.env.EMAIL_FROM || `"MLAcademy" <${process.env.EMAIL_USER}>`,
    subject: "🎓 Bienvenue chez MLAcademy — Pré-inscription & Modalités de Formation",
    htmlContent: generateAcademyWelcomeHTML({ fullName, data: registration }),
    textContent: generateAcademyWelcomeText({ fullName, data: registration })
  });
}

/** Email 2/3 — invitation à l'entretien de profil (slots: config/academy.js → upcomingSlots) */
export async function sendAcademyMeetInvite(registration, slots) {
  const fullName = `${registration.first_name} ${registration.last_name}`;
  return sendEmail({
    to: registration.email,
    recipientName: fullName,
    sender: process.env.EMAIL_FROM || `"MLAcademy" <${process.env.EMAIL_USER}>`,
    subject: academyMeetInviteSubject(),
    htmlContent: generateMeetInviteHTML({ fullName, slots }),
    textContent: generateMeetInviteText({ fullName, slots }),
  });
}

/** Email 3/3 — confirmation de place (après l'entretien) */
export async function sendAcademySeatConfirmation(registration, opts = {}) {
  const fullName = `${registration.first_name} ${registration.last_name}`;
  return sendEmail({
    to: registration.email,
    recipientName: fullName,
    sender: process.env.EMAIL_FROM || `"MLAcademy" <${process.env.EMAIL_USER}>`,
    subject: academySeatSubject(),
    htmlContent: generateSeatConfirmationHTML({ fullName, opts }),
    textContent: generateSeatConfirmationText({ fullName, opts }),
  });
}

/**
 * Envoie un email de test
 */
export async function sendTestEmail(recipientEmail) {
  return sendEmail({
    to: recipientEmail,
    recipientName: recipientEmail.split("@")[0],
    sender: process.env.EMAIL_FROM || `"DTech-Africa" <${process.env.EMAIL_USER}>`,
    subject: "🧪 Test API Email — MLAcademy",
    htmlContent: `
      <div style="font-family:Arial,sans-serif;padding:40px;background:#f3f4f6;text-align:center;">
        <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px;padding:40px;box-shadow:0 4px 12px rgba(0,0,0,0.08);">
          <h1 style="color:#111827;font-size:24px;">✅ Pipeline Email Fonctionnel</h1>
          <p style="color:#6b7280;font-size:16px;line-height:1.6;">
            Cet email confirme que le pipeline d'envoi MLAcademy est opérationnel.
          </p>
          <p style="color:#9ca3af;font-size:13px;margin-top:24px;">
            Envoyé le ${new Date().toLocaleString("fr-FR", { timeZone: "Africa/Porto-Novo" })}
          </p>
        </div>
      </div>`,
    textContent: `Test API Email OK. Envoyé le ${new Date().toISOString()}.`
  });
}
