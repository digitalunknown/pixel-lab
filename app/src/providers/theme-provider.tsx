import type { ReactNode } from "react";
import { createContext, useContext, useEffect } from "react";

type Theme = "dark";
type ResolvedTheme = "dark";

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

const ALWAYS_DARK: ThemeContextType = {
    theme: "dark",
    resolvedTheme: "dark",
    setTheme: () => {},
};

const applyDark = (darkModeClass: string) => {
    document.documentElement.classList.add(darkModeClass);
    try {
        localStorage.removeItem("ui-theme");
    } catch {
        // ignore quota / private-mode failures
    }
};

if (typeof document !== "undefined") {
    applyDark("dark-mode");
}

interface ThemeProviderProps {
    children: ReactNode;
    /**
     * The class to add to the root element when the theme is dark
     * @default "dark-mode"
     */
    darkModeClass?: string;
}

/** Pixel Lab is always dark. OS theme and any leftover ui-theme preference are ignored. */
export const ThemeProvider = ({ children, darkModeClass = "dark-mode" }: ThemeProviderProps) => {
    useEffect(() => {
        applyDark(darkModeClass);
    }, [darkModeClass]);

    return <ThemeContext.Provider value={ALWAYS_DARK}>{children}</ThemeContext.Provider>;
};
