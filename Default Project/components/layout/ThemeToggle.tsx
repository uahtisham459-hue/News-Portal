"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "../ui/icons";

type Theme = "light" | "dark";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const current: Theme =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("pulsewire-theme", next);
    } catch {
      // storage unavailable — theme still applies for this visit
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title="Toggle light / dark theme"
    >
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
      <span className="theme-toggle__text">
        {theme === "dark" ? "Light" : "Dark"}
      </span>
    </button>
  );
}
