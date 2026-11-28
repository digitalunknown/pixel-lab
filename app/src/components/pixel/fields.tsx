import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronDown } from "@untitledui/icons";
import { useSectionOpen } from "@/hooks/use-section-open";
import { Switch as AriaSwitch } from "react-aria-components";
import { cx } from "@/utils/cx";
import { Plus, XClose } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Input } from "@/components/base/input/input";
import { ToggleBase } from "@/components/base/toggle/toggle";

export const Section = ({
    title,
    children,
    id,
    testId,
    badge,
    defaultOpen = true,
}: {
    title: string;
    children: React.ReactNode;
    id?: string;
    testId?: string;
    badge?: React.ReactNode;
    defaultOpen?: boolean;
}) => {
    const sid = id ?? title.toLowerCase().replace(/\s+/g, "-");
    const [open, toggle] = useSectionOpen(sid, defaultOpen);
    const panelId = `section-panel-${sid}`;
    return (
        <section data-section={title} data-section-id={sid} data-expanded={open ? "true" : "false"} className="border-b border-secondary" data-testid={testId}>
            <h3 className="m-0">
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={toggle}
                    data-testid={`section-toggle-${sid}`}
                    className="flex w-full items-center gap-2 px-5 py-4 text-left outline-hidden focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
                >
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                        <span className="text-sm font-semibold text-primary">{title}</span>
                        {badge}
                    </span>
                    <ChevronDown className={cx("size-4 shrink-0 text-fg-quaternary transition-transform duration-200 ease-out motion-reduce:transition-none", open && "rotate-180")} data-section-caret aria-hidden />
                </button>
            </h3>
            <div
                id={panelId}
                data-section-body
                className="grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none"
                style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
            >
                <div className="overflow-hidden">
                    <div className="flex flex-col gap-4 px-5 pb-5">{children}</div>
                </div>
            </div>
        </section>
    );
};

/** Tight stack for consecutive pill rows (sliders, switches, dropdowns). 4px between rows. */
export const FieldGroup = ({ children, testId }: { children: React.ReactNode; testId?: string }) => (
    <div data-field-group data-testid={testId} className="flex flex-col gap-1">
        {children}
    </div>
);

const sliderId = (label: string) => label.toLowerCase().replace(/\s+/g, "-");

const snap = (n: number, min: number, max: number, step: number) => {
    const clamped = Math.min(max, Math.max(min, n));
    if (!step) return clamped;
    const decimals = Math.min(6, (String(step).split(".")[1] || "").length);
    return Math.min(max, Math.max(min, +(min + Math.round((clamped - min) / step) * step).toFixed(decimals)));
};

const formatStep = (n: number, step: number) => {
    const decimals = step >= 1 ? 0 : Math.min(6, (String(step).split(".")[1] || "").length);
    return String(+n.toFixed(decimals));
};

interface SliderFieldProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    onChange: (v: number) => void;
    format?: (v: number) => string;
    /** Optional id for testids; defaults to the label. */
    id?: string;
}

const DRAG_THRESHOLD = 6;

