import { memo } from "react";
import { Copy01, DotsVertical, Edit01, Trash01 } from "@untitledui/icons";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Dropdown } from "@/components/base/dropdown/dropdown";
import type { LibraryItem } from "@/lib/pixel/library";
import { Section } from "./fields";
import { PresetTile } from "./preset-tile";

interface Props {
    items: LibraryItem[];
    activeId: string | null;
    onLoad: (item: LibraryItem) => void;
    onRename: (item: LibraryItem) => void;
    onDuplicate: (item: LibraryItem) => void;
    onDelete: (item: LibraryItem) => void;
    onClear: () => void;
}

/** Same footprint as a Presets-pane tile (3-col sidebar ≈ 98px). */
const TILE = "w-[6.125rem]";

function LibraryPanelImpl({ items, activeId, onLoad, onRename, onDuplicate, onDelete, onClear }: Props) {
    return (
        <Section id="library" title="My library" testId="library" badge={<Badge size="sm" color="gray" type="pill-color">{items.length}</Badge>}>
            <p className="text-xs text-tertiary">Stored in this browser only. Nothing is uploaded.</p>
            {items.length > 0 && (
                <ul className="grid grid-cols-[repeat(auto-fill,6.125rem)] gap-2" data-testid="library-grid">
                    {items.map((item) => (
                        <li key={item.id} data-testid="library-item" className={`relative ${TILE}`}>
                            <PresetTile
                                cfg={item.config}
                                label={item.name}
                                active={item.id === activeId}
                                onClick={() => onLoad(item)}
                                testId={`library-tile-${item.id}`}
                            />
                            <div className="absolute top-0.5 right-0.5 z-10">
                                <Dropdown.Root>
                                    <ButtonUtility
                                        size="xs"
                                        color="tertiary"
                                        tooltip="Item actions"
                                        icon={DotsVertical}
                                        aria-label={`Actions for ${item.name}`}
                                        data-testid="library-item-menu"
                                    />
                                    <Dropdown.Popover className="w-40" placement="bottom right">
                                        <Dropdown.Menu
                                            aria-label={`Actions for ${item.name}`}
                                            onAction={(key) => {
                                                if (key === "rename") onRename(item);
                                                else if (key === "duplicate") onDuplicate(item);
                                                else if (key === "delete") onDelete(item);
                                            }}
                                        >
                                            <Dropdown.Item id="rename" label="Rename" icon={Edit01} />
                                            <Dropdown.Item id="duplicate" label="Duplicate" icon={Copy01} />
                                            <Dropdown.Item id="delete" label="Delete" icon={Trash01} />
                                        </Dropdown.Menu>
                                    </Dropdown.Popover>
                                </Dropdown.Root>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            {items.length > 1 && (
                <Button size="sm" color="link-gray" onPress={onClear}>Delete all</Button>
            )}
        </Section>
    );
}

export const LibraryPanel = memo(LibraryPanelImpl);
