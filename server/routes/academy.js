import { Router } from "express";
import { z } from "zod";
import {
  insertAcademyRegistration,
  checkAcademyDuplicate,
  countAcademyRegistrations,
  logAcademyEmail,
} from "../database.js";
import { sendAcademyConfirmationEmail, sendAcademyMeetInvite } from "../emailService.js";
import { registrationOpen, upcomingSlots } from "../config/academy.js";

const router = Router();

const academySchema = z.object({
  first_name:    z.string().min(2).max(50).trim(),
  last_name:     z.string().min(2).max(50).trim(),
  email:         z.string().email().toLowerCase().trim(),
  country:       z.string().min(2).max(50).trim(),
  profession:    z.string().min(2).max(100).trim(),
  current_level: z.string().min(2).max(200).trim(),
  objective:     z.string().min(2).max(200).trim(),
  motivation:    z.string().max(1000).optional().default(""),
});

// POST /api/academy/register
router.post("/register", async (req, res) => {
  try {
    const data = academySchema.parse(req.body);

    if (!registrationOpen()) {
      return res.status(403).json({
        error: "Les pré-inscriptions pour cette cohorte sont closes.",
        code: "REGISTRATIONS_CLOSED",
      });
    }

    // Check for duplicate email
    const existing = await checkAcademyDuplicate(data.email);
    if (existing) {
      return res.status(409).json({
        error: "Cette adresse email est déjà pré-inscrite.",
        code: "DUPLICATE_EMAIL",
      });
    }

    // Insert registration
    const inserted = await insertAcademyRegistration({
      ...data,
      ip_address: req.ip || req.headers["x-forwarded-for"] || null,
    });
    const academyId = Number(inserted.lastInsertRowid);

    // Send the welcome email and record the outcome, so the visitor is told the truth
    // and failed sends can be retried later (POST /api/admin/resend-emails).
    let emailSent = false;
    try {
      const info = await sendAcademyConfirmationEmail(data);
      emailSent = true;
      await logAcademyEmail(academyId, data.email, "sent", info?.provider, null);
      console.log(`📧 Email MLAcademy envoyé à ${data.email} via ${info?.provider}`);
    } catch (emailErr) {
      console.error("❌ Erreur envoi email MLAcademy:", emailErr.message);
      await logAcademyEmail(academyId, data.email, "failed", null, emailErr.message).catch(() => {});
    }

    // Email 2/3 — profile interview invitation, right after the welcome email.
    // No upcoming slot (or no Meet link configured) → marked pending, sent later by the admin catch-up.
    let inviteSent = false;
    if (emailSent) {
      const slots = upcomingSlots();
      if (slots.length === 0) {
        await logAcademyEmail(academyId, data.email, "meet_invite_pending", null, "Aucun créneau à venir avec lien Meet").catch(() => {});
      } else {
        try {
          const info = await sendAcademyMeetInvite(data, slots);
          inviteSent = true;
          await logAcademyEmail(academyId, data.email, "meet_invite_sent", info?.provider, slots.map((s) => s.id).join(","));
        } catch (err) {
          console.error("❌ Erreur invitation entretien:", err.message);
          await logAcademyEmail(academyId, data.email, "meet_invite_failed", null, err.message).catch(() => {});
        }
      }
    }

    const count = await countAcademyRegistrations();
    const fullName = `${data.first_name} ${data.last_name}`;

    return res.status(201).json({
      success: true,
      message: "Pré-inscription enregistrée avec succès !",
      emailSent,
      inviteSent,
      data: {
        name: fullName,
        email: data.email,
        count,
      },
    });
  } catch (err) {
    if (err.name === "ZodError") {
      return res.status(400).json({
        error: "Données invalides.",
        details: err.errors.map((e) => ({ field: e.path.join("."), message: e.message })),
      });
    }
    console.error("❌ Erreur serveur Academy:", err);
    return res.status(500).json({ error: "Erreur serveur. Réessayez." });
  }
});

// GET /api/academy/count
router.get("/count", async (req, res) => {
  try {
    const count = await countAcademyRegistrations();
    return res.json({ count });
  } catch (err) {
    console.error("Erreur count academy:", err);
    return res.json({ count: 0 });
  }
});

export default router;
