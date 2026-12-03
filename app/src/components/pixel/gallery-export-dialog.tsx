import { useEffect, useMemo, useState } from "react";
import { Check, Copy01, Download01 } from "@untitledui/icons";
import { Dialog, Modal, ModalOverlay } from "@/components/application/modals/modal";
import { Tabs } from "@/components/application/tabs/tabs";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { SizeInput } from "@/components/pixel/fields";
import { FORMAT_META, exportCode, type ExportFormat } from "@/lib/pixel/export";
import type { Config } from "@/lib/pixel/types";

const FORMATS = (Object.keys(FORMAT_META) as ExportFormat[]).map((id) => ({ id, label: FORMAT_META[id].label }));

export function GalleryExportDialog({
    isOpen,
    onClose,
    config,
    name,
    size,
    onSize,
}: {
    isOpen: boolean;
    onClose: () => void;
    config: Config;
    name: string;
    size: number;
    onSize: (v: number) => void;
}) {
    const [format, setFormat] = useState<ExportFormat>("react");
    const [copied, setCopied] = useState(false);
    const cfg = useMemo(() => ({ ...config, size }), [config, size]);
    const code = useMemo(() => (isOpen ? exportCode(format, cfg, { name, size, reducedMotion: true }) : ""), [isOpen, format, cfg, name, size]);
    useEffect(() => { if (isOpen) setCopied(false); }, [isOpen, format]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch { /* clipboard may be blocked in tests without a grant */ }
    };
    const download = () => {
        const meta = FORMAT_META[format];
        const blob = new Blob([code], { type: meta.mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = meta.file(name || "pixel-loader");
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <ModalOverlay isOpen={isOpen} onOpenChange={(o) => !o && onClose()} isDismissable>
            <Modal className="max-w-lg">
                <Dialog aria-label={`Export ${name}`}>
                    <div className="flex w-full flex-col gap-4 p-6" data-testid="gallery-export-dialog">
                        <div className="flex flex-col gap-1">
                            <h2 className="text-lg font-semibold text-primary">Export {name}</h2>
                            <p className="text-sm text-tertiary">Copy or download this example as-is. Colour and size on the card are the only changes that go into the file.</p>
                        </div>
                        <Tabs selectedKey={format} onSelectionChange={(k) => setFormat(k as ExportFormat)}>
                            <Tabs.List type="button-minimal" size="sm" fullWidth items={FORMATS}>
                                {(item) => <Tabs.Item {...item} />}
                            </Tabs.List>
                        </Tabs>
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <SizeInput label="Size (px)" value={size} onChange={onSize} testId="gallery-export-size" />
                            <div className="flex gap-2">
                                <Button size="sm" color="secondary" iconLeading={Download01} onPress={download} data-testid="gallery-download-button">Download</Button>
                                <Button size="sm" color="secondary" iconLeading={copied ? Check : Copy01} onPress={copy} data-testid="gallery-copy-button">{copied ? "Copied" : "Copy"}</Button>
                            </div>
                        </div>
                        <div className="relative">
                            <pre data-testid="gallery-export-code" className="max-h-[280px] overflow-auto rounded-xl bg-secondary p-4 pr-14 font-mono text-xs leading-5 text-secondary ring-1 ring-secondary ring-inset">
                                <code>{code}</code>
                            </pre>
                            <div className="absolute top-2 right-2 z-10">
                                <ButtonUtility tooltip={copied ? "Copied" : "Copy code"} icon={copied ? Check : Copy01} size="sm" color="secondary" onPress={copy} data-testid="gallery-copy-icon" />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <Button color="secondary" size="md" onPress={onClose}>Close</Button>
                        </div>
                    </div>
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
}
