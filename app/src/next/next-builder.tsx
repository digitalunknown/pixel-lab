import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { PauseCircle, Play } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { FieldGroup, SliderField, SwitchField } from "@/components/pixel/fields";
import { BAKE_COLORS, withPaletteColor } from "@/lib/pixel/catalog";
import { DEFAULT_MARQUEE_TEXT } from "@/lib/pixel/pixel-font";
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
        let c = clampConfig({ ...base.config, dotShape: shape, glowOn, glow });
        if (color && !locked) c = withPaletteColor(c, color);
        if (isMarquee(base.config)) c = { ...c, text: appliedText };
        return c;
    }, [base, shape, glowOn, glow, color, locked, appliedText]);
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
                    <div className="flex shrink-0 items-center gap-2 border-t border-secondary px-4 py-3 sm:gap-3 sm:px-5" data-testid="playback">
                        <Button
                            size="sm"
                            color="secondary"
                            aria-label={playing ? "Pause" : "Play"}
                            iconLeading={playing ? PauseCircle : Play}
                            onPress={() => setPlaying((p) => !p)}
                            className="min-h-11 min-w-11 shrink-0 sm:min-h-9 sm:min-w-9"
                        />
                        <div className="min-w-0 flex-1">
                            <SliderField
                                label="Seek"
                                value={Math.min(period, seek)}
                                min={0}
                                max={period}
                                step={period / 200}
                                onChange={onSeek}
                                format={(v) => `${v.toFixed(2)}s`}
                            />
                        </div>
                        <div className="w-28 shrink-0 sm:w-32">
                            <SwitchField label="Loop" value={loop} onChange={setLoop} />
                        </div>
                    </div>
                )}
            </div>
            <aside className="flex w-full shrink-0 flex-col gap-4 border-t border-secondary p-5 lg:w-80 lg:overflow-y-auto lg:border-t-0 lg:border-l" data-testid="controls">
                <Select size="sm" variant="pill" label="Example" items={examples.map((e) => ({ id: e.id, label: e.name }))} selectedKey={id} onSelectionChange={(k) => setId(String(k))}>
                    {(item) => <Select.Item {...item} />}
                </Select>
                <div className="flex flex-col gap-1.5" data-testid="pick-color">
                    <span className="text-sm font-medium text-secondary">Color{locked ? " (fixed palette)" : ""}</span>
                    <div className="flex gap-2">
                        {SWATCHES.map((s) => {
                            const on = !locked && (color ?? base.config.colors[0]).toLowerCase() === s.color;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    aria-label={s.id}
                                    aria-pressed={on}
                                    disabled={locked}
                                    onClick={() => setColor(s.color)}
                                    className={cx("size-11 rounded-full ring-offset-2 ring-offset-bg-primary outline-hidden focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-30 sm:size-8", on && "ring-2 ring-white")}
                                    style={{ background: s.color }}
                                />
                            );
                        })}
                    </div>
                </div>
                {isMarquee(base.config) && <div data-testid="display-text"><Input size="sm" label="Display text" value={text} onChange={setText} /></div>}
                <Select size="sm" variant="pill" label="Dot shape" items={SHAPES} selectedKey={shape} onSelectionChange={(k) => setShape(k as DotShape)}>
                    {(item) => <Select.Item {...item} />}
                </Select>
                <FieldGroup>
                    <SliderField label="Size" value={size} min={2} max={24} step={1} onChange={setSize} format={(v) => `${Math.round(v)}px`} />
                    <SwitchField label="Glow" value={glowOn} onChange={setGlowOn} />
                    {glowOn && <SliderField label="Glow intensity" value={glow} min={0.05} max={1.5} step={0.05} onChange={setGlow} format={(v) => `${Math.round(v * 100)}%`} />}
                    <SliderField label="Speed" value={speed} min={0.25} max={3} step={0.05} onChange={setSpeed} format={(v) => `${v.toFixed(2)}×`} />
                </FieldGroup>
                <p className="text-xs text-tertiary">Export, save and the full editor come back in a later pass.</p>
            </aside>
        </div>
    );
}
