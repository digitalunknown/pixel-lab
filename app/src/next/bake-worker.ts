// Bakes examples off the main thread so cards scrolling into view never stall a frame.
import { bakeConfig } from "./bake";
import type { Config } from "@/lib/pixel/types";

self.onmessage = (e: MessageEvent<{ id: number; cfg: Config }>) => {
    const { id, cfg } = e.data;
    try {
        const b = bakeConfig(cfg);
        const { live: _l, liveKey: _k, ...plain } = b;
        const transfer: Transferable[] = [plain.data.buffer, plain.offMask.buffer];
        if (plain.glowData) transfer.push(plain.glowData.buffer);
        (self as unknown as Worker).postMessage({ id, baked: plain }, transfer);
    } catch (err) {
        (self as unknown as Worker).postMessage({ id, error: String(err) });
    }
};