export const SliderField = ({ label, value, min, max, step = 1, onChange, format, id: idProp }: SliderFieldProps) => {
    const id = sliderId(idProp || label);
    const barRef = useRef<HTMLDivElement>(null);
    const labelRef = useRef<HTMLSpanElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const valueRef = useRef(value);
    valueRef.current = value;
    const modeRef = useRef<"idle" | "pending" | "drag">("idle");
    const startRef = useRef({ x: 0, y: 0, value: 0, pointerId: -1 });
    const pendingRef = useRef<number | null>(null);
    const rafRef = useRef(0);
    const [text, setText] = useState(() => formatStep(value, step));
    const [editing, setEditing] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [keyActive, setKeyActive] = useState(false);
    useEffect(() => {
        if (!editing) setText(formatStep(value, step));
    }, [value, step, editing]);
    useEffect(() => {
        if (editing) {
            const el = inputRef.current;
            if (!el) return;
            el.focus();
            el.select();
        }
    }, [editing]);
    useEffect(() => () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }, []);

    const commit = () => {
        const raw = text.trim().replace(/,$/, ".").replace(/%$/, "");
        let n = parseFloat(raw);
        if (!Number.isFinite(n)) {
            setText(formatStep(value, step));
            setEditing(false);
            return;
        }
        // 0–1 sliders: allow typing 25 for 25%.
        if (max <= 1 && n > 1 && n <= 100) n = n / 100;
        n = snap(n, min, max, step);
        onChange(n);
        setText(formatStep(n, step));
        setEditing(false);
    };

    const setFromX = (clientX: number) => {
        const el = barRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const t = r.width <= 0 ? 0 : Math.min(1, Math.max(0, (clientX - r.left) / r.width));
        onChange(snap(min + t * (max - min), min, max, step));
    };

    const flush = (v: number) => {
        pendingRef.current = snap(v, min, max, step);
        if (rafRef.current) return;
        rafRef.current = requestAnimationFrame(() => {
            rafRef.current = 0;
            const n = pendingRef.current;
            if (n != null) onChange(n);
        });
    };

    const valueFromDelta = (clientX: number) => {
        const el = barRef.current;
        if (!el) return startRef.current.value;
        const w = el.getBoundingClientRect().width;
        const t = w <= 0 ? 0 : (clientX - startRef.current.x) / w;
        return startRef.current.value + t * (max - min);
    };

    const onBarDown = (e: PointerEvent<HTMLDivElement>) => {
        if ((e.target as HTMLElement).closest("[data-slider-value]")) return;
        if (e.pointerType !== "touch") e.preventDefault();
        startRef.current = { x: e.clientX, y: e.clientY, value: valueRef.current, pointerId: e.pointerId };
        modeRef.current = "pending";
        if (e.pointerType !== "touch") {
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        }
        barRef.current?.querySelector<HTMLInputElement>("input[type=range]")?.focus({ preventScroll: true });
    };
    const onBarMove = (e: PointerEvent<HTMLDivElement>) => {
        if (modeRef.current === "idle") return;
        if (e.pointerId !== startRef.current.pointerId) return;
        if (modeRef.current === "pending") {
            const dx = e.clientX - startRef.current.x;
            const dy = e.clientY - startRef.current.y;
            if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
            if (Math.abs(dx) <= Math.abs(dy)) {
                // Vertical intent: let the page scroll.
                modeRef.current = "idle";
                return;
            }
            modeRef.current = "drag";
            setDragging(true);
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            e.preventDefault();
            flush(valueFromDelta(e.clientX));
            return;
        }
        if (modeRef.current === "drag") {
            e.preventDefault();
            flush(valueFromDelta(e.clientX));
        }
    };
    const endDrag = (e: PointerEvent<HTMLDivElement>) => {
        if (modeRef.current === "idle") return;
        if (e.pointerId !== startRef.current.pointerId) return;
        if (modeRef.current === "pending") {
            // A tap (no meaningful drag) jumps to the pointer.
            setFromX(e.clientX);
        } else if (modeRef.current === "drag") {
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
                rafRef.current = 0;
            }
            if (pendingRef.current != null) onChange(pendingRef.current);
        }
        try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
        modeRef.current = "idle";
        setDragging(false);
    };

    const onKey = (e: KeyboardEvent) => {
        const span = e.shiftKey ? step * 10 : step;
        let next: number | null = null;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = value - span;
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = value + span;
        else if (e.key === "Home") next = min;
        else if (e.key === "End") next = max;
        else if (e.key === "PageDown") next = value - (max - min) / 10;
        else if (e.key === "PageUp") next = value + (max - min) / 10;
        if (next == null) return;
        e.preventDefault();
        setKeyActive(true);
        onChange(snap(next, min, max, step));
    };

    const display = format ? format(value) : formatStep(value, step);
    const pct = ((value - min) / (max - min || 1)) * 100;
    const active = dragging || keyActive;
    const fill = "color-mix(in srgb, var(--color-fg-primary) 10%, transparent)";
    const [showHandle, setShowHandle] = useState(true);
    useLayoutEffect(() => {
        const barW = barRef.current?.clientWidth ?? 0;
        const labelW = labelRef.current?.offsetWidth ?? 0;
        const handleX = Math.max(6, (pct / 100) * barW - 8);
        // Hide the handle when it would sit in the label (e.g. "Loop | duration").
        setShowHandle(!barW || handleX <= 14 || handleX >= labelW + 28);
    }, [pct, label]);

    return (
        <div className="flex flex-col" data-testid={`slider-${id}`}>
            <div
                ref={barRef}
                role="slider"
                tabIndex={0}
                aria-label={label}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={value}
                aria-valuetext={display}
                data-dragging={active || undefined}
                className={cx(
                    "relative flex h-10 w-full cursor-pointer touch-pan-y items-center justify-between gap-2 overflow-hidden rounded-lg bg-secondary px-3 outline-hidden select-none",
                    "focus-visible:ring-2 focus-visible:ring-brand",
                )}
                style={{ ["--fill" as string]: `${pct}%`, touchAction: "pan-y" }}
                onPointerDown={onBarDown}
                onPointerMove={onBarMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={onKey}
                onBlur={() => setKeyActive(false)}
            >
                <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 z-0 rounded-r-lg"
                    style={{ width: "var(--fill)", background: fill }}
                />
                {showHandle && (
                    <span
                        aria-hidden
                        data-slider-handle
                        className="pointer-events-none absolute top-1/2 z-[2] w-0.5 -translate-y-1/2 rounded-sm transition-[height,background-color] duration-200"
                        style={{
                            left: "max(6px, calc(var(--fill) - 8px))",
                            height: active ? 18 : 14,
                            background: `color-mix(in srgb, var(--color-fg-primary) ${active ? "70%" : "35%"}, transparent)`,
                        }}
                    />
                )}
                <span ref={labelRef} data-slider-label className="relative z-[3] min-w-0 truncate text-sm font-medium text-secondary">{label}</span>
                <span data-testid={`slider-${id}-input`} data-slider-value className="relative z-[3] shrink-0" onPointerDown={(e) => e.stopPropagation()}>
                    {editing ? (
                        <input
                            ref={inputRef}
                            aria-label={`${label} value`}
                            inputMode="decimal"
                            type="text"
                            value={text}
                            className="w-[4.25rem] rounded-md bg-secondary px-1.5 text-right text-sm font-medium text-primary tabular-nums outline-hidden"
                            onChange={(e) => setText(e.target.value)}
                            onBlur={commit}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    commit();
                                }
                                if (e.key === "Escape") {
                                    setText(formatStep(value, step));
                                    setEditing(false);
                                }
                                e.stopPropagation();
                            }}
                        />
                    ) : (
                        <button
                            type="button"
                            tabIndex={-1}
                            className="cursor-text text-sm font-medium text-primary tabular-nums"
                            aria-label={`${label} value, ${display}. Click to type a value.`}
                            onClick={() => setEditing(true)}
                            onDoubleClick={() => setEditing(true)}
                        >
                            {display}
                        </button>
                    )}
                </span>
                <input
                    type="range"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="sr-only"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={(e) => onChange(snap(Number(e.target.value), min, max, step))}
                    onFocus={() => setKeyActive(true)}
                    onBlur={() => setKeyActive(false)}
                />
            </div>
        </div>
    );
};

