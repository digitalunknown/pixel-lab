import { useEffect, useRef, type MutableRefObject } from "react";
import type { Config } from "@/lib/pixel/types";
import { viewCells } from "@/lib/pixel/presets";
import { canvasBox, renderer, type Card, type CardOpts } from "./renderer";

export type NextArtHandle = {
    card: () => Card | null;
    time: () => number;
    setTime: (t: number) => void;
};

/** One dot-matrix drawn by the shared renderer. `width` is CSS px; height follows the art's aspect. */
export function NextArt({
    config,
    width,
    speed = 1,
    playing = true,
    loop = true,
    freezeAt,
    className,
    testId,
    handleRef,
}: {
    config: Config;
    width: number;
    speed?: number;
    playing?: boolean;
    loop?: boolean;
    freezeAt?: number;
    className?: string;
    testId?: string;
    handleRef?: MutableRefObject<NextArtHandle | null>;
}) {
    const ref = useRef<HTMLCanvasElement>(null);
    const card = useRef<Card | null>(null);
    const cells = viewCells(config);
    const height = Math.max(1, Math.round(width * (cells.cellsY / Math.max(1, cells.cellsX))));
    const freeze = typeof location !== "undefined" ? new URLSearchParams(location.search).get("t") : null;
    const opts: CardOpts = { speed, playing, loop, freezeAt: freezeAt ?? (freeze != null ? Number(freeze) : null) };

    useEffect(() => {
        const r = renderer();
        card.current = r.add(ref.current!, config, opts);
        r.setSize(card.current, width, height);
        if (handleRef) {
            handleRef.current = {
                card: () => card.current,
                time: () => (card.current ? r.timeOf(card.current) : 0),
                setTime: (t) => {
                    if (card.current) r.setTime(card.current, t);
                },
            };
        }
        return () => {
            if (handleRef) handleRef.current = null;
            if (card.current) r.remove(card.current);
            card.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        if (card.current) renderer().update(card.current, config, opts);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [config, speed, playing, loop]);
    useEffect(() => {
        if (card.current) renderer().setSize(card.current, width, height);
    }, [width, height]);

    // the canvas may be larger than the art (see MIN_SIDE); a negative margin keeps the layout at the art's size
    const dpr = typeof window !== "undefined" ? Math.min(3, window.devicePixelRatio || 1) : 1;
    const box = canvasBox(width, height, dpr);
    // same rounding as Renderer.sizeCard so the art lands on whole device pixels inside the canvas
    const mx = Math.floor((box.W - Math.max(1, Math.round(width * dpr))) / 2) / dpr;
    const my = Math.floor((box.H - Math.max(1, Math.round(height * dpr))) / 2) / dpr;
    return (
        <span className={className} data-testid={testId} data-renderer="next" style={{ width, height, display: "block", position: "relative" }}>
            <canvas ref={ref} style={{ position: "absolute", left: -mx, top: -my, width: box.cssW, height: box.cssH, display: "block", pointerEvents: "none" }} />
        </span>
    );
}
