import { memo, useDeferredValue, useEffect, useMemo, useState, type FC, type ReactNode, type SVGProps } from "react";
import { Shuffle01 } from "@untitledui/icons";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Select } from "@/components/base/select/select";
import { Tabs } from "@/components/application/tabs/tabs";
import { ART_BY_ID, artsOfKind } from "@/lib/pixel/arts";
import { GRADIENT_PRESETS, sameGradient } from "@/lib/pixel/gradients";
import { DEFAULT_OFF_OPACITY, LOADER_PRESETS, MAIN_LOADER_PRESETS, MORE_LOADER_PRESETS, applyLoaderPreset, kindDefaults, motionThumbConfig, thumbConfig, withLockedColors } from "@/lib/pixel/presets";
import { isMarquee } from "@/lib/pixel/text-arts";
import { Input } from "@/components/base/input/input";
import { nearestPackT, packFromT, packLabel, tFromPack } from "@/lib/pixel/pack";
import { isChoreographed, isColorLocked, isFlame, isPacman, isRocket, isUsFlag } from "@/lib/pixel/special";
import { DIRECTIONS, FLYOUT_DIRECTIONS, RHYTHM_BY_ID, isFlyoutDir, selectableRhythms } from "@/lib/pixel/rhythms";
import type { ColorMap, Config, DotShape, Easing, Kind } from "@/lib/pixel/types";
import { BgSwatches, ColorField, FieldGroup, PaletteField, Section, SliderField, SwitchField } from "./fields";
import { useCoarsePointer } from "./pixel-img";
import { PresetTile } from "./preset-tile";

interface Props {
    config: Config;
    presetId: string | null;
    dirty?: Iterable<string>;
    onChange: (patch: Partial<Config>) => void;
    onReplace: (cfg: Config, name: string, presetId?: string | null) => void;
    tilePreview?: boolean;
    onTilePreview?: (v: boolean) => void;
    onPickerTab?: (tab: string) => void;
}

const EASINGS: { id: Easing; label: string }[] = [
    { id: "smooth", label: "Smooth" },
    { id: "linear", label: "Linear" },
    { id: "steps", label: "Steps (4 levels)" },
];
const COLOR_MAPS: { id: ColorMap; label: string; hint: string }[] = [
    { id: "motion", label: "Along motion", hint: "Color 1 → last color, in the order dots animate." },
    { id: "grid", label: "Across grid", hint: "Diagonal gradient, top-left → bottom-right." },
    { id: "scatter", label: "Scatter", hint: "Each dot gets one palette color at random (seeded)." },
];

const shapeIcon = (paths: ReactNode): FC<SVGProps<SVGSVGElement>> => {
    const Icon = (props: SVGProps<SVGSVGElement>) => (
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" {...props}>
            {paths}
        </svg>
    );
    Icon.displayName = "ShapeIcon";
    return Icon;
};
const SquareShapeIcon = shapeIcon(<rect x="2" y="2" width="12" height="12" />);
const RoundedShapeIcon = shapeIcon(<rect x="2" y="2" width="12" height="12" rx="3" />);
const RoundShapeIcon = shapeIcon(<circle cx="8" cy="8" r="6" />);
const DiamondShapeIcon = shapeIcon(<polygon points="8,1.5 14.5,8 8,14.5 1.5,8" />);
const HexShapeIcon = shapeIcon(<polygon points="4.5,2 11.5,2 15,8 11.5,14 4.5,14 1,8" />);
const PlusShapeIcon = shapeIcon(<polygon points="6,1.5 10,1.5 10,6 14.5,6 14.5,10 10,10 10,14.5 6,14.5 6,10 1.5,10 1.5,6 6,6" />);

const SHAPES: { id: DotShape; label: string; icon: FC<SVGProps<SVGSVGElement>> }[] = [
    { id: "square", label: "Square", icon: SquareShapeIcon },
    { id: "rounded", label: "Rounded", icon: RoundedShapeIcon },
    { id: "round", label: "Round", icon: RoundShapeIcon },
    { id: "diamond", label: "Diamond", icon: DiamondShapeIcon },
    { id: "hex", label: "Hex", icon: HexShapeIcon },
    { id: "plus", label: "Plus", icon: PlusShapeIcon },
];
type PickerTab = Kind | "more";
const PICKER_TABS: { id: PickerTab; label: string }[] = [
    { id: "loader", label: "Loaders" },
    { id: "icon", label: "Icons" },
    { id: "pattern", label: "Patterns" },
    { id: "more", label: "More" },
];
const isMoreCfg = (cfg: Config) => isPacman(cfg) || isUsFlag(cfg) || isRocket(cfg) || isFlame(cfg);

