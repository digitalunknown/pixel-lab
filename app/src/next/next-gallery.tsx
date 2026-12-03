import { useMemo } from "react";
import { useNavigate } from "react-router";
import { NextCard } from "./next-card";
import { nextExamples } from "./examples";

export function NextGallery() {
    const navigate = useNavigate();
    const examples = useMemo(() => nextExamples(), []);
    return (
        <div className="min-h-0 flex-1 overflow-y-auto" data-testid="gallery">
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-5 py-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="gallery-feed">
                {examples.map((e) => (
                    <NextCard key={e.id} example={e} onOpen={(id) => navigate(`/builder?example=${encodeURIComponent(id)}`)} />
                ))}
            </div>
        </div>
    );
}
