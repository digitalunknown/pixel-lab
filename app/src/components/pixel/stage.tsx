import { memo, useLayoutEffect, useRef, useState, type FC, type ReactNode } from "react";
import { ChevronDown, Contrast01, RefreshCw01, Save01 } from "@untitledui/icons";
import type { Selection } from "react-aria-components";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Dropdown } from "@/components/base/dropdown/dropdown";
import type { Config } from "@/lib/pixel/types";
import { PixelCanvas } from "./pixel-canvas";

type Surface = "app" | "dark" | "light" | "checker";
export const PREVIEW_SIZES = [16, 24, 32, 48, 64, 96, 128, 256];

const surfaceClass: Record<Surface, string> = {
    app: "bg-transparent",
    dark: "bg-neutral-950",
    light: "bg-white",
    checker: "bg-[#f2f2f4] [background-image:conic-gradient(#e2e2e6_25%,transparent_0_50%,#e2e2e6_0_75%,transparent_0)] [background-size:20px_20px]",
};

const SURFACES: { id: Surface; label: string }[] = [
    { id: "app", label: "App" },
    { id: "dark", label: "Dark" },
    { id: "light", label: "Light" },
    { id: "checker", label: "Checker" },
];


/** Scale the preview down to the well when the graphic would overflow. */
function FitToWell({ children }: { children: ReactNode }) {
    const wellRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const [fit, setFit] = useState({ scale: 1, w: 0, h: 0 });
    useLayoutEffect(() => {
        const well = wellRef.current;
        const inner = innerRef.current;
        if (!well || !inner) return;
        const measure = () => {
            const ww = well.clientWidth;
            const wh = well.clientHeight;
            const iw = inner.offsetWidth;
            const ih = inner.offsetHeight;
            if (ww < 1 || wh < 1 || iw < 1 || ih < 1) return;
            const scale = Math.min(1, ww / iw, wh / ih);
            setFit((prev) => {
                const w = iw * scale;
                const h = ih * scale;
                if (Math.abs(prev.scale - scale) < 0.005 && Math.abs(prev.w - w) < 0.5 && Math.abs(prev.h - h) < 0.5) return prev;
                return { scale, w, h };
            });
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(well);
        ro.observe(inner);
        return () => ro.disconnect();
    }, [children]);
    const scaled = fit.scale < 0.995;
    return (
        <div ref={wellRef} className="flex h-full w-full items-center justify-center overflow-hidden" data-testid="preview-well">
            <div
                data-testid="preview-fit"
                data-fit-scale={fit.scale.toFixed(3)}
                style={scaled ? { width: fit.w, height: fit.h, display: "flex", alignItems: "center", justifyContent: "center" } : undefined}
            >
                <div ref={innerRef} style={scaled ? { transform: `scale(${fit.scale})`, transformOrigin: "center center" } : undefined}>
                    {children}
                </div>
            </div>
        </div>
    );
}

function Menu({
    label,
    value,
    items,
    onChange,
    trigger,
    testId: _testId,
}: {
    label: string;
    value: string;
    items: { id: string; label: string }[];
    onChange: (id: string) => void;
    testId?: string;
    trigger: ReactNode;
}) {
    return (
        <Dropdown.Root>
            {trigger}
            <Dropdown.Popover className="w-40" placement="bottom left">
                <Dropdown.Menu
                    aria-label={label}
                    selectionMode="single"
                    selectedKeys={new Set([value])}
                    onSelectionChange={(keys: Selection) => {
                        if (keys === "all") return;
                        const k = [...keys][0];
                        if (k != null) onChange(String(k));
                    }}
                >
                    {items.map((it) => (
                        <Dropdown.Item key={it.id} id={it.id} label={it.label} />
                    ))}
                </Dropdown.Menu>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
}

function IconMenu({
    icon: Icon,
    label,
    value,
    items,
    onChange,
    testId,
}: {
    icon: FC<{ className?: string }>;
    label: string;
    value: string;
    items: { id: string; label: string }[];
    onChange: (id: string) => void;
    testId?: string;
}) {
    return (
        <Menu
            label={label}
            value={value}
            items={items}
            onChange={onChange}
            testId={testId}
            trigger={<ButtonUtility tooltip={label} icon={Icon} size="sm" aria-label={label} data-testid={testId} data-value={value} />}
        />
    );
}

function StageImpl({
    config: c,
    restartKey,
    onReset,
    onSize,
    onSave,
    tilePreview = false,
}: {
    config: Config;
    restartKey: number;
    onReset: () => void;
    onSize: (v: number) => void;
    onSave: () => void;
    tilePreview?: boolean;
}) {
    const [surface, setSurface] = useState<Surface>("app");
    const size = c.size;
    const sizeIds = Array.from(new Set([...PREVIEW_SIZES, size])).sort((a, b) => a - b);

    return (
        <div className={"flex flex-col lg:h-full lg:min-h-0 " + (tilePreview ? "" : "gap-3 p-4 sm:p-5")} data-testid="stage" data-tiled={tilePreview ? "on" : "off"}>
            <div className={"flex shrink-0 items-center justify-between gap-3 " + (tilePreview ? "px-4 pt-4 sm:px-5 sm:pt-5" : "")}>
                <div className="flex items-center gap-1" data-testid="toolbar">
                    <Menu
                        label={`Size · ${size}px`}
                        value={String(size)}
                        items={sizeIds.map((s) => ({ id: String(s), label: `${s}px` }))}
                        onChange={(id) => onSize(Number(id))}
                        testId="size-control"
                        trigger={
                            <Button
                                size="sm"
                                color="secondary"
                                aria-label={`Size · ${size}px`}
                                data-testid="size-control"
                                data-value={String(size)}
                                iconTrailing={ChevronDown}
                                className="tabular-nums"
                            >
                                {`${size}px`}
                            </Button>
                        }
                    />
                    <IconMenu
                        icon={Contrast01}
                        label={`Background · ${SURFACES.find((s) => s.id === surface)?.label ?? surface}`}
                        value={surface}
                        items={SURFACES}
                        onChange={(id) => setSurface(id as Surface)}
                        testId="surface-control"
                    />
                    <ButtonUtility tooltip="Save to library" icon={Save01} size="sm" onPress={onSave} data-testid="save-button" />
                    <ButtonUtility tooltip="Reset to defaults" icon={RefreshCw01} size="sm" onPress={onReset} data-testid="reset-button" />
                </div>
            </div>

            <div className={"flex min-h-0 w-full flex-1 " + (tilePreview ? "items-stretch justify-stretch" : "items-center justify-center lg:[container-type:size]")} data-testid="preview-frame">
            <div
                className={
                    tilePreview
                        ? `relative h-full min-h-0 w-full flex-1 overflow-hidden max-lg:min-h-[min(100vw,calc(100dvh-11rem))] ${surface === "app" ? surfaceClass.app : surfaceClass[surface]}`
                        : `relative mx-auto flex aspect-square w-full items-center justify-center overflow-hidden p-6 sm:p-8 lg:h-[min(100%,100cqw)] lg:w-[min(100%,100cqh)] ${surface === "app" ? surfaceClass.app : `rounded-2xl ${surfaceClass[surface]}`}`
                }
                style={tilePreview ? undefined : { aspectRatio: "1 / 1", maxWidth: "min(100%, calc(100dvh - 11rem))", maxHeight: "100%" }}
                data-testid="canvas"
                data-size={size}
                data-surface={surface}
                data-tiled={tilePreview ? "on" : "off"}
            >
                {tilePreview ? (
                    <PixelCanvas config={c} size={size} restartKey={restartKey} fillWell />
                ) : (
                    <FitToWell>
                        <PixelCanvas config={c} size={size} restartKey={restartKey} />
                    </FitToWell>
                )}
            </div>
            </div>
        </div>
    );
}

export const Stage = memo(StageImpl);
export type { Surface };
