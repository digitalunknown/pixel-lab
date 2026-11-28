import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

interface ThemeContextType {
    theme: Theme;
    resolvedTheme: ResolvedTheme;
    setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);

    if (context === undefined) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }

    return context;
};

const isTheme = (v: string | null): v is Theme => v === "light" || v === "dark" || v === "system";

const systemTheme = (): ResolvedTheme =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

const resolveTheme = (theme: Theme): ResolvedTheme => (theme === "system" ? systemTheme() : theme);

interface ThemeProviderProps {
    children: ReactNode;
    /**
     * The class to add to the root element when the theme is dark
     * @default "dark-mode"
     */
    darkModeClass?: string;
    /**
     * The default theme to use if no theme is stored in localStorage
     * @default "system"
     */
    defaultTheme?: Theme;
    /**
     * The key to use to store the theme in localStorage
     * @default "ui-theme"
     */
    storageKey?: string;
}

export const ThemeProvider = ({ children, defaultTheme = "system", storageKey = "ui-theme", darkModeClass = "dark-mode" }: ThemeProviderProps) => {
    const [theme, setThemeState] = useState<Theme>(() => {
        if (typeof window !== "undefined") {
            const savedTheme = localStorage.getItem(storageKey);
            return isTheme(savedTheme) ? savedTheme : defaultTheme;
        }
        return defaultTheme;
    });

    const applyTheme = (next: Theme): ResolvedTheme => {
        const resolved = resolveTheme(next);
        document.documentElement.classList.toggle(darkModeClass, resolved === "dark");
        if (next === "system") localStorage.removeItem(storageKey);
        else localStorage.setItem(storageKey, next);
        return resolved;
    };

    const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
        typeof window !== "undefined" ? resolveTheme(theme) : "dark",
    );

    const setTheme = (next: Theme) => {
        // Apply the class and storage synchronously so the next click sees the real state.
        setResolvedTheme(applyTheme(next));
        setThemeState(next);
    };

    useEffect(() => {
        setResolvedTheme(applyTheme(theme));

        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleChange = () => {
            if (theme === "system") setResolvedTheme(applyTheme("system"));
        };

        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
        // applyTheme closes over the latest darkModeClass / storageKey via this effect's deps.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [theme, darkModeClass, storageKey]);

    return <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>{children}</ThemeContext.Provider>;
};
