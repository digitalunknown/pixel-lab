import { useEffect, useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Dialog, Modal, ModalOverlay } from "@/components/application/modals/modal";

interface PromptProps {
    isOpen: boolean;
    title: string;
    description?: string;
    label: string;
    initial: string;
    confirmLabel: string;
    onConfirm: (value: string) => void;
    onClose: () => void;
    extra?: { label: string; onClick: (value: string) => void };
}

export function PromptDialog({ isOpen, title, description, label, initial, confirmLabel, onConfirm, onClose, extra }: PromptProps) {
    const [value, setValue] = useState(initial);
    useEffect(() => {
        if (isOpen) setValue(initial);
    }, [isOpen, initial]);
    return (
        <ModalOverlay isOpen={isOpen} onOpenChange={(o) => !o && onClose()} isDismissable>
            <Modal className="max-w-md">
                <Dialog aria-label={title}>
                    <form
                        className="flex w-full flex-col gap-5 p-6"
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (value.trim()) onConfirm(value.trim());
                        }}
                    >
                        <div className="flex flex-col gap-1">
                            <h2 className="text-lg font-semibold text-primary">{title}</h2>
                            {description && <p className="text-sm text-tertiary">{description}</p>}
                        </div>
                        <Input label={label} value={value} onChange={setValue} autoFocus data-testid="name-input" />
                        <div className="flex justify-end gap-3">
                            <Button color="secondary" size="md" onPress={onClose}>Cancel</Button>
                            {extra && <Button color="secondary" size="md" isDisabled={!value.trim()} onPress={() => extra.onClick(value.trim())}>{extra.label}</Button>}
                            <Button type="submit" size="md" isDisabled={!value.trim()}>{confirmLabel}</Button>
                        </div>
                    </form>
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
}

export function ConfirmDialog({ isOpen, title, description, confirmLabel, onConfirm, onClose }: { isOpen: boolean; title: string; description: string; confirmLabel: string; onConfirm: () => void; onClose: () => void }) {
    return (
        <ModalOverlay isOpen={isOpen} onOpenChange={(o) => !o && onClose()} isDismissable>
            <Modal className="max-w-md">
                <Dialog aria-label={title}>
                    <div className="flex w-full flex-col gap-5 p-6">
                        <div className="flex flex-col gap-1">
                            <h2 className="text-lg font-semibold text-primary">{title}</h2>
                            <p className="text-sm text-tertiary">{description}</p>
                        </div>
                        <div className="flex justify-end gap-3">
                            <Button color="secondary" size="md" onPress={onClose}>Cancel</Button>
                            <Button color="primary-destructive" size="md" onPress={onConfirm}>{confirmLabel}</Button>
                        </div>
                    </div>
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
}
