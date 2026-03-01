"use client";

import { useEffect } from "react";

interface SiteColors {
  primary?: string;
  primaryLight?: string;
  primaryDark?: string;
  secondary?: string;
  secondaryLight?: string;
  mint?: string;
  mintLight?: string;
  peach?: string;
  peachLight?: string;
  rose?: string;
  roseLight?: string;
}

const CSS_VAR_MAP: Record<string, string> = {
  primary: "--color-primary",
  primaryLight: "--color-primary-light",
  primaryDark: "--color-primary-dark",
  secondary: "--color-secondary",
  secondaryLight: "--color-secondary-light",
  mint: "--color-mint",
  mintLight: "--color-mint-light",
  peach: "--color-peach",
  peachLight: "--color-peach-light",
  rose: "--color-rose",
  roseLight: "--color-rose-light",
};

export function SiteColorProvider() {
  useEffect(() => {
    fetch("/api/colors?type=site")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { colors: SiteColors } | null) => {
        if (!data?.colors) return;
        const root = document.documentElement;
        for (const [key, value] of Object.entries(data.colors)) {
          const cssVar = CSS_VAR_MAP[key];
          if (cssVar && typeof value === "string" && value.startsWith("#")) {
            root.style.setProperty(cssVar, value);
          }
        }
      })
      .catch(() => {});
  }, []);

  return null;
}
