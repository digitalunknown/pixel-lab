// One shared requestAnimationFrame pump for every live thumb / gallery card.
// Each call is one-shot (same contract as requestAnimationFrame). Engines reschedule themselves.
let next = 1;
const cbs = new Map<number, () => void>();
let raf = 0;

const hidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";

function loop() {
    raf = 0;
    if (hidden()) return;
    const batch = [...cbs.values()];
    cbs.clear();
    for (const cb of batch) cb();
    kick();
}

function kick() {
    if (!raf && cbs.size && !hidden()) raf = requestAnimationFrame(loop);
}

export function sharedSchedule(cb: () => void): number {
    const id = next++;
    cbs.set(id, cb);
    kick();
    return id;
}

export function sharedCancel(id: number) {
    cbs.delete(id);
    if (!cbs.size && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
    }
}

if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
        if (hidden()) {
            if (raf) {
                cancelAnimationFrame(raf);
                raf = 0;
            }
        } else kick();
    });
}

export function liveLoopPending() {
    return cbs.size;
}

/**
 * Safety ceiling only: every card that is on screen plays (a 2560px-wide desktop shows ~20; off-screen cards are released,
 * and cards scrolling into view wait for the scroll to settle). Earlier caps of 6/8 left visible desktop cards frozen.
 */
export const MAX_LIVE_CARDS = 40;

type Slot = { id: number; want: boolean; notify: (has: boolean) => void };
const slots: Slot[] = [];
let slotSeq = 1;
const granted = new Set<number>();

function reconcile() {
    const wanting = slots.filter((s) => s.want);
    const keep = new Set<number>();
    // Prefer cards that already have a slot so visible animations don't flicker.
    for (const s of wanting) {
        if (keep.size >= MAX_LIVE_CARDS) break;
        if (granted.has(s.id)) keep.add(s.id);
    }
    for (const s of wanting) {
        if (keep.size >= MAX_LIVE_CARDS) break;
        keep.add(s.id);
    }
    granted.clear();
    keep.forEach((id) => granted.add(id));
    for (const s of slots) s.notify(granted.has(s.id));
}

export function acquireLiveSlot(want: boolean, notify: (has: boolean) => void): { has: () => boolean; setWant: (v: boolean) => void; release: () => void } {
    const slot: Slot = { id: slotSeq++, want, notify };
    slots.push(slot);
    reconcile();
    return {
        has: () => granted.has(slot.id),
        setWant: (v: boolean) => {
            if (slot.want === v) return;
            slot.want = v;
            reconcile();
        },
        release: () => {
            const i = slots.indexOf(slot);
            if (i >= 0) slots.splice(i, 1);
            granted.delete(slot.id);
            reconcile();
        },
    };
}
