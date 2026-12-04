import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useSearchParams } from "react-router";
import { Repeat01 } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { FieldGroup, SliderField, SwitchField } from "@/components/pixel/fields";
import { BAKE_COLORS, GALLERY_GLOW, withPaletteColor } from "@/lib/pixel/catalog";
import { DEFAULT_MARQUEE_TEXT } from "@/lib/pixel/pixel-font";
import { buildModel } from "@/lib/pixel/model";
import { clampConfig, viewCells } from "@/lib/pixel/presets";
import { isColorLocked } from "@/lib/pixel/special";
import { isClock, isMarquee } from "@/lib/pixel/text-arts";
import type { DotShape } from "@/lib/pixel/types";
import { cx } from "@/utils/cx";
import { NEXT_IDS, nextExampleById, nextExamples } from "./examples";
import { NextArt, type NextArtHandle } from "./next-art";

const SHAPES: { id: DotShape; label: string }[] = [
    { id: "square", label: "Square" },
    { id: "rounded", label: "Rounded" },
    { id: "round", label: "Round" },
    { id: "diamond", label: "Diamond" },
    { id: "hex", label: "Hex" },
    { id: "plus", label: "Plus" },
];
const SWATCHES = Object.entries(BAKE_COLORS).map(([id, color]) => ({ id, color }));

/** Solid filled media icons — Untitled UI's Play/Pause are stroke-only or boxed. */
const PlayIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden className={className}>
        <path d="M8 4.8v14.4l12-7.2L8 4.8Z" />
    </svg>
);
const PauseIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden className={className}>
        <rect x="6.5" y="5" width="4" height="14" rx="1" />
        <rect x="13.5" y="5" width="4" height="14" rx="1" />
    </svg>
);

function formatSeekTime(s: number) {
    const t = Math.max(0, s);
    const m = Math.floor(t / 60);
    const sec = t - m * 60;
    return `${m}:${sec.toFixed(1).padStart(4, "0")}`;
}

/** Video-style seek bar: a 4px rounded muted track and fill that wraps to 0 when looping (no reverse tween), a thumb scaled to the track, and a time readout. */
function SeekBar({ value, max, onChange, loop = false }: { value: number; max: number; onChange: (t: number) => void; loop?: boolean }) {
    const barRef = useRef<HTMLDivElement>(null);
    const dragging = useRef(false);
    const prevShown = useRef(0);
    const [active, setActive] = useState(false);
    const period = Math.max(0.001, max);
    const shown = loop ? ((value % period) + period) % period : Math.min(Math.max(0, value), period);
    // skip width/left easing when the playhead wraps so it doesn't animate backwards
    const wrapped = loop && prevShown.current - shown > period * 0.5;
    prevShown.current = shown;
    const pct = (shown / period) * 100;
    const at = (clientX: number) => {
        const r = barRef.current!.getBoundingClientRect();
        const u = r.width <= 0 ? 0 : (clientX - r.left) / r.width;
        return Math.max(0, Math.min(period, u * period));
    };
    const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragging.current = true;
        setActive(true);
        onChange(at(e.clientX));
    };
    const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
        if (!dragging.current) return;
        onChange(at(e.clientX));
    };
    const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
        if (!dragging.current) return;
        dragging.current = false;
        setActive(false);
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    };
    return (
        <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
                ref={barRef}
                role="slider"
                tabIndex={0}
                aria-label="Seek"
                aria-valuemin={0}
                aria-valuemax={period}
                aria-valuenow={shown}
                aria-valuetext={`${formatSeekTime(shown)} of ${formatSeekTime(period)}${loop ? ", looping" : ""}`}
                data-testid="seek"
                data-looping={loop || undefined}
                data-dragging={active || undefined}
                className="group relative flex h-11 min-w-0 flex-1 cursor-pointer items-center outline-hidden focus-visible:ring-2 focus-visible:ring-brand sm:h-8"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onKeyDown={(e) => {
                    const step = period / 200;
                    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                        e.preventDefault();
                        onChange(Math.min(period, shown + step));
                    }
                    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                        e.preventDefault();
                        onChange(Math.max(0, shown - step));
                    }
                    if (e.key === "Home") {
                        e.preventDefault();
                        onChange(0);
                    }
                    if (e.key === "End") {
                        e.preventDefault();
                        onChange(period);
                    }
                }}
            >
                <span aria-hidden data-seek-track className="pointer-events-none absolute inset-x-0 h-1 rounded-full bg-fg-quaternary/20" />
                <span
                    aria-hidden
                    data-seek-fill
                    className="pointer-events-none absolute left-0 h-1 rounded-full bg-fg-quaternary/55"
                    style={{ width: `${pct}%`, transition: wrapped ? "none" : undefined }}
                />
                <span
                    aria-hidden
                    data-seek-thumb
                    className={cx(
                        "pointer-events-none absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg-quaternary transition-transform",
                        active ? "scale-125" : "scale-0 group-hover:scale-100 group-focus-visible:scale-100",
                    )}
                    style={{ left: `${pct}%`, transition: wrapped ? "none" : undefined }}
                />
            </div>
            <span className="shrink-0 text-xs tabular-nums text-quaternary" data-testid="seek-time">
                {formatSeekTime(shown)} / {formatSeekTime(period)}
            </span>
        </div>
    );
}

