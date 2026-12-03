import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Tabs } from "@/components/application/tabs/tabs";
import { GalleryCard } from "@/components/pixel/gallery-card";
import { GALLERY_EXAMPLES, GALLERY_FILTERS, GALLERY_SECTIONS, type GalleryFilter } from "@/lib/pixel/catalog";
import type { Config } from "@/lib/pixel/types";
import { addItem, loadLibrary, saveLibrary } from "@/lib/pixel/library";

export function GalleryScreen() {
    const navigate = useNavigate();
    const [filter, setFilter] = useState<GalleryFilter>("all");
    const sections = useMemo(
        () => GALLERY_SECTIONS.filter((s) => filter === "all" || s.id === filter).map((s) => ({
            ...s,
            items: GALLERY_EXAMPLES.filter((e) => e.tab === s.id),
        })),
        [filter],
    );

    const onSave = useCallback((name: string, config: Config) => {
        const items = loadLibrary();
        const next = addItem(items, name, config);
        saveLibrary(next.items);
    }, []);

    const onRemix = useCallback((name: string, config: Config, sourceId: string) => {
        navigate("/builder", { state: { remix: { name, config, sourceId } } });
    }, [navigate]);

    return (
        <div className="min-h-0 flex-1 overflow-y-auto" data-testid="gallery">
            <div className="sticky top-0 z-10 border-b border-secondary bg-primary px-5 py-3">
                <div data-testid="gallery-filter">
                    <Tabs selectedKey={filter} onSelectionChange={(k) => setFilter(k as GalleryFilter)}>
                        <Tabs.List type="button-minimal" size="sm" items={[...GALLERY_FILTERS]}>
                            {(item) => <Tabs.Item {...item} />}
                        </Tabs.List>
                    </Tabs>
                </div>
            </div>
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-6">
                {sections.map((s) => (
                    <section key={s.id} data-testid={`gallery-section-${s.id}`} aria-labelledby={`gallery-heading-${s.id}`}>
                        <h2 id={`gallery-heading-${s.id}`} className="mb-4 text-sm font-semibold text-secondary">{s.label}</h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4 xl:grid-cols-4">
                            {s.items.map((example) => (
                                <GalleryCard key={example.id} example={example} onSave={onSave} onRemix={onRemix} />
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
}
