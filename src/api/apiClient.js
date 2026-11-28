export const API_BASE_URL = import.meta.env.VITE_API_URL || "https://dona-eric.onrender.com/api";

// Client-side error messages follow the page language (set on <html lang> by LanguageProvider).
const fr = () => typeof document !== "undefined" && document.documentElement.lang === "fr";
const msg = (en, frText) => (fr() ? frText : en);

export async function request(endpoint, method = "GET", data = null, extraHeaders = {}) {
  const config = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...extraHeaders,
    },
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  try {
    // Nettoyage de l'endpoint pour éviter les doubles slashes
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    const response = await fetch(`${API_BASE_URL}/${cleanEndpoint}`, config);
    
    if (!response.ok) {
      let errData;
      try {
        errData = await response.json();
      } catch (e) {
        if (response.status === 429) {
          throw new Error(msg("Too many requests. Please wait 2–3 minutes before trying again.", "Trop de requêtes effectuées. Veuillez repatienter 2 à 3 minutes avant de réessayer."));
        }
        throw new Error(msg(`Server error (${response.status}). Please try again later.`, `Erreur serveur (${response.status}). Réessayez ultérieurement.`));
      }

      if (response.status === 429) {
        throw new Error(errData?.error || msg("Too many attempts. Please wait a few minutes.", "Limite de tentatives atteinte. Veuillez patienter quelques minutes."));
      }

      const apiErr = new Error(errData?.error || errData?.message || errData?.detail || msg("Something went wrong.", "Une erreur est survenue."));
      apiErr.code = errData?.code;
      apiErr.status = response.status;
      throw apiErr;
    }
    return await response.json();
  } catch (err) {
    console.error(`[API Error] ${method} /${endpoint}:`, err.message);
    throw err;
  }
}
