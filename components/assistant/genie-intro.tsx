"use client";

/**
 * GenieIntro: once per visit, after the page has loaded, a promo panel pours
 * out of the "Ask my AI" bar with a macOS-style Genie effect, stays for a
 * short countdown, then pours back into the bar.
 *
 * How it works (adapted from the macOS dock Genie reference):
 *   1. An off-screen copy of the panel is rasterised once with html-to-image.
 *   2. Each frame, that bitmap is redrawn one 1px strip at a time on a
 *      full-viewport canvas. Every strip is squeezed and slid toward the bar;
 *      strips nearer the bar start earlier, which bends the panel into a funnel.
 *   3. When the funnel finishes opening, the real (clickable) panel is shown in
 *      the same frame the canvas is cleared, so there is no flash. Closing is
 *      the reverse: draw frame 0, hide the real panel, run the funnel.
 *
 * The funnel follows wherever the bar is: sideways on desktop (bar in the left
 * sidebar), vertical on phones (bar above or below the panel). If the snapshot
 * fails, there is no room, or the visitor prefers reduced motion, the panel
 * simply fades in and out instead.
 */

import { useAssistant } from "@/contexts/assistant-context";
import { toCanvas } from "html-to-image";
import { MessageCircle, Sparkles } from "lucide-react";
import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// ─── Tuning ──────────────────────────────────────────────────────────────────
const START_DELAY = 1200; // ms after window load (lets the sidebar's own entrance finish)
const GENIE_DUR = 550; // ms per direction
const HOLD = 3000; // ms the panel stays open (paused while hovered or focused)
const FADE_DUR = 250; // ms, reduced-motion / fallback
const MARGIN = 16; // min distance from the viewport edge
const SHADOW_PAD = 28; // transparent margin around the card so its shadow is part of the snapshot
const SEEN_KEY = "genie-intro-seen";
const SWEEP_DUR = 1100; // ms for the Gemini light to run across the bar before the panel opens
const GLOW_RGB = "155, 114, 203"; // Gemini purple, for the glow where the panel meets the bar

/**
 * Drives the bar's look via `data-genie` (styles in globals.css, `.genie-bar`):
 *   pre   – plain, waiting for the intro
 *   sweep – Gemini light runs left→right and lights the border; panel opens when it ends
 *   lit   – full flowing multicolour (after the panel returns, and on later visits)
 */
type BarState = "pre" | "sweep" | "lit";
const setBarState = (el: HTMLElement | null, state: BarState) => {
    if (el) el.dataset.genie = state;
};
/**
 * When true, visitors with "reduce motion" switched on (Windows: Settings >
 * Accessibility > Visual effects > Animation effects OFF) get a simple fade.
 * Off by default so the Genie always plays.
 */
const RESPECT_REDUCED_MOTION = false;
const prefersReducedMotion = () =>
    RESPECT_REDUCED_MOTION && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ─── Types ───────────────────────────────────────────────────────────────────
/** Which side of the panel the bar (the "dock") is on. */
type Side = "left" | "right" | "top" | "bottom";
interface Pt {
    x: number;
    y: number;
}
interface Rect extends Pt {
    w: number;
    h: number;
}
interface Layout {
    rect: Rect;
    side: Side;
    dock: Pt;
}

// ─── Math ────────────────────────────────────────────────────────────────────
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eioC = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eIn2 = (t: number) => t * t;
const eOut2 = (t: number) => 1 - (1 - t) * (1 - t);
const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

// ─── Genie strip renderer ────────────────────────────────────────────────────
/**
 * Draws one frame. `t` = 0 is the full panel, `t` = 1 is fully inside the dock.
 * Vertical funnels (dock above/below) draw rows; horizontal funnels draw columns.
 */