const isHex = (s: string) => /^#[0-9a-f]{6}$/i.test(s);

export const ColorField = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => {
    const [text, setText] = useState(value);
    useEffect(() => setText(value), [value]);
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-secondary">{label}</span>
            <div className="flex items-center gap-2">
                <span
                    data-testid="swatch"
                    className="relative inline-flex size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-primary ring-inset"
                    style={{ aspectRatio: "1 / 1" }}
                >
                    <input
                        type="color"
                        aria-label={`${label} colour`}
                        value={isHex(value) ? value : "#ffffff"}
                        onChange={(e) => onChange(e.target.value)}
                        className="absolute inset-0 size-full cursor-pointer appearance-none border-0 p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-moz-color-swatch]:border-none"
                    />
                </span>
                <Input
                    size="sm"
                    aria-label={`${label} hex`}
                    value={text}
                    wrapperClassName="w-24"
                    onChange={(v) => {
                        setText(v);
                        const t = v.startsWith("#") ? v : "#" + v;
                        if (isHex(t)) onChange(t.toLowerCase());
                    }}
                />
            </div>
        </div>
    );
};


export const BG_PRESETS: { id: string; label: string; color: string | null }[] = [
    { id: "none", label: "None", color: null },
    { id: "dark", label: "Dark", color: "#0b0b10" },
    { id: "black", label: "Black", color: "#000000" },
    { id: "white", label: "White", color: "#ffffff" },
];

