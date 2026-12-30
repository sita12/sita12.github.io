import { createContext, useCallback, useEffect, useState } from "react";

export const ThemeContext = createContext("dark");

const initial = () => document.documentElement.dataset.theme === "light" ? "light" : "dark";

/** Deep sea (dark) or lagoon (light). The choice is remembered; otherwise it follows the system. */
export function useTheme() {
  const [theme, setTheme] = useState(initial);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#eaf8fb" : "#031421");
  }, [theme]);
  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === "light" ? "dark" : "light";
      try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked */ }
      return next;
    });
  }, []);
  return [theme, toggle];
}