function renderGenie(
    ctx: CanvasRenderingContext2D,
    src: HTMLCanvasElement,
    pr: number,
    t: number,
    layout: Layout,
    vw: number,
    vh: number,
    glow: string,
) {
    const { rect, side, dock } = layout;
    ctx.clearRect(0, 0, vw, vh);

    const vertical = side === "top" || side === "bottom";
    const n = Math.round(vertical ? rect.h : rect.w);
    // Strips on the far side from the dock have f = 0 when the dock is right/bottom.
    const dockAtEnd = side === "bottom" || side === "right";

    // Device-pixel snapping: each strip spans from its own edge to the next strip's edge,
    // both rounded to whole device pixels, so strips tile with no seams or overlap.
    const dpr = ctx.getTransform().a || 1;
    const snap = (v: number) => Math.round(v * dpr) / dpr;
    const base = vertical ? rect.y : rect.x; // travel axis
    const dockMain = vertical ? dock.y : dock.x;
    const dockCross = vertical ? dock.x : dock.y;
    const crossLo = vertical ? rect.x : rect.y;
    const crossHi = vertical ? rect.x + rect.w : rect.y + rect.h;

    const timing = (i: number) => {
        const r = dockAtEnd ? i / n : 1 - i / n; // 1 = strip nearest the dock
        const squeezeStart = (1 - r) * 0.65;
        const moveStart = (1 - r) * 0.2;
        return {
            squeeze: eioC(clamp((t - squeezeStart) / (1 - squeezeStart), 0, 1)),
            move: eIn2(clamp((t - moveStart) / (1 - moveStart), 0, 1)),
        };
    };
    const edge = (i: number) => snap(lerp(base + i, dockMain, timing(i).move));

    let a = edge(0);
    for (let i = 0; i < n; i++) {
        const b = edge(i + 1);
        const { squeeze } = timing(i);
        // Keep the funnel's neck at least 1.5px thick so it visibly reaches the bar.
        const mid = (lerp(crossLo, dockCross, squeeze) + lerp(crossHi, dockCross, squeeze)) / 2;
        const cross = Math.max(lerp(crossHi - crossLo, 0, squeeze), 1.5);
        const lo = mid - cross / 2;
        // Strips squashed below one device pixel still get drawn 1px thick (as in the reference).
        const size = Math.max(Math.abs(b - a), 1 / dpr);
        const start = Math.min(a, b);
        a = b;
        if (vertical) ctx.drawImage(src, 0, i * pr, src.width, pr, lo, start, cross, size);
        else ctx.drawImage(src, i * pr, 0, pr, src.height, start, lo, size, cross);
    }

    // Soft glow where the panel disappears into the bar.
    if (t > 0.75) {
        const a = eOut2((t - 0.75) / 0.25) * 0.3;
        const g = ctx.createRadialGradient(dock.x, dock.y, 0, dock.x, dock.y, 55);
        g.addColorStop(0, `rgba(${glow}, ${a})`);
        g.addColorStop(1, `rgba(${glow}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(dock.x - 60, dock.y - 60, 120, 120);
    }
}

// ─── Layout ──────────────────────────────────────────────────────────────────
function isInViewport(r: DOMRect, vw: number, vh: number) {
    return r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= vh && r.right <= vw;
}

/**
 * Places the panel next to the bar and picks the funnel direction. Null = no room.
 * The dock point sits SHADOW_PAD inside the bar: the snapshot's transparent shadow
 * margin vanishes into the bar, so the card's own edge meets the bar exactly.
 */
function computeLayout(bar: DOMRect, w: number, h: number, vw: number, vh: number): Layout | null {
    if (!isInViewport(bar, vw, vh)) return null;
    const cy = bar.top + bar.height / 2;
    const cx = bar.left + bar.width / 2;

    // Desktop: bar in the left sidebar, panel centred in the space to its right.
    if (vw >= 1024 && vw - bar.right >= w + 2 * MARGIN + 24 && vh >= h + 2 * MARGIN) {
        return {
            // Vertically centred on the bar so the funnel is symmetric, like a macOS dock icon.
            rect: {
                x: Math.round(bar.right + (vw - bar.right - w) / 2),
                y: Math.round(clamp(cy - h / 2, 0, vh - h)),
                w,
                h,
            },
            side: "left",
            dock: { x: bar.right - SHADOW_PAD, y: cy },
        };
    }

    // Phones / tablets: panel below the bar if it fits, otherwise above.
    const x = Math.round((vw - w) / 2);
    const below = vh - bar.bottom - MARGIN;
    const above = bar.top - MARGIN;
    if (below >= h + 24) {
        const gap = clamp((below - h) / 2, 24, 96);
        return { rect: { x, y: Math.round(bar.bottom + gap), w, h }, side: "top", dock: { x: cx, y: bar.bottom - SHADOW_PAD } };
    }
    if (above >= h + 24) {
        const gap = clamp((above - h) / 2, 24, 96);
        return { rect: { x, y: Math.round(bar.top - gap - h), w, h }, side: "bottom", dock: { x: cx, y: bar.top + SHADOW_PAD } };
    }
    return null;
}

// ─── Panel ───────────────────────────────────────────────────────────────────
interface PromoPanelProps {
    onTalk?: () => void;
    onCountdownEnd?: () => void;
    style?: React.CSSProperties;
    className?: string;
    inertCopy?: boolean;
}

/** Rendered twice: an off-screen copy for the snapshot, and the real panel. */
const PromoPanel = forwardRef<
    HTMLDivElement,
    PromoPanelProps & { countdownRef?: React.Ref<HTMLDivElement>; cardRef?: React.Ref<HTMLDivElement> }
>(function PromoPanel({ onTalk, onCountdownEnd, style, className = "", inertCopy, countdownRef, cardRef }, ref) {
    return (
        // Outer frame: transparent padding that holds the card's shadow (it gets warped too, like a macOS window).
        <div
            ref={ref}
            style={{ padding: SHADOW_PAD, pointerEvents: "none", ...style }}
            className={className}
            aria-hidden={inertCopy || undefined}
            inert={inertCopy || undefined}
        >
            <div
                ref={cardRef}
                style={{ width: "min(440px, calc(100vw - 32px))", pointerEvents: "auto" }}
                className="group overflow-hidden rounded-2xl border border-black/10 bg-white text-zinc-950 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:shadow-[0_24px_60px_-8px_rgba(0,0,0,0.95)]"
            >
                <div className="p-5">
                    <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        <Sparkles className="h-3.5 w-3.5" />
                        My AI assistant
                    </div>

                    <p className="text-xl font-semibold leading-snug">Short on time?</p>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                        Ask my AI anything about my experience, projects or skills.
                    </p>

                    <button
                        type="button"
                        onClick={onTalk}
                        tabIndex={inertCopy ? -1 : undefined}
                        className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-md bg-foreground text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                        <MessageCircle className="h-4 w-4" />
                        Ask my AI
                    </button>
                </div>

                {/* Countdown: its CSS animation *is* the timer (hover/focus pauses it). */}
                <div className="h-0.5 w-full bg-black/5 dark:bg-white/10">
                    <div
                        ref={countdownRef}
                        onAnimationEnd={onCountdownEnd}
                        className="h-full w-full origin-left bg-foreground/40 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
                    />
                </div>
            </div>
        </div>
    );
});

// ─── Main ────────────────────────────────────────────────────────────────────
export function GenieIntro({ anchorRef }: { anchorRef: React.RefObject<HTMLElement | null> }) {
    const { isOpen, openAssistant } = useAssistant();
    const [active, setActive] = useState(false);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const snapRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null); // positioned frame (card + shadow margin)
    const cardRef = useRef<HTMLDivElement>(null); // the visible, clickable card
    const countdownRef = useRef<HTMLDivElement>(null);
    const rafRef = useRef(0);
    const srcRef = useRef<{ canvas: HTMLCanvasElement; pr: number } | null>(null);
    const layoutRef = useRef<Layout | null>(null);
    const phaseRef = useRef<"idle" | "opening" | "open" | "closing" | "done">("idle");

    // Decide whether to play at all (client only, once per session).
    useEffect(() => {
        try {
            if (sessionStorage.getItem(SEEN_KEY)) return;
        } catch {
            /* storage blocked: still play once for this page view */
        }
        // The bar renders "lit" by default; dim it before it fades in, so the intro can light it up.
        setBarState(anchorRef.current, "pre");
        let cancelled = false;
        const begin = async () => {
            await wait(START_DELAY);
            if (!cancelled) setActive(true);
        };
        if (document.readyState === "complete") begin();
        else window.addEventListener("load", begin, { once: true });
        return () => {
            cancelled = true;
            window.removeEventListener("load", begin);
        };
    }, [anchorRef]);

    const sizeCanvas = useCallback(() => {
        const c = canvasRef.current;
        if (!c) return null;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = vw * dpr;
        c.height = vh * dpr;
        const ctx = c.getContext("2d");
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
        return ctx ? { ctx, vw, vh } : null;
    }, []);

    const runGenie = useCallback(
        (dir: "open" | "close", layout: Layout, onDone: () => void) => {
            const src = srcRef.current;
            const sized = sizeCanvas();
            if (!src || !sized) return onDone();
            const glow = GLOW_RGB;
            cancelAnimationFrame(rafRef.current);
            let start: number | null = null;
            const frame = (ts: number) => {
                start ??= ts;
                const raw = clamp((ts - start) / GENIE_DUR, 0, 1);
                const t = dir === "close" ? raw : 1 - raw;
                renderGenie(sized.ctx, src.canvas, src.pr, t, layout, sized.vw, sized.vh, glow);
                if (raw < 1) rafRef.current = requestAnimationFrame(frame);
                else onDone();
            };
            rafRef.current = requestAnimationFrame(frame);
        },
        [sizeCanvas],
    );

    const clearCanvas = useCallback(() => {
        const c = canvasRef.current;
        c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    }, []);

    const finish = useCallback(() => {
        cancelAnimationFrame(rafRef.current);
        phaseRef.current = "done";
        setActive(false);
        // The panel is back inside the bar: light it up in full multicolour.
        setBarState(anchorRef.current, "lit");
    }, [anchorRef]);

    const fade = useCallback((el: HTMLElement, show: boolean, onDone: () => void) => {
        el.style.transition = `opacity ${FADE_DUR}ms ease, transform ${FADE_DUR}ms ease`;
        el.style.visibility = "visible";
        requestAnimationFrame(() => {
            el.style.opacity = show ? "1" : "0";
            el.style.transform = show ? "scale(1)" : "scale(0.97)";
        });
        window.setTimeout(onDone, FADE_DUR);
    }, []);

    const startCountdown = useCallback(() => {
        const bar = countdownRef.current;
        if (!bar) return;
        // Set the parts individually so the hover/focus class can still pause it.
        bar.style.animationName = "genie-countdown";
        bar.style.animationDuration = `${HOLD}ms`;
        bar.style.animationTimingFunction = "linear";
        bar.style.animationFillMode = "forwards";
    }, []);

    // Close: genie back into the bar (or fade if the bar is gone / no snapshot).
    const close = useCallback(() => {
        if (phaseRef.current !== "open") return;
        phaseRef.current = "closing";
        const panel = panelRef.current;
        const anchor = anchorRef.current;
        if (!panel) return finish();

        const reduce = prefersReducedMotion();
        const prev = layoutRef.current;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const barRect = anchor?.getBoundingClientRect();
        let layout: Layout | null = null;
        if (!reduce && prev && srcRef.current && barRect && isInViewport(barRect, vw, vh)) {
            // Re-read positions: the page may have scrolled or resized while open.
            const p = panel.getBoundingClientRect();
            const fresh = computeLayout(barRect, p.width, p.height, vw, vh);
            if (fresh && fresh.side === prev.side) {
                layout = { rect: { x: p.left, y: p.top, w: p.width, h: p.height }, side: prev.side, dock: fresh.dock };
            }
        }

        if (!layout) return fade(panel, false, finish);

        const sized = sizeCanvas();
        const glow = GLOW_RGB;
        if (sized && srcRef.current) {
            // Paint frame 0 before hiding the real panel, so nothing blinks.
            renderGenie(sized.ctx, srcRef.current.canvas, srcRef.current.pr, 0, layout, sized.vw, sized.vh, glow);
        }
        panel.style.visibility = "hidden";
        runGenie("close", layout, finish);
    }, [anchorRef, fade, finish, runGenie, sizeCanvas]);

    // Open: snapshot, place, genie out of the bar, then hand over to the real panel.
    useEffect(() => {
        if (!active || phaseRef.current !== "idle") return;
        let cancelled = false;

        const run = async () => {
            phaseRef.current = "opening";
            try {
                sessionStorage.setItem(SEEN_KEY, "1");
            } catch {
                /* ignore */
            }
            await nextFrame();
            await document.fonts?.ready;
            const snap = snapRef.current;
            const panel = panelRef.current;
            const anchor = anchorRef.current;
            if (cancelled || !snap || !panel || !anchor) return;

            const w = snap.offsetWidth;
            const h = snap.offsetHeight;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const reduce = prefersReducedMotion();
            const layout = reduce ? null : computeLayout(anchor.getBoundingClientRect(), w, h, vw, vh);

            if (layout) {
                try {
                    const pr = Math.min(window.devicePixelRatio || 1, 2);
                    const canvas = await toCanvas(snap, { pixelRatio: pr, cacheBust: false });
                    srcRef.current = { canvas, pr };
                } catch (err) {
                    console.error("Genie snapshot failed, falling back to a fade:", err);
                }
            }
            if (cancelled) return;

            // Snapshot first (it's heavy main-thread work), then run the light sweep on a quiet
            // main thread; the panel opens the moment the sweep reaches the right end of the bar.
            setBarState(anchor, "sweep");
            await wait(SWEEP_DUR);
            if (cancelled) return;

            const reveal = () => {
                phaseRef.current = "open";
                startCountdown();
            };

            if (layout && srcRef.current) {
                layoutRef.current = layout;
                panel.style.left = `${layout.rect.x}px`;
                panel.style.top = `${layout.rect.y}px`;
                runGenie("open", layout, () => {
                    // Show the real panel and clear the canvas in the same frame.
                    panel.style.visibility = "visible";
                    clearCanvas();
                    reveal();
                });
            } else {
                // Fallback: centred fade.
                panel.style.left = `${(vw - w) / 2}px`;
                panel.style.top = `${Math.max(MARGIN, (vh - h) / 2)}px`;
                panel.style.opacity = "0";
                panel.style.transform = "scale(0.97)";
                fade(panel, true, reveal);
            }
        };

        run();
        return () => {
            cancelled = true;
            cancelAnimationFrame(rafRef.current);
            // Let a re-run (e.g. React Strict Mode) start over.
            if (phaseRef.current === "opening") phaseRef.current = "idle";
        };
    }, [active, anchorRef, clearCanvas, fade, runGenie, startCountdown]);

    // Esc or a click anywhere outside the panel closes it early.
    useEffect(() => {
        if (!active) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
        };
        const onPointer = (e: PointerEvent) => {
            if (!cardRef.current?.contains(e.target as Node)) close();
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onPointer);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onPointer);
        };
    }, [active, close]);

    // If the assistant opens by any route (e.g. the bar is clicked), drop the intro at once.
    useEffect(() => {
        if (isOpen && active) finish();
    }, [isOpen, active, finish]);

    const handleTalk = useCallback(() => {
        finish();
        openAssistant(anchorRef.current);
    }, [anchorRef, finish, openAssistant]);

    if (!active) return null;

    return createPortal(
        <>
            {/* Off-screen copy used only for the snapshot. */}
            <div aria-hidden inert style={{ position: "fixed", left: -10000, top: 0, pointerEvents: "none" }}>
                <PromoPanel ref={snapRef} inertCopy />
            </div>

            {/* The real panel: hidden until the opening genie hands over. */}
            <div role="status" aria-live="polite">
                <PromoPanel
                    ref={panelRef}
                    cardRef={cardRef}
                    countdownRef={countdownRef}
                    onTalk={handleTalk}
                    onCountdownEnd={close}
                    style={{ position: "fixed", zIndex: 1091, visibility: "hidden" }}
                />
            </div>

            {/* Genie canvas (sits above the panel so the close hand-off is seamless). */}
            <canvas
                ref={canvasRef}
                aria-hidden
                style={{
                    position: "fixed",
                    inset: 0,
                    width: "100vw",
                    height: "100vh",
                    zIndex: 1092,
                    pointerEvents: "none",
                }}
            />
        </>,
        document.body,
    );
}
