import { useCallback } from "react";
import { useNavigate } from "react-router";
import { GalleryCard } from "@/components/pixel/gallery-card";
import { GALLERY_EXAMPLES } from "@/lib/pixel/catalog";
import type { Config } from "@/lib/pixel/types";
import { addItem, loadLibrary, saveLibrary } from "@/lib/pixel/library";

export function GalleryScreen() {
    const navigate = useNavigate();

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
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-5 py-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="gallery-feed">
                {GALLERY_EXAMPLES.map((example) => (
                    <GalleryCard key={example.id} example={example} onSave={onSave} onRemix={onRemix} />
                ))}
            </div>
        </div>
    );
}
