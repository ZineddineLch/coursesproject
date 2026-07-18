"use client";

import { useState, useEffect } from "react";
import { translations } from "../lib/translations";

export function useTranslation() {
  const [locale, setLocale] = useState("fr");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("locale");
      if (stored === "ar" || stored === "fr") {
        setLocale(stored);
        document.documentElement.dir = stored === "ar" ? "rtl" : "ltr";
        document.documentElement.lang = stored;
      }
    }
  }, []);

  const t = (key, variables = {}) => {
    const dictionary = translations[locale] || translations["fr"];
    let text = dictionary[key] || translations["fr"][key] || key;

    // Interpolate variables if present, e.g., {name}
    Object.keys(variables).forEach((varName) => {
      text = text.replace(`{${varName}}`, variables[varName]);
    });

    return text;
  };

  const toggleLanguage = () => {
    const nextLocale = locale === "fr" ? "ar" : "fr";
    setLocale(nextLocale);
    if (typeof window !== "undefined") {
      localStorage.setItem("locale", nextLocale);
      document.documentElement.dir = nextLocale === "ar" ? "rtl" : "ltr";
      document.documentElement.lang = nextLocale;
    }
  };

  return { t, locale, toggleLanguage };
}

export default useTranslation;
