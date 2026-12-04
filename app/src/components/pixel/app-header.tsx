import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { Tabs } from "@/components/application/tabs/tabs";
import { PixelImg } from "@/components/pixel/pixel-img";
import { applyLoaderPreset, LOADER_PRESETS } from "@/lib/pixel/presets";
import type { Config } from "@/lib/pixel/types";

const VIEWS = [
    { id: "gallery", label: "Gallery" },
    { id: "builder", label: "Builder" },
];

export function AppHeader() {
    const location = useLocation();
    const navigate = useNavigate();
    const view = location.pathname.endsWith("/builder") ? "builder" : "gallery";
    const logoConfig: Config = useMemo(() => ({
        ...applyLoaderPreset(LOADER_PRESETS[0]),
        padding: 0.5,
        bg: false,
        showOff: false,
        glowOn: false,
        colors: ["#ffffff"],
        colorOff: "#4a4a4a",
    }), []);

    return (
        <header className="sticky top-0 z-20 grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-secondary bg-primary px-5">
            <button
                type="button"
                className="flex min-w-0 items-center gap-3 justify-self-start rounded-lg text-left outline-focus-ring focus-visible:outline-2"
                onClick={() => navigate("/")}
                aria-label="Pixel Lab gallery"
            >
                <span data-testid="app-logo" data-bg="off" data-off="hidden" data-art="ring" className="inline-flex">
                    <PixelImg config={logoConfig} size={28} />
                </span>
                <div className="flex min-w-0 items-baseline gap-2">
                    <h1 className="text-md font-semibold text-primary" data-testid="app-title">Pixel Lab</h1>
                    <span className="hidden truncate text-sm text-tertiary sm:inline">Animated dot-matrix icons, loaders and patterns</span>
                </div>
            </button>
            <nav data-testid="view-nav" className="justify-self-center">
                <Tabs
                    selectedKey={view}
                    onSelectionChange={(k) => navigate(k === "builder" ? "/builder" : "/")}
                >
                    <Tabs.List type="button-minimal" size="sm" items={VIEWS}>
                        {(item) => <Tabs.Item {...item} />}
                    </Tabs.List>
                </Tabs>
            </nav>
            <div aria-hidden className="justify-self-end" />
        </header>
    );
}
