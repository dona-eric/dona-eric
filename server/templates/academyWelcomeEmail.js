import { COHORT, formatDay } from "../config/academy.js";

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Registration date if the email goes out more than 2 days later (incident catch-up), else null. */
function lateSince(data) {
  if (!data?.registered_at) return null;
  const d = new Date(String(data.registered_at).replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime()) || Date.now() - d.getTime() < 2 * 86400000) return null;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Porto-Novo" });
}

export function generateAcademyWelcomeHTML({ fullName = "Futur Expert", data = {} }) {
  const profession = esc(data?.profession);
  const country = esc(data?.country);
  const level = esc(data?.current_level);
  const name = esc(fullName);
  const since = lateSince(data);

  return `
  <!DOCTYPE html>
  <html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bienvenue chez MLAcademy</title>
  </head>
  <body style="margin:0;padding:0;background-color:#0f172a;font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0f172a;padding:40px 15px;">
      <tr><td align="center">
        <table width="600" cellpadding="0" cellspacing="0"
              style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;
                      overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.25);">

          <!-- HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);
                      padding:42px 36px;text-align:center;">
              <p style="margin:0 0 6px;color:rgba(255,255,255,0.85);font-size:12px;
                        text-transform:uppercase;letter-spacing:2.5px;font-weight:700;">MLAcademy</p>
              <h1 style="margin:0 0 10px;color:#ffffff;font-size:26px;line-height:1.3;font-weight:800;">
                Bienvenue, ${name} !
              </h1>
              <p style="margin:0;color:rgba(255,255,255,0.9);font-size:15px;line-height:1.5;">
                Votre pré-inscription est bien enregistrée.
              </p>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.75);font-size:13px;">Étape 1 sur 3 : la pré-inscription</p>
              <div style="display:inline-block;margin-top:20px;padding:8px 22px;
                          background:rgba(255,255,255,0.2);border-radius:100px;
                          color:#ffffff;font-size:13px;font-weight:700;letter-spacing:0.5px;">
                ✅ Statut : Pré-inscription enregistrée
              </div>
            </td>
          </tr>

          <!-- RECAP PERSONNALISÉ -->
          ${(profession || country || level) ? `
          <tr>
            <td style="padding:24px 36px 0;">
              <div style="background-color:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;padding:18px 20px;">
                <p style="margin:0 0 10px;font-weight:700;color:#334155;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;">
                  📌 Récapitulatif de votre profil :
                </p>
                <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#475569;">
                  ${profession ? `<tr><td style="padding:4px 0;width:130px;font-weight:600;">Profession :</td><td style="padding:4px 0;color:#0f172a;">${profession}</td></tr>` : ''}
                  ${country ? `<tr><td style="padding:4px 0;width:130px;font-weight:600;">Pays :</td><td style="padding:4px 0;color:#0f172a;">${country}</td></tr>` : ''}
                  ${level ? `<tr><td style="padding:4px 0;width:130px;font-weight:600;">Niveau Actuel :</td><td style="padding:4px 0;color:#0f172a;">${level}</td></tr>` : ''}
                </table>
              </div>
            </td>
          </tr>
          ` : ''}

          <!-- BODY -->
          <tr>
            <td style="padding:32px 36px 40px;">
              ${since ? `
              <p style="margin:0 0 18px;font-size:14px;color:#475569;line-height:1.7;background-color:#f8fafc;border-left:3px solid #6366f1;padding:12px 14px;border-radius:6px;">
                Nous vous prions de nous excuser pour le délai de ce message : un incident technique a bloqué nos envois d'emails.
                Votre pré-inscription, elle, est bien enregistrée depuis le ${since}.
              </p>` : ""}
              <p style="margin:0 0 24px;font-size:15px;color:#334155;line-height:1.7;">
                Ravi de vous compter parmi nous ! Vous rejoignez une communauté passionnée. Notre mission est de vous propulser de <strong>débutant à expert opérationnel en Data Science, IA & MLOps en 90 jours</strong>.
              </p>

              <!-- DATES & PROCHAINE ÉTAPE -->
              <div style="background-color:#eef2ff;border-radius:14px;border:1px solid #c7d2fe;padding:20px 22px;margin-bottom:28px;">
                <h2 style="margin:0 0 12px;font-size:16px;color:#3730a3;font-weight:800;">📆 Calendrier de la ${COHORT.name}</h2>
                <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#334155;">
                  <tr><td style="padding:4px 0;width:190px;font-weight:600;">Clôture des pré-inscriptions</td><td style="padding:4px 0;color:#0f172a;"><strong>${formatDay(COHORT.registrationDeadline)}</strong></td></tr>
                  <tr><td style="padding:4px 0;font-weight:600;">Démarrage de la formation</td><td style="padding:4px 0;color:#0f172a;"><strong>${formatDay(COHORT.startDate)}</strong></td></tr>
                  <tr><td style="padding:4px 0;font-weight:600;">Places</td><td style="padding:4px 0;color:#0f172a;">${COHORT.seats} places</td></tr>
                </table>
                <p style="margin:14px 0 0;font-size:14px;color:#3730a3;line-height:1.6;">
                  <strong>Prochaine étape :</strong> vous allez recevoir une invitation à un court entretien de profil en visioconférence,
                  pour comprendre vos objectifs avant la confirmation de votre place.
                </p>
              </div>

              <!-- ACTION OBLIGATOIRE -->
              <div style="background-color:#fff7ed;border-radius:14px;border:2px solid #fdba74;
                          padding:24px;margin-bottom:28px;">
                <h2 style="margin:0 0 10px;font-size:17px;color:#9a3412;font-weight:800;">
                  🚨 Étape Obligatoire pour Tous les Inscrits
                </h2>
                <p style="margin:0 0 18px;font-size:14px;color:#7c2d12;line-height:1.6;">
                  Pour valider votre accès aux masterclasses en direct, aux ressources pédagogiques et recevoir les rappels de sessions, vous devez <strong>obligatoirement suivre nos 2 canaux officiels</strong> :
                </p>

                <!-- BOUTONS -->
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td width="50%" style="padding-right:6px;">
                      <a href="https://www.linkedin.com/company/dtech-africa" target="_blank"
                        style="display:block;background-color:#0a66c2;color:#ffffff;text-align:center;
                                padding:12px 10px;border-radius:10px;text-decoration:none;
                                font-weight:700;font-size:13px;box-shadow:0 3px 10px rgba(10,102,194,0.3);">
                        🔗 Suivre sur LinkedIn
                      </a>
                    </td>
                    <td width="50%" style="padding-left:6px;">
                      <a href="https://www.youtube.com/@mlacademie" target="_blank"
                        style="display:block;background-color:#ff0000;color:#ffffff;text-align:center;
                                padding:12px 10px;border-radius:10px;text-decoration:none;
                                font-weight:700;font-size:13px;box-shadow:0 3px 10px rgba(255,0,0,0.3);">
                        🔴 S'abonner sur YouTube
                      </a>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- MODALITÉS & TARIFS -->
              <div style="background-color:#f0fdf4;border-radius:14px;border:2px solid #86efac;
                          padding:24px;margin-bottom:28px;">
                <h2 style="margin:0 0 12px;font-size:17px;color:#166534;font-weight:800;">
                  💳 Modalités & Coût de la Formation : 100.000 Fcfa
                </h2>
            
                <p style="margin:0 0 14px;font-size:14px;color:#15803d;line-height:1.6;">
                  En tant que candidat pré-inscrit, vous bénéficiez de conditions préférentielles pour le lancement de la cohorte :
                </p>
                <ul style="margin:0 0 16px;padding-left:20px;font-size:14px;color:#166534;line-height:1.7;">
                  <li style="margin-bottom:8px;">
                    <strong>Niveau 0 (Orientation & Fondations) : 100% GRATUIT</strong><br/>
                    Accès totalement gratuit aux modules d'introduction Python, Git, SQL et à l'orientation métiers Data.
                  </li>
                  <li style="margin-bottom:8px;">
                    <strong>Bootcamp Complet (Niveaux 1 à 6 - 90 Jours) :</strong><br/>
                    Une réduction / bourse d'études est réservée prioritairement aux candidats retenus pour les ${COHORT.seats} places de la ${COHORT.name}.
                  </li>
                  <li style="margin-bottom:8px;">
                    <strong>Facilités de Paiement :</strong><br/>
                    Possibilité de régler les frais de formation en <strong>2 ou 3 tranches mensuelles</strong> sans aucun frais supplémentaire.
                    NB: Les moyens de paiement vous seront communiqués par email avant le lancement de la cohorte.
                  </li>
                  <li style="margin-bottom:0;">
                    <strong>Moyens de Paiement Acceptés :</strong><br/>
                    Mobile Money (MTN, Orange, Moov, Wave, Celtis), Virement Bancaire direct et Carte Bancaire.
                  </li>
                </ul>
                <div style="background-color:rgba(22,101,52,0.08);padding:12px 16px;border-radius:8px;font-size:13px;color:#14532d;font-weight:600;">
                  📢 La procédure de confirmation finale (sélection, réduction éventuelle et paiement) vous sera communiquée par email avant le lancement de la cohorte.
                </div>
              </div>

              <!-- ROADMAP -->
              <div style="background-color:#f8fafc;border-radius:14px;border:1px solid #e2e8f0;
                          padding:24px;margin-bottom:28px;">
                <h2 style="margin:0 0 16px;font-size:17px;color:#0f172a;font-weight:800;">
                  🗺️ Votre Programme de Formation en 90 jours
                </h2>
                <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
                  <tr>
                    <td style="padding:7px 0;color:#6366f1;font-weight:700;width:90px;">Niveau 0</td>
                    <td style="padding:7px 0;color:#334155;">Orientation & Fondations (Gratuit)</td>
                  </tr>
                  <tr>
                    <td style="padding:7px 0;color:#3b82f6;font-weight:700;">Niveau 1</td>
                    <td style="padding:7px 0;color:#334155;">Python, SQL, Git & Analyse de Données</td>
                  </tr>
                  <tr>
                    <td style="padding:7px 0;color:#8b5cf6;font-weight:700;">Niveau 2</td>
                    <td style="padding:7px 0;color:#334155;">Machine Learning & Deep Learning Pratique</td>
                  </tr>
                  <tr>
                    <td style="padding:7px 0;color:#06b6d4;font-weight:700;">Niveau 3</td>
                    <td style="padding:7px 0;color:#334155;">Docker, Kubernetes & Infrastructure Cloud</td>
                  </tr>
                  <tr>
                    <td style="padding:7px 0;color:#ec4899;font-weight:700;">Niveau 4</td>
                    <td style="padding:7px 0;color:#334155;">LLM, Generative AI & Agents Intelligents (RAG)</td>
                  </tr>
                  <tr>
                    <td style="padding:7px 0;color:#f59e0b;font-weight:700;">Niveau 5</td>
                    <td style="padding:7px 0;color:#334155;">MLOps, CI/CD & Déploiement en Production</td>
                  </tr>
                  <tr>
                    <td style="padding:7px 0;color:#10b981;font-weight:700;">Niveau 6</td>
                    <td style="padding:7px 0;color:#334155;">Projets Réels, Portfolio & Préparation Carrière</td>
                  </tr>
                </table>
              </div>

              <!-- SIGNATURE -->
              <div style="border-top:1px solid #e2e8f0;padding-top:20px;">
                <p style="margin:0 0 4px;font-weight:700;color:#0f172a;font-size:14px;">
                  Dona Eric KOULODJI
                </p>
                <p style="margin:0 0 12px;color:#64748b;font-size:13px;">
                  Founder of MLAcademy & DTech-Africa
                </p>
                <p style="margin:0;color:#64748b;font-size:13px;line-height:1.5;">
                  Un doute ou une question ? Écrivez-nous à 
                  <a href="mailto:dtech.afrik@gmail.com" style="color:#4f46e5;text-decoration:none;font-weight:600;">
                    dtech.afrik@gmail.com
                  </a>
                </p>
              </div>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="padding:20px 36px;background-color:#f8fafc;border-top:1px solid #e2e8f0;
                      text-align:center;">
              <p style="margin:0 0 8px;color:#94a3b8;font-size:12px;">
                Vous recevez cet email suite à votre pré-inscription à MLAcademy.
              </p>
              <p style="margin:0;color:#64748b;font-size:12px;">
                LinkedIn : <a href="https://www.linkedin.com/company/dtech-africa" style="color:#0a66c2;text-decoration:none;">Dona Eric KOULODJI</a> | 
                YouTube : <a href="https://www.youtube.com/@mlacademie" style="color:#ff0000;text-decoration:none;">@mlacademie</a>
              </p>
            </td>
          </tr>

        </table>
      </td></tr>
    </table>
  </body>
  </html>
  `;
  }

  export function generateAcademyWelcomeText({ fullName = "Futur Expert", data = {} }) {
    const since = lateSince(data);
    return `
  Bienvenue chez MLAcademy, ${fullName} !

  Votre pré-inscription est bien enregistrée.

  Clôture des pré-inscriptions : ${formatDay(COHORT.registrationDeadline)}
  Démarrage de la formation : ${formatDay(COHORT.startDate)}
  Prochaine étape : une invitation à un entretien de profil en visioconférence.
${since ? `
  Nous vous prions de nous excuser pour le délai de ce message : un incident technique a bloqué nos envois d'emails. Votre pré-inscription est enregistrée depuis le ${since}.
` : ""}
  🚨 ÉTAPE OBLIGATOIRE POUR TOUS LES INSCRITS :
  Pour valider l'accès aux masterclasses en direct, aux ressources pédagogiques et recevoir les rappels, vous devez OBLIGATOIREMENT vous abonner et nous suivre sur nos 2 réseaux officiels :
  1. LinkedIn : https://www.linkedin.com/in/dona-erick
  2. YouTube : https://www.youtube.com/@mlacademie

  💳 MODALITÉS & COÛT DE LA FORMATION : 100.000 Fcfa
  - Niveau 0 (Orientation & Fondations) : 100% GRATUIT
  - Bootcamp Complet (Niveaux 1 à 6 - 90 Jours) : réduction / bourse d'études réservée prioritairement aux candidats retenus pour les ${COHORT.seats} places de la ${COHORT.name}.
  - Facilités de paiement : Possibilité de régler en 2 ou 3 tranches mensuelles.
  - Moyens de paiement : Mobile Money (MTN, Orange, Moov, Wave, Celtis), Virement Bancaire & Carte bancaire.
  - La procédure de confirmation finale (sélection, réduction éventuelle et paiement) vous sera communiquée par email avant le lancement de la cohorte.

  Votre parcours de formation en 90 jours :
  - Niveau 0 : Orientation & Fondations (Gratuit)
  - Niveau 1 : Python, SQL, Git & Analyse de Données
  - Niveau 2 : Machine Learning & Deep Learning Pratique
  - Niveau 3 : Docker, Kubernetes & Cloud
  - Niveau 4 : LLM, Generative AI & Agents Intelligents (RAG)
  - Niveau 5 : MLOps, CI/CD & Déploiement Production
  - Niveau 6 : Projets Réels, Portfolio & Carrière

  Plateforme officielle : https://donerick.vercel.app/academy

  Dona Eric KOULODJI
  Fondateur de MLAcademy & DTech-Africa · Statisticien & AI Engineer
  Contact : dtech.afrik@gmail.com
    `.trim();
  }