import { useState, useEffect, useCallback } from "react";
import { MasterclassService } from "../services/masterclassService";
import { useLanguage } from "../context/LanguageContext";

/**
 * Hook principal pour la gestion des inscriptions
 * @param {string} masterclassId - ID du masterclass concerné
 */
export function useRegistration(masterclassId) {
  const { tr } = useLanguage();
  const [status, setStatus]         = useState("idle");   // idle | loading | success | error
  const [error, setError]           = useState(null);
  const [successData, setSuccess]   = useState(null);
  const [seats, setSeats]           = useState(null);
  const [emailSent, setEmailSent]   = useState(null);     // true | false | null

  // Récupère le nombre de places restantes au montage
  useEffect(() => {
    if (!masterclassId) return;

    MasterclassService.getRegistrationCount(masterclassId)
      .then(setSeats)
      .catch(() => {}); // Silencieux si hors ligne
  }, [masterclassId]);

  /**
   * Soumet le formulaire d'inscription
   * @param {Object} formData - Données du formulaire validées
   */
  const register = useCallback(async (formData) => {
    setStatus("loading");
    setError(null);
    setEmailSent(null);

    try {
      const data = await MasterclassService.register({ masterclass_id: masterclassId, ...formData });

      setSuccess(data.data);
      setEmailSent(data.emailSent ?? null);
      setStatus("success");

      // Rafraîchir le compteur de places
      MasterclassService.getRegistrationCount(masterclassId)
        .then(setSeats)
        .catch(() => {});

      return true;

    } catch (err) {
      // Server error codes (see apiClient) → localised messages
      const byCode = {
        DUPLICATE_EMAIL: tr("You are already registered with this email.", "Vous êtes déjà inscrit(e) avec cet email !"),
        REGISTRATIONS_CLOSED: tr("Registration is closed for this event.", "Les inscriptions sont closes pour cet événement."),
        NO_SEATS: tr("All seats are taken. Sorry!", "Toutes les places sont prises. Désolé !"),
        TOO_MANY_REQUESTS: tr("Too many attempts. Please try again in a few minutes.", "Trop de tentatives. Réessayez dans quelques minutes."),
      };
      setError(
        byCode[err.code] ||
          err.message ||
          tr("Could not reach the server. Check your connection.", "Impossible de contacter le serveur. Vérifiez votre connexion.")
      );
      setStatus("error");
      return false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [masterclassId]);

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setSuccess(null);
    setEmailSent(null);
  }, []);

  return {
    register,
    reset,
    status,
    error,
    successData,
    emailSent,    // true = email envoyé, false = échec, null = inconnu
    isLoading:  status === "loading",
    isSuccess:  status === "success",
    isError:    status === "error",
    seats,      // { registered, total, remaining, isFull }
  };
}

/**
 * Vérifie en temps réel si un email est déjà inscrit
 * (Utilisé pour le feedback live dans le formulaire)
 */
export async function checkEmailExists(masterclassId, email) {
  if (!email || !email.includes("@")) return false;
  try {
    const data = await MasterclassService.checkRegistration(masterclassId, email);
    return data.alreadyRegistered;
  } catch {
    return false;
  }
}
