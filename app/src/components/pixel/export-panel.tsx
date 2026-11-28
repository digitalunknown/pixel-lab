import { memo, useCallback } from "react";
import { useEffect, useMemo, useState } from "react";
import { Check, Copy01, Download01 } from "@untitledui/icons";
import { Tabs } from "@/components/application/tabs/tabs";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Input } from "@/components/base/input/input";
import { Section, SizeInput } from "./fields";
import { Toggle } from "@/components/base/toggle/toggle";
import { useSectionOpen } from "@/hooks/use-section-open";
import { FORMAT_META, exportCode, type ExportFormat } from "@/lib/pixel/export";
import type { Config } from "@/lib/pixel/types";

const FORMATS = (Object.keys(FORMAT_META) as ExportFormat[]).map((id) => ({ id, label: FORMAT_META[id].label }));
const MAX_SHOWN = 12000;

function ExportPanelImpl({ config, name, onName, onSize }: { config: Config; name: string; onName: (v: string) => void; onSize: (v: number) => void }) {
    const [format, setFormat] = useState<ExportFormat>("react");
    const size = config.size;
    const [reduced, setReduced] = useState(true);
    const [copied, setCopied] = useState(false);
    const [open] = useSectionOpen("export", true);

    // Generating + rendering the code block is the heaviest React work; only do it when Export is open
    // (or when the user copies / downloads), and defer it so sliders / typing stay responsive.
    const [dConfig, setDConfig] = useState(config);
    useEffect(() => {
        const t = setTimeout(() => setDConfig(config), 180);
        return () => clearTimeout(t);
    }, [config]);
    // The name only changes identifiers inside the snippet: re-generate after the user pauses typing, not per keystroke.
    const [dName, setDName] = useState(name);
    useEffect(() => {
        const t = setTimeout(() => setDName(name), 250);
        return () => clearTimeout(t);
    }, [name]);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        if (!open) {
            setReady(false);
            return;
        }
        setReady(false);
        const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
        const cancelRic = (globalThis as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
        if (ric) {
            const id = ric(() => setReady(true), { timeout: 400 });
            return () => cancelRic?.(id);
        }
        const t = setTimeout(() => setReady(true), 0);
        return () => clearTimeout(t);
    }, [open, format, dConfig, dName, reduced]);
    const code = useMemo(() => {
        if (!open || !ready) return "";
        return exportCode(format, dConfig, { name: dName || "Pixel loader", size: dConfig.size, reducedMotion: reduced });
    }, [open, ready, format, dConfig, dName, reduced]);
    const buildCode = useCallback(
        () => code || exportCode(format, config, { name: name || "Pixel loader", size: config.size, reducedMotion: reduced }),
        [code, format, config, name, reduced],
    );
    const shown = !open
        ? ""
        : !ready
          ? "Generating export…"
          : code.length > MAX_SHOWN
            ? code.slice(0, MAX_SHOWN) + `\n… ${(code.length - MAX_SHOWN).toLocaleString()} more characters (Copy and Download include everything)`
            : code;

    const copy = async () => {
        const text = buildCode();
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            const ta = document.createElement("textarea");
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            ta.remove();
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
    };

    const download = () => {
        const text = buildCode();
        const meta = FORMAT_META[format];
        const url = URL.createObjectURL(new Blob([text], { type: meta.mime }));
        const a = document.createElement("a");
        a.href = url;
        a.download = meta.file(name || "pixel-loader");
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <Section id="export" title="Export" testId="export">
            <div className="flex flex-wrap items-center justify-end gap-3">
                <Button size="sm" color="secondary" iconLeading={Download01} onPress={download} data-testid="download-button">Download</Button>
            </div>
            <Tabs selectedKey={format} onSelectionChange={(k) => setFormat(k as ExportFormat)}>
                <Tabs.List type="button-minimal" size="sm" fullWidth items={FORMATS}>
                    {(item) => <Tabs.Item {...item} />}
                </Tabs.List>
            </Tabs>
            <div className="grid items-end gap-3 sm:grid-cols-[1fr_120px_auto]">
                <Input size="sm" label="Name" value={name} onChange={onName} data-testid="export-name" />
                <SizeInput label="Size (px)" value={size} onChange={onSize} />
                <div className="pb-2"><Toggle size="sm" label="Respect reduced motion" isSelected={reduced} onChange={setReduced} /></div>
            </div>
            <div className="relative" data-testid="code-wrap">
                <pre data-testid="code" className="max-h-[420px] overflow-auto rounded-xl bg-secondary p-4 pr-14 font-mono text-xs leading-5 text-secondary ring-1 ring-secondary ring-inset">
                    <code>{shown}</code>
                </pre>
                <div className="absolute top-2 right-2 z-10">
                    <ButtonUtility
                        tooltip={copied ? "Copied" : "Copy code"}
                        icon={copied ? Check : Copy01}
                        size="sm"
                        color="secondary"
                        onPress={copy}
                        data-testid="copy-button"
                    />
                </div>
            </div>
            <p className="text-xs text-tertiary">
                {format === "react" && "Self-contained component: copy into a .tsx file. Colour can be overridden with the color prop (try “currentColor”)."}
                {format === "svg" && "Plain SVG with CSS keyframes inside. Works as an <img>, inline, or a file; no JavaScript."}
                {format === "html" && "Paste into any HTML page. Custom element with shadow DOM; style it with --pixel-on, --pixel-off and --pixel-duration."}
                {format === "swift" && "SwiftUI view using TimelineView + Canvas, same keyframes as the preview. Targets iOS 17 / macOS 14 or later."}
            </p>
        </Section>
    );
}

export const ExportPanel = memo(ExportPanelImpl);
