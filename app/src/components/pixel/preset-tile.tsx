import { useRef } from "react";
import type { Config } from "@/lib/pixel/types";
import { PixelImg, useHot, useInView } from "./pixel-img";

export function PresetTile({
    cfg,
    label,
    active,
    onClick,
    size = 44,
    testId,
    dataGradient,
    dataOff,
    play = false,
    animateInView = false,
    disabled = false,
}: {
    cfg: Config;
    label: string;
    active: boolean;
    onClick: () => void;
    size?: number;
    testId?: string;
    dataGradient?: string;
    dataOff?: string;
    play?: boolean;
    animateInView?: boolean;
    disabled?: boolean;
}) {
    // Selected / hovered / focused thumbs run; on mobile, in-view motion tiles also run (no hover).
    const { hot, handlers } = useHot();
    const ref = useRef<HTMLButtonElement>(null);
    const inView = useInView(ref, animateInView);
    return (
        <button
            ref={ref}
            type="button"
            onClick={onClick}
            {...handlers}
            disabled={disabled || undefined}
            aria-pressed={active}
            title={label}
            aria-label={label}
            role={dataGradient ? "listitem" : undefined}
            data-testid={testId ?? `thumb-${label}`}
            data-preset-tile=""
            data-gradient={dataGradient}
            data-off={dataOff}
            data-bg={cfg.bg ? "on" : "off"}
            className={
                "flex flex-col items-center gap-1.5 rounded-lg p-1.5 text-xs outline-focus-ring transition hover:bg-primary_hover focus-visible:outline-2 " +
                (active ? "bg-brand-primary ring-2 ring-border-brand ring-inset" : "ring-1 ring-border-secondary ring-inset") +
                (disabled ? " cursor-default opacity-40" : "")
            }
        >
            <span className="flex h-12 w-full items-center justify-center overflow-hidden rounded-md bg-primary">
                <PixelImg config={cfg} size={size} animate={play || hot || inView} />
            </span>
            <span className="w-full truncate text-center font-medium text-secondary">{label}</span>
        </button>
    );
}
