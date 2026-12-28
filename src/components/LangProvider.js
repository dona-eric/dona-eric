"use client";

import { createContext, useContext, useMemo } from "react";
import { makeT } from "@/lib/i18n";

const LangContext = createContext(makeT("en"));

export function LangProvider({ lang, children }) {
  const value = useMemo(() => makeT(lang), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

/** { lang, tr, tx } in client components. */
export const useLang = () => useContext(LangContext);
