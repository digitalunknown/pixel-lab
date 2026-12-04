import { useMemo } from "react";
import { useNavigate } from "react-router";
import { NextCard } from "./next-card";
import { nextExamples } from "./examples";

export function NextGallery() {
    const navigate = useNavigate();
    const examples = useMemo(() => nextExamples(), []);
    return (
        <div className="min-h-0 flex-1 overflow-y-auto" data-testid="gallery">
            <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-[4px] px-5 py-6 md:grid-cols-3" data-testid="gallery-feed">
                {examples.map((e) => (
                    <NextCard key={e.id} example={e} onOpen={(id) => navigate(`/builder?example=${encodeURIComponent(id)}`)} />
                ))}
            </div>
        </div>
    );
}