/** Content background as circular swatches. None (default) = transparent fill. */
export const BgSwatches = ({
    bg,
    colorBg,
    onChange,
}: {
    bg: boolean;
    colorBg: string;
    onChange: (p: { bg: boolean; colorBg?: string }) => void;
}) => {
    const hex = isHex(colorBg) ? colorBg.toLowerCase() : "#0b0b10";
    const known = BG_PRESETS.some((p) => p.color && p.color === hex);
    const customActive = bg && !known;
    return (
        <div className="flex flex-col gap-2" data-testid="bg-swatches">
            <span className="text-sm font-medium text-secondary">Background</span>
            <div className="flex flex-wrap items-center gap-2" role="list" aria-label="Background">
                {BG_PRESETS.map((p) => {
                    const active = p.color === null ? !bg : bg && hex === p.color;
                    return (
                        <button
                            key={p.id}
                            type="button"
                            role="listitem"
                            title={p.label}
                            aria-label={p.label}
                            aria-pressed={active}
                            data-testid="bg-swatch"
                            data-bg={p.id}
                            onClick={() => onChange(p.color ? { bg: true, colorBg: p.color } : { bg: false })}
                            className={`relative size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-inset ${active ? "ring-2 ring-border-brand" : "ring-primary"}`}
                            style={{
                                aspectRatio: "1 / 1",
                                background: p.color ?? "conic-gradient(#d4d4d8 25%, #ffffff 0 50%, #d4d4d8 0 75%, #ffffff 0)",
                                backgroundSize: p.color ? undefined : "8px 8px",
                            }}
                        >
                            {p.color === null && (
                                <svg viewBox="0 0 32 32" className="pointer-events-none absolute inset-0 size-full text-fg-error-primary" aria-hidden="true">
                                    <line x1="7" y1="25" x2="25" y2="7" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
                                </svg>
                            )}
                        </button>
                    );
                })}
                <span
                    data-testid="bg-swatch"
                    data-bg="custom"
                    title="Custom"
                    aria-label="Custom background"
                    aria-pressed={customActive}
                    className={`relative inline-flex size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-inset ${customActive ? "ring-2 ring-border-brand" : "ring-primary"}`}
                    style={{ aspectRatio: "1 / 1" }}
                >
                    <input
                        type="color"
                        aria-label="Custom background colour"
                        value={hex}
                        onChange={(e) => onChange({ bg: true, colorBg: e.target.value })}
                        className="absolute inset-0 size-full cursor-pointer appearance-none border-0 p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-moz-color-swatch]:border-none"
                    />
                </span>
            </div>
        </div>
    );
};

export const SwitchField = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => {
    const id = label.toLowerCase().replace(/\s+/g, "-");
    return (
        <div data-testid={`switch-${id}`}>
            <AriaSwitch
                isSelected={value}
                onChange={onChange}
                aria-label={label}
                className="relative flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg bg-secondary px-3 outline-hidden select-none focus-visible:ring-2 focus-visible:ring-brand"
            >
                {({ isSelected, isDisabled, isHovered }) => (
                    <>
                        <span data-switch-label className="min-w-0 truncate text-sm font-medium text-secondary">{label}</span>
                        <ToggleBase size="sm" isSelected={isSelected} isDisabled={isDisabled} isHovered={isHovered} isFocusVisible={false} className="shrink-0" />
                    </>
                )}
            </AriaSwitch>
        </div>
    );
};

/** Up to 3 colours: add / remove swatches, each with a colour picker and hex field. */

export const TextField = ({ label, value, onChange, placeholder, testId }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; testId?: string }) => (
    <label className="flex h-10 w-full items-center justify-between gap-2 rounded-lg bg-secondary px-3" data-testid={testId}>
        <span className="shrink-0 text-sm font-medium text-secondary">{label}</span>
        <input
            type="text"
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-right text-sm font-medium text-primary outline-hidden"
        />
    </label>
);

