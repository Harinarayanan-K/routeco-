import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "gray" | "black";
const storageKey = "routeco-theme";
const ThemeContext = createContext<{
  theme: Theme;
  toggleTheme: () => void;
} | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === "black" ? "black" : "gray",
  );

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "black" ? "#060607" : "#4c4c4c");
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      /* The switch still works when storage is unavailable. */
    }
  }, [theme]);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null)
        setTheme(event.newValue === "black" ? "black" : "gray");
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () =>
        setTheme((current) => (current === "gray" ? "black" : "gray")),
    }),
    [theme],
  );
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("Theme controls must be inside ThemeProvider");
  return context;
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const black = theme === "black";
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label="Black theme"
      aria-pressed={black}
      title={black ? "Switch to gray theme" : "Switch to black theme"}
    >
      {black ? (
        <Sun size={18} strokeWidth={1.4} aria-hidden="true" />
      ) : (
        <Moon size={18} strokeWidth={1.4} aria-hidden="true" />
      )}
    </button>
  );
}
