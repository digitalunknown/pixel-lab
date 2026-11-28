import { useCallback, useEffect, useState } from "react";

const KEY = "pixel-lab-sections-v3";
const EVENT = "pixel-lab-sections-v3";

type Map = Record<string, boolean>;

const read = (): Map => {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return {};
        const v = JSON.parse(raw);
        return v && typeof v === "object" ? v : {};
    } catch {
        return {};
    }
};

const write = (m: Map) => {
    localStorage.setItem(KEY, JSON.stringify(m));
    window.dispatchEvent(new Event(EVENT));
};

/** Persist expand/collapse under pixel-lab-sections-v3. Missing keys use defaultOpen. */
export function useSectionOpen(id: string, defaultOpen = true) {
    const [open, setOpen] = useState(() => read()[id] ?? defaultOpen);
    useEffect(() => {
        const sync = () => setOpen(read()[id] ?? defaultOpen);
        window.addEventListener(EVENT, sync);
        window.addEventListener("storage", sync);
        return () => {
            window.removeEventListener(EVENT, sync);
            window.removeEventListener("storage", sync);
        };
    }, [id, defaultOpen]);
    const toggle = useCallback(() => {
        const next = !(read()[id] ?? defaultOpen);
        write({ ...read(), [id]: next });
    }, [id, defaultOpen]);
    return [open, toggle] as const;
}