export const SegmentedField = ({ label, value, items, onChange, testId }: { label: string; value: string; items: { id: string; label: string }[]; onChange: (v: string) => void; testId?: string }) => (
    <div className="flex flex-col gap-1.5" data-testid={testId}>
        <span className="text-sm font-medium text-secondary">{label}</span>
        <div role="radiogroup" aria-label={label} className="grid h-10 grid-cols-4 gap-1 rounded-lg bg-secondary p-1">
            {items.map((it) => {
                const on = it.id === value;
                return (
                    <button
                        key={it.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        data-pos={it.id}
                        onClick={() => onChange(it.id)}
                        className={cx("rounded-md text-xs font-medium outline-hidden focus-visible:ring-2 focus-visible:ring-brand", on ? "bg-primary text-primary shadow-xs" : "text-secondary hover:text-primary")}
                    >
                        {it.label}
                    </button>
                );
            })}
        </div>
    </div>
);

export const FillSwatches = ({
    label,
    value,
    presets,
    onChange,
    testId,
    auto,
    autoOn,
    onAuto,
}: {
    label: string;
    value: string;
    presets: { id: string; label: string; color: string }[];
    onChange: (v: string) => void;
    testId?: string;
    auto?: boolean;
    autoOn?: boolean;
    onAuto?: () => void;
}) => {
    const hex = /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : "#ffffff";
    const known = presets.some((p) => p.color === hex);
    const customActive = !autoOn && !known;
    return (
        <div className="flex flex-col gap-2" data-testid={testId}>
            <span className="text-sm font-medium text-secondary">{label}</span>
            <div className="flex flex-wrap items-center gap-2" role="list" aria-label={label}>
                {auto && (
                    <button
                        type="button"
                        role="listitem"
                        title="Auto"
                        aria-label="Auto"
                        aria-pressed={!!autoOn}
                        data-swatch="auto"
                        onClick={onAuto}
                        className={`relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-[9px] font-semibold text-secondary ring-1 ring-inset ${autoOn ? "ring-2 ring-border-brand" : "ring-primary"}`}
                    >
                        A
                    </button>
                )}
                {presets.map((p) => {
                    const active = !autoOn && hex === p.color;
                    return (
                        <button
                            key={p.id}
                            type="button"
                            role="listitem"
                            title={p.label}
                            aria-label={p.label}
                            aria-pressed={active}
                            data-swatch={p.id}
                            onClick={() => onChange(p.color)}
                            className={`relative size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-inset ${active ? "ring-2 ring-border-brand" : "ring-primary"}`}
                            style={{ background: p.color, aspectRatio: "1 / 1" }}
                        />
                    );
                })}
                <span
                    title="Custom"
                    aria-label="Custom colour"
                    aria-pressed={customActive}
                    className={`relative inline-flex size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-inset ${customActive ? "ring-2 ring-border-brand" : "ring-primary"}`}
                    style={{ aspectRatio: "1 / 1" }}
                >
                    <input
                        type="color"
                        aria-label={`${label} custom`}
                        value={hex}
                        onChange={(e) => onChange(e.target.value)}
                        className="absolute inset-0 size-full cursor-pointer appearance-none border-0 p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-moz-color-swatch]:border-none"
                    />
                </span>
            </div>
        </div>
    );
};

export const PaletteField = ({
    colors,
    onChange,
    max = 3,
}: {
    colors: string[];
    onChange: (c: string[]) => void;
    max?: number;
}) => (
    <div className="flex flex-col gap-3" data-testid="palette">
        <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-secondary">Lit dot colors</span>
            <span className="text-xs text-tertiary">{colors.length} of {max}</span>
        </div>
        {colors.map((c, i) => (
            <div key={i} className="flex items-center gap-2" data-testid="palette-row">
                <div className="flex-1">
                    <ColorField label={`Color ${i + 1}`} value={c} onChange={(v) => onChange(colors.map((x, j) => (j === i ? v : x)))} />
                </div>
                <ButtonUtility
                    size="xs"
                    color="tertiary"
                    icon={XClose}
                    tooltip="Remove color"
                    isDisabled={colors.length <= 1}
                    onPress={() => onChange(colors.filter((_, j) => j !== i))}
                />
            </div>
        ))}
        {colors.length < max && (
            <Button size="sm" color="secondary" iconLeading={Plus} onPress={() => onChange([...colors, colors[colors.length - 1]])}>
                Add color
            </Button>
        )}
    </div>
);

/** Number input for the export size: keeps its own text while typing (so "4" on the way to "40" isn't rejected), commits valid values live, snaps back on blur. */
export const SizeInput = ({ value, onChange, min = 8, max = 512, label, ariaLabel, size = "sm", wrapperClassName, testId }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label?: string; ariaLabel?: string; size?: "sm" | "md"; wrapperClassName?: string; testId?: string }) => {
    const [text, setText] = useState(String(value));
    const [focused, setFocused] = useState(false);
    useEffect(() => {
        if (!focused) setText(String(value));
    }, [value, focused]);
    return (
        <Input
            size={size}
            label={label}
            aria-label={ariaLabel}
            type="number"
            wrapperClassName={wrapperClassName}
            data-testid={testId}
            value={text}
            onFocus={() => setFocused(true)}
            onBlur={() => {
                setFocused(false);
                setText(String(value));
            }}
            onChange={(v) => {
                setText(v);
                const n = parseFloat(v);
                if (n >= min && n <= max) onChange(Math.round(n));
            }}
        />
    );
};
