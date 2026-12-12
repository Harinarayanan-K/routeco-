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
import { privacyStorageKey, readPrivacyChoice, themeStorageKey } from "./privacyStorage";
import type { PrivacyChoice } from "./privacyStorage";

type Theme = "gray" | "black";
const ThemeContext = createContext<{
  theme: Theme;
  toggleTheme: () => void;
  privacyChoice: PrivacyChoice | null;
  privacyRequested: boolean;
  openPrivacy: () => void;
  choosePrivacy: (choice: PrivacyChoice) => void;
} | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === "black" ? "black" : "gray",
  );
  const [privacyChoice, setPrivacyChoice] = useState(readPrivacyChoice);
  const [privacyRequested, setPrivacyRequested] = useState(false);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "black" ? "#060607" : "#4c4c4c");
  }, [theme]);

  useEffect(() => {
    // Discard theme preferences saved by versions without the consent banner.
    if (privacyChoice === "accepted") return;
    try { localStorage.removeItem(themeStorageKey); } catch { /* Storage may be blocked. */ }
  }, [privacyChoice]);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      const choice = readPrivacyChoice();
      if (event.key === privacyStorageKey || event.key === null) {
        setPrivacyChoice(choice);
        setPrivacyRequested(false);
      }
      if (event.key === null) setTheme("gray");
      if (event.key === themeStorageKey && choice === "accepted")
        setTheme(event.newValue === "black" ? "black" : "gray");
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => {
        const next = theme === "gray" ? "black" : "gray";
        setTheme(next);
        if (privacyChoice === "accepted" && readPrivacyChoice() === "accepted") {
          try { localStorage.setItem(themeStorageKey, next); } catch { /* Current visit still works. */ }
        }
      },
      privacyChoice,
      privacyRequested,
      openPrivacy: () => setPrivacyRequested(true),
      choosePrivacy: (choice: PrivacyChoice) => {
        setPrivacyChoice(choice);
        setPrivacyRequested(false);
        try {
          localStorage.setItem(privacyStorageKey, choice);
          if (choice === "accepted") localStorage.setItem(themeStorageKey, theme);
          else localStorage.removeItem(themeStorageKey);
        } catch { /* Honor the choice for this visit when storage is unavailable. */ }
      },
    }),
    [theme, privacyChoice, privacyRequested],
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