/** Minimal Builder for the ported examples: example, Color, size, display text, dot shape, glow, speed, and playback. */
export function NextBuilder() {
    const [params, setParams] = useSearchParams();
    const examples = useMemo(() => nextExamples(""), []);
    const startId = params.get("example") ?? NEXT_IDS[0];
    const [id, setId] = useState<string>(nextExampleById(startId) ? startId : NEXT_IDS[0]);
    const base = nextExampleById(id)!;
    const [color, setColor] = useState<string | null>(null);
    const [shape, setShape] = useState<DotShape>(base.config.dotShape);
    const [glowOn, setGlowOn] = useState(base.config.glowOn);
    const [glow, setGlow] = useState(base.config.glow);
    const [showOff, setShowOff] = useState(base.config.showOff);
    const [speed, setSpeed] = useState(1);
    const [size, setSize] = useState(5);
    const [text, setText] = useState(base.config.text ?? DEFAULT_MARQUEE_TEXT);
    const [appliedText, setAppliedText] = useState(base.config.text ?? DEFAULT_MARQUEE_TEXT);
    const [playing, setPlaying] = useState(true);
    const [loop, setLoop] = useState(true);
    const [seek, setSeek] = useState(0);
    const artHandle = useRef<NextArtHandle | null>(null);
    useEffect(() => {
        setColor(null);
        setShape(base.config.dotShape);
        setGlowOn(base.config.glowOn);
        setGlow(base.config.glow);
        setShowOff(base.config.showOff);
        setSpeed(1);
        setSize(5);
        const t = base.config.text ?? DEFAULT_MARQUEE_TEXT;
        setText(t);
        setAppliedText(t);
        setPlaying(true);
        setLoop(true);
        setSeek(0);
        setParams({ example: id }, { replace: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);
    useEffect(() => {
        if (!isMarquee(base.config)) return;
        const t = window.setTimeout(() => setAppliedText(text), 250);
        return () => window.clearTimeout(t);
    }, [text, base.config]);
    const locked = isColorLocked(base.config);
    const liveClock = isClock(base.config);
    const config = useMemo(() => {
        let c = clampConfig({ ...base.config, dotShape: shape, glowOn, glow, showOff });
        if (color && !locked) c = withPaletteColor(c, color);
        if (isMarquee(base.config)) c = { ...c, text: appliedText };
        return c;
    }, [base, shape, glowOn, glow, showOff, color, locked, appliedText]);
    const canToggleOff = useMemo(() => buildModel({ ...base.config, showOff: true }).off.length > 0, [base]);
    const period = Math.max(0.001, config.duration);

    const stage = useRef<HTMLDivElement>(null);
    const [box, setBox] = useState({ w: 0, h: 0 });
    useEffect(() => {
        const el = stage.current!;
        const read = () => setBox({ w: el.clientWidth, h: el.clientHeight });
        const ro = new ResizeObserver(read);
        ro.observe(el);
        read();
        return () => ro.disconnect();
    }, []);
    const vc = viewCells(config);
    const wantW = vc.cellsX * size;
    const wantH = vc.cellsY * size;
    const fit = Math.min(1, box.w > 0 ? Math.max(16, box.w - 48) / wantW : 1, box.h > 0 ? Math.max(16, box.h - 48) / wantH : 1);
    const width = Math.max(16, Math.round(wantW * Math.min(1, fit)));

    useEffect(() => {
        if (!playing || liveClock) return;
        let raf = 0;
        const tick = () => {
            const t = artHandle.current?.time() ?? 0;
            setSeek(t);
            if (!loop && t >= period - 1e-3) setPlaying(false);
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [playing, loop, period, liveClock, id]);

    const onSeek = (t: number) => {
        setSeek(t);
        artHandle.current?.setTime(t);
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row" data-testid="builder">
            <div className="flex min-h-80 flex-1 flex-col bg-primary" data-testid="preview">
                <div ref={stage} className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-6" data-testid="stage">
                    {box.w > 0 && <NextArt config={config} width={width} speed={speed} playing={liveClock || playing} loop={loop} handleRef={artHandle} testId="builder-preview" />}
                </div>
                {!liveClock && (
                    <div className="flex shrink-0 items-center gap-3 px-4 py-3 sm:px-5" data-testid="playback">
                        <button
                            type="button"
                            aria-label={playing ? "Pause" : "Play"}
                            data-testid="play-toggle"
                            onClick={() => setPlaying((p) => !p)}
                            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center bg-transparent p-0 sm:h-8 sm:w-8"
                        >
                            <span data-play-face className="flex size-7 items-center justify-center rounded-full bg-fg-primary text-bg-primary sm:size-8">
                                {playing ? <PauseIcon className="size-3.5" /> : <PlayIcon className="size-3.5" />}
                            </span>
                        </button>
                        <SeekBar value={seek} max={period} loop={loop} onChange={onSeek} />
                        <Button
                            size="sm"
                            color="tertiary"
                            aria-label="Loop"
                            aria-pressed={loop}
                            iconLeading={Repeat01}
                            onPress={() => {
                                setLoop((v) => {
                                    if (v) {
                                        const t = artHandle.current?.time() ?? seek;
                                        const w = ((t % period) + period) % period;
                                        artHandle.current?.setTime(w);
                                        setSeek(w);
                                    }
                                    return !v;
                                });
                            }}
                            className={cx(
                                "h-11 w-11 min-h-11 min-w-11 shrink-0 p-0 shadow-none ring-0 before:hidden sm:h-8 sm:w-8 sm:min-h-8 sm:min-w-8 *:data-icon:size-3.5",
                                loop ? "bg-transparent text-primary *:data-icon:text-primary" : "bg-transparent text-fg-quaternary hover:text-fg-quaternary_hover *:data-icon:text-fg-quaternary",
                            )}
                        />
                    </div>
                )}
            </div>
            <aside className="flex w-full shrink-0 flex-col gap-4 border-t border-secondary p-5 lg:w-80 lg:overflow-y-auto lg:border-t-0 lg:border-l" data-testid="controls">
                <Select size="sm" variant="pill" label="Example" items={examples.map((e) => ({ id: e.id, label: e.name }))} selectedKey={id} onSelectionChange={(k) => setId(String(k))}>
                    {(item) => <Select.Item {...item} />}
                </Select>
                {!locked && (
                    <div className="flex flex-col gap-1.5" data-testid="pick-color">
                        <span className="text-sm font-medium text-secondary">Color</span>
                        <div className="flex gap-0 sm:gap-1.5" data-testid="color-swatches">
                            {SWATCHES.map((s) => {
                                const on = (color ?? base.config.colors[0]).toLowerCase() === s.color;
                                return (
                                    <button
                                        key={s.id}
                                        type="button"
                                        aria-label={s.id}
                                        aria-pressed={on}
                                        onClick={() => setColor(s.color)}
                                        className="flex h-11 w-11 shrink-0 items-center justify-center p-0 outline-hidden focus-visible:ring-2 focus-visible:ring-brand sm:h-5 sm:w-5"
                                    >
                                        <span
                                            data-swatch-face
                                            className={cx("size-5 rounded-full ring-offset-2 ring-offset-bg-primary sm:size-5", on && "ring-2 ring-white")}
                                            style={{ background: s.color }}
                                        />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
                {isMarquee(base.config) && <div data-testid="display-text"><Input size="sm" label="Display text" value={text} onChange={setText} /></div>}
                <Select size="sm" variant="pill" label="Dot shape" items={SHAPES} selectedKey={shape} onSelectionChange={(k) => setShape(k as DotShape)}>
                    {(item) => <Select.Item {...item} />}
                </Select>
                <FieldGroup>
                    <SliderField label="Size" value={size} min={2} max={24} step={1} onChange={setSize} format={(v) => `${Math.round(v)}px`} />
                    <SwitchField label="Glow" value={glowOn} onChange={(v) => { setGlowOn(v); if (v && glow < 0.05) setGlow(GALLERY_GLOW); }} />
                    {glowOn && <SliderField label="Glow intensity" value={glow} min={0.05} max={1.5} step={0.05} onChange={setGlow} format={(v) => `${Math.round(v * 100)}%`} />}
                    {canToggleOff && <SwitchField label="Off pixels" value={showOff} onChange={setShowOff} />}
                    {!liveClock && <SliderField label="Speed" value={speed} min={0.25} max={3} step={0.05} onChange={setSpeed} format={(v) => `${v.toFixed(2)}×`} />}
                </FieldGroup>
            </aside>
        </div>
    );
}
