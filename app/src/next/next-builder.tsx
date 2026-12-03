import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { Select } from "@/components/base/select/select";
import { FieldGroup, SliderField, SwitchField } from "@/components/pixel/fields";
import { BAKE_COLORS, withPaletteColor } from "@/lib/pixel/catalog";
import { clampConfig, viewCells } from "@/lib/pixel/presets";
import { isColorLocked } from "@/lib/pixel/special";
import type { DotShape } from "@/lib/pixel/types";
import { cx } from "@/utils/cx";
import { NEXT_IDS, nextExampleById, nextExamples } from "./examples";
import { NextArt } from "./next-art";

const SHAPES: { id: DotShape; label: string }[] = [
    { id: "square", label: "Square" },
    { id: "rounded", label: "Rounded" },
    { id: "round", label: "Round" },
    { id: "diamond", label: "Diamond" },
    { id: "hex", label: "Hex" },
    { id: "plus", label: "Plus" },
];
const SWATCHES = Object.entries(BAKE_COLORS).map(([id, color]) => ({ id, color }));

/** Minimal Builder for the ported examples: example, colour, dot shape, glow and speed, previewed on the shared renderer. */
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
    useEffect(() => {
        setColor(null);
        setShape(base.config.dotShape);
        setGlowOn(base.config.glowOn);
        setGlow(base.config.glow);
        setSpeed(1);
        setParams({ example: id }, { replace: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);
    const locked = isColorLocked(base.config);
    const config = useMemo(() => {
        let c = clampConfig({ ...base.config, dotShape: shape, glowOn, glow });
        if (color && !locked) c = withPaletteColor(c, color);
        return c;
    }, [base, shape, glowOn, glow, color, locked]);

    // preview at a 12px pitch, shrunk to fit the stage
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
    const stageW = box.w;
    // whole-pixel pitch between 8 and 24px that fills ~70% of the stage
    const vc = viewCells(config);
    const pitch = Math.max(8, Math.min(24, Math.floor(Math.min((box.w * 0.7) / vc.cellsX, (Math.max(320, box.h) * 0.7) / vc.cellsY))));
    const width = Math.max(16, Math.round(Math.min(vc.cellsX * pitch, stageW - 48)));

    return (
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row" data-testid="builder">
            <div ref={stage} className="flex min-h-80 flex-1 items-center justify-center bg-primary p-6" data-testid="stage">
                {stageW > 0 && <NextArt config={config} width={width} speed={speed} testId="builder-preview" />}
            </div>
            <aside className="flex w-full shrink-0 flex-col gap-4 border-t border-secondary p-5 lg:w-80 lg:overflow-y-auto lg:border-t-0 lg:border-l" data-testid="controls">
                <Select size="sm" variant="pill" label="Example" items={examples.map((e) => ({ id: e.id, label: e.name }))} selectedKey={id} onSelectionChange={(k) => setId(String(k))}>
                    {(item) => <Select.Item {...item} />}
                </Select>
                <div className="flex flex-col gap-1.5" data-testid="pick-color">
                    <span className="text-sm font-medium text-secondary">Colour{locked ? " (fixed palette)" : ""}</span>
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
                <Select size="sm" variant="pill" label="Dot shape" items={SHAPES} selectedKey={shape} onSelectionChange={(k) => setShape(k as DotShape)}>
                    {(item) => <Select.Item {...item} />}
                </Select>
                <FieldGroup>
                    <SwitchField label="Glow" value={glowOn} onChange={setGlowOn} />
                    {glowOn && <SliderField label="Glow intensity" value={glow} min={0.05} max={1.5} step={0.05} onChange={setGlow} format={(v) => `${Math.round(v * 100)}%`} />}
                    <SliderField label="Speed" value={speed} min={0.25} max={3} step={0.05} onChange={setSpeed} format={(v) => `${v.toFixed(2)}×`} />
                </FieldGroup>
                <p className="text-xs text-tertiary">Export, save and the full editor come back in a later pass.</p>
            </aside>
        </div>
    );
}