const Pick = <T extends string>({ label, value, items, onChange }: { label: string; value: T; items: { id: T; label: string; icon?: FC<SVGProps<SVGSVGElement>> }[]; onChange: (v: T) => void }) => (
    <div data-testid={`pick-${label.toLowerCase().replace(/\s+/g, "-")}`}>
        <Select size="sm" variant="pill" label={label} items={items} selectedKey={value} onSelectionChange={(k) => onChange(k as T)}>
            {(item) => <Select.Item {...item} />}
        </Select>
    </div>
);

function ControlsPanelImpl({ config: c, presetId, dirty, onChange, onReplace, tilePreview = false, onTilePreview, onPickerTab }: Props) {
    const art = ART_BY_ID[c.art];
    const set = onChange;
    const derivedTab: PickerTab = isMoreCfg(c) ? "more" : c.kind;
    const [tabHold, setTabHold] = useState<PickerTab | null>(null);
    const tab = tabHold ?? derivedTab;
    useEffect(() => {
        onPickerTab?.(tab);
    }, [tab, onPickerTab]);
    useEffect(() => {
        if (isMoreCfg(c)) setTabHold(null);
    }, [c.art, c.rhythm]);
    const arts = useMemo(() => artsOfKind(c.kind), [c.kind]);

    // Icon / pattern thumbnails follow the current config (including grid density) but lag a frame or two behind slider drags.
    const dc = useDeferredValue(c);
    const thumbCfg = (id: string): Config => thumbConfig(dc, id);
    const coarse = useCoarsePointer();
    const colorView = withLockedColors(c);
    const sectionTitle = "Presets";

    return (
        <div className="flex flex-col">
            <Section id="presets" title={sectionTitle} testId="section-presets">
                <Tabs selectedKey={tab} onSelectionChange={(k) => {
                    const next = k as PickerTab;
                    if (next === "more") {
                        setTabHold("more");
                        return;
                    }
                    setTabHold(null);
                    if (next === c.kind && !isMoreCfg(c)) return;
                    const d = kindDefaults(next, c, dirty);
                    onReplace(d, next === "loader" ? LOADER_PRESETS[0].name : ART_BY_ID[d.art]?.label ?? "Untitled", next === "loader" ? LOADER_PRESETS[0].id : d.art);
                }}>
                    <Tabs.List type="button-minimal" size="sm" fullWidth items={PICKER_TABS.map((k) => ({ id: k.id, label: k.label }))}>
                        {(item) => <Tabs.Item {...item} />}
                    </Tabs.List>
                </Tabs>
                {tab === "loader" ? (
                    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Presets">
                        {MAIN_LOADER_PRESETS.map((p) => (
                            <PresetTile
                                key={p.id}
                                cfg={withLockedColors(applyLoaderPreset(p, dc, dirty))}
                                label={p.name}
                                active={presetId === p.id}
                                onClick={() => onReplace(applyLoaderPreset(p, c, dirty), p.name, p.id)}
                            />
                        ))}
                    </div>
                ) : tab === "more" ? (
                    <div className="grid grid-cols-3 gap-2" role="group" aria-label="More presets" data-testid="more-presets">
                        {MORE_LOADER_PRESETS.map((p) => (
                            <PresetTile
                                key={p.id}
                                cfg={withLockedColors(applyLoaderPreset(p, dc, dirty))}
                                label={p.name}
                                active={presetId === p.id}
                                onClick={() => onReplace(applyLoaderPreset(p, c, dirty), p.name, p.id)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Presets">
                        {arts.map((a) => (
                            <PresetTile key={a.id} cfg={thumbCfg(a.id)} label={a.label} active={c.art === a.id} onClick={() => onReplace({ ...c, art: a.id }, a.label, a.id)} />
                        ))}
                    </div>
                )}
                {tab === "pattern" && (
                    <SwitchField label="Preview tile" value={tilePreview} onChange={(v) => onTilePreview?.(v)} />
                )}
            </Section>

            <Section id="color" title="Color">
                {isColorLocked(c) && (
                    <p className="text-xs text-tertiary" data-testid="color-locked-note">
                        {isPacman(c) ? "Colors are fixed for Pac-Man" : isUsFlag(c) ? "Colors are fixed for the US Flag" : isRocket(c) ? "Colors are fixed for Rocket" : isFlame(c) ? "Colors are fixed for Flame" : "Colors are fixed for this preset"}
                    </p>
                )}
                <div
                    data-testid="color-custom"
                    aria-disabled={isColorLocked(c) || undefined}
                    className={isColorLocked(c) ? "pointer-events-none opacity-40" : undefined}
                >
                <div className="grid grid-cols-3 gap-2" data-testid="gradient-presets" role="list" aria-label="Color presets">
                    {GRADIENT_PRESETS.map((g) => (
                        <PresetTile
                            key={g.id}
                            cfg={{ ...dc, colors: g.colors, colorOff: g.colorOff }}
                            label={g.name}
                            active={sameGradient(g, colorView.colors, colorView.colorOff)}
                            onClick={() => {
                                const patch: Partial<Config> = { colors: g.colors, colorOff: g.colorOff };
                                const dirtySet = dirty ? new Set(dirty) : new Set<string>();
                                if (!dirtySet.has("offOpacity")) patch.offOpacity = DEFAULT_OFF_OPACITY;
                                set(patch);
                            }}
                            testId="gradient-preset"
                            dataGradient={g.id}
                            dataOff={g.colorOff}
                        />
                    ))}
                </div>
                <PaletteField colors={colorView.colors} onChange={(colors) => set({ colors })} />
                {c.showOff && <div data-testid="color-off-field"><ColorField label="Off" value={colorView.colorOff} onChange={(v) => set({ colorOff: v })} /></div>}
                </div>
                <BgSwatches bg={c.bg} colorBg={c.colorBg} onChange={(p) => set(p)} />
                <FieldGroup testId="group-color-switches">
                    <div data-testid="color-off">
                        <SwitchField label="Off dots" value={c.showOff} onChange={(v) => set({ showOff: v })} />
                    </div>
                    <div data-testid="color-glow">
                        <SwitchField label="Glow" value={c.glowOn} onChange={(v) => set({ glowOn: v })} />
                    </div>
                </FieldGroup>
                {c.colors.length > 1 && !isColorLocked(c) && (
                    <div className="flex flex-col gap-1.5" aria-disabled={isColorLocked(c) || undefined}>
                        <Pick
                            label="Color mapping"
                            value={c.colorMap}
                            items={COLOR_MAPS}
                            onChange={(v) => set({ colorMap: v })}
                        />
                        <p className="text-xs text-tertiary">{COLOR_MAPS.find((m) => m.id === c.colorMap)?.hint}</p>
                    </div>
                )}
                <FieldGroup testId="group-color-sliders">
                    {c.showOff && <SliderField label="Off opacity" value={c.offOpacity} min={0} max={1} step={0.02} onChange={(v) => set({ offOpacity: v })} format={(v) => `${Math.round(v * 100)}%`} />}
                    {c.glowOn && <SliderField label="Glow intensity" value={c.glow} min={0.05} max={1.5} step={0.05} onChange={(v) => set({ glow: v })} format={(v) => `${Math.round(v * 100)}%`} />}
                    {c.bg && <SliderField label="Corner radius" value={c.bgRadius} min={0} max={6} step={0.25} onChange={(v) => set({ bgRadius: v })} format={(v) => `${v} dots`} />}
                    <SliderField label="Padding" value={c.padding} min={0} max={4} step={0.5} onChange={(v) => set({ padding: v })} format={(v) => `${v} dots`} />
                </FieldGroup>
            </Section>

            <Section id="motion" title="Motion">
                {isChoreographed(c) ? (
                    <p className="text-xs text-tertiary" data-testid="motion-locked-note">Motion is fixed for this preset</p>
                ) : (
                    <div className="grid grid-cols-3 gap-2" data-testid="motion-presets" role="list" aria-label="Motion presets">
                        {selectableRhythms(c.kind).map((r) => (
                            <PresetTile
                                key={r.id}
                                cfg={motionThumbConfig(dc, r.id)}
                                label={r.label}
                                active={c.rhythm === r.id}
                                play={c.rhythm === r.id}
                                animateInView={coarse}
                                onClick={() => {
                                    const d = RHYTHM_BY_ID[r.id];
                                    if (!d) { set({ rhythm: r.id }); return; }
                                    const direction = r.id === "flyout" && !isFlyoutDir(c.direction) ? d.defaultDirection : d.defaultDirection;
                                    set({ rhythm: r.id, direction, stagger: d.defaultStagger });
                                }}
                                testId={`motion-thumb-${r.id}`}
                            />
                        ))}
                    </div>
                )}
                {c.rhythm !== "none" && (
                    <FieldGroup testId="group-motion-dropdowns">
                        <Pick label="Easing" value={c.easing} items={EASINGS} onChange={(v) => set({ easing: v })} />
                        {!isChoreographed(c) && (
                            <Pick
                                label="Direction"
                                value={c.direction}
                                items={c.rhythm === "flyout" ? FLYOUT_DIRECTIONS : DIRECTIONS}
                                onChange={(v) => set({ direction: v })}
                            />
                        )}
                    </FieldGroup>
                )}
                {c.rhythm !== "none" && (
                    <FieldGroup testId="group-motion-sliders">
                        {isMarquee(c) && (
                            <Input size="sm" label="Text" value={c.text ?? ""} onChange={(v) => set({ text: v })} data-testid="marquee-text" />
                        )}
                        <SliderField label="Loop duration" value={c.duration} min={0.4} max={20} step={0.1} onChange={(v) => set({ duration: v })} format={(v) => `${v.toFixed(1)}s`} />
                        {c.rhythm !== "flyout" && !isChoreographed(c) && (
                            <>
                                <SliderField label={c.rhythm === "sparkle" ? "Randomness" : "Stagger"} value={c.stagger} min={0} max={1} step={0.05} onChange={(v) => set({ stagger: v })} format={(v) => `${Math.round(v * 100)}%`} />
                                <SliderField label="Dim level" value={c.floor} min={0} max={1} step={0.05} onChange={(v) => set({ floor: v })} format={(v) => `${Math.round(v * 100)}%`} />
                                <div className="flex items-center gap-2">
                                    <div className="min-w-0 flex-1">
                                        <SliderField label="Seed" value={c.seed} min={1} max={99} onChange={(v) => set({ seed: v })} />
                                    </div>
                                    <ButtonUtility
                                        tooltip="Shuffle seed"
                                        icon={Shuffle01}
                                        size="sm"
                                        color="tertiary"
                                        data-testid="seed-shuffle"
                                        className="size-10 shrink-0 rounded-lg bg-secondary p-0 shadow-none ring-0 [box-shadow:none] outline-hidden hover:bg-primary_hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                                        onPress={() => set({ seed: 1 + Math.floor(Math.random() * 99) })}
                                    />
                                </div>
                            </>
                        )}
                    </FieldGroup>
                )}
            </Section>

            <Section id="dots" title="Dots">
                <FieldGroup testId="group-dots-density">
                    <SliderField
                        label="Density"
                        value={tFromPack(c.dotSize, c.gap) ?? nearestPackT(c.dotSize, c.gap)}
                        min={0}
                        max={1}
                        step={0.05}
                        onChange={(v) => set(packFromT(v))}
                        format={() => {
                            const t = tFromPack(c.dotSize, c.gap);
                            return t == null ? "Custom" : packLabel(t);
                        }}
                    />
                </FieldGroup>
                <Pick label="Dot shape" value={c.dotShape} items={SHAPES} onChange={(v) => set({ dotShape: v })} />
                <FieldGroup testId="group-dots-sliders">
                    <SliderField label="Dot size" value={c.dotSize} min={1} max={16} step={0.5} onChange={(v) => set({ dotSize: v })} />
                    <SliderField label="Gap" value={c.gap} min={0} max={12} step={0.5} onChange={(v) => set({ gap: v })} />
                </FieldGroup>
            </Section>

            <Section id="shape" defaultOpen={false} title="Shape">
                <FieldGroup testId="group-shape-switches">
                    <SwitchField label="Flip X" value={c.flipX} onChange={(v) => set({ flipX: v })} />
                    <SwitchField label="Flip Y" value={c.flipY} onChange={(v) => set({ flipY: v })} />
                    <SwitchField label="Invert" value={c.invert} onChange={(v) => set({ invert: v })} />
                </FieldGroup>
                <FieldGroup testId="group-shape-sliders">
                    {isUsFlag(c) || isRocket(c) || isFlame(c) || isPacman(c) ? (
                        <p className="text-xs text-tertiary" data-testid="grid-locked-note">Uses the shared 9×9 grid</p>
                    ) : (
                        <>
                    <SliderField label="Columns" value={c.cols} min={3} max={48} onChange={(v) => set({ cols: v })} />
                    <SliderField label="Rows" value={c.rows} min={3} max={48} onChange={(v) => set({ rows: v })} />
                        </>
                    )}
                    {art?.params.includes("weight") && <SliderField label="Stroke weight" value={c.weight} min={1} max={4} step={0.5} onChange={(v) => set({ weight: v })} format={(v) => `${v} cell`} />}
                    {art?.params.includes("scale") && <SliderField label="Scale" value={c.scale} min={1} max={8} onChange={(v) => set({ scale: v })} />}
                    {art?.params.includes("density") && <SliderField label="Fill density" value={c.density} min={0} max={1} step={0.05} onChange={(v) => set({ density: v })} format={(v) => `${Math.round(v * 100)}%`} />}
                </FieldGroup>
            </Section>

        </div>
    );
}

export const ControlsPanel = memo(ControlsPanelImpl);
