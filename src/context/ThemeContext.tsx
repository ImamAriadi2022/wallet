"use client";

import React, { useEffect } from "react";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.add("dark");
    root.style.colorScheme = "dark";
    root.setAttribute("data-theme", "dark");
  }, []);

  return <>{children}</>;
}

export function useTheme() {
  return { theme: "dark" as const, setTheme: () => {} };
}
