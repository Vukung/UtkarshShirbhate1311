"use client";

import { useAssistant } from "@/contexts/assistant-context";
import { ASSISTANT_EMBED_URL } from "@/lib/assistant";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const PHONE_QUERY = "(max-width: 639px)"; // below Tailwind's sm breakpoint

export function AssistantPanel() {
    const { isOpen, hasOpened, closeAssistant, openerRef } = useAssistant();
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const wasOpenRef = useRef(false);
    const [closedSettled, setClosedSettled] = useState(false);

    // Move focus into the panel on open; return it to the opener on close.
    useEffect(() => {
        if (isOpen) {
            closeButtonRef.current?.focus();
        } else if (wasOpenRef.current) {
            const opener = openerRef.current;
            if (opener?.isConnected) opener.focus();
        }
        wasOpenRef.current = isOpen;
    }, [isOpen, openerRef]);

    // Esc closes the panel.
    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") closeAssistant();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [isOpen, closeAssistant]);

    // On phones the panel is full screen, so stop the page behind it from scrolling.
    useEffect(() => {
        if (!isOpen) return;
        const media = window.matchMedia(PHONE_QUERY);
        const previousOverflow = document.body.style.overflow;
        const apply = () => {
            document.body.style.overflow = media.matches ? "hidden" : previousOverflow;
        };
        apply();
        media.addEventListener("change", apply);
        return () => {
            media.removeEventListener("change", apply);
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    // Lazy: nothing (and no iframe) is rendered until the first open.
    if (!hasOpened) return null;

    return (
        <motion.div
            role="dialog"
            aria-label="Ask my AI assistant"
            aria-hidden={!isOpen}
            inert={!isOpen}
            initial={{ opacity: 0, y: 16 }}
            animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onAnimationComplete={(definition) => {
                // Hide fully only after the close animation has finished.
                setClosedSettled((definition as { opacity?: number }).opacity === 0);
            }}
            // Visibility is set by React (not framer) so the panel is visible in the
            // same commit that opens it, and focus() on the close button succeeds.
            style={{ visibility: isOpen || !closedSettled ? "visible" : "hidden" }}
            className="fixed inset-0 z-[1100] flex flex-col overflow-hidden bg-background text-foreground sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100dvh-2.5rem))] sm:w-[400px] sm:rounded-xl sm:border sm:border-border sm:shadow-2xl"
        >
            <div className="flex flex-shrink-0 items-center justify-between gap-2 border-b border-border py-1 pl-4 pr-1">
                <h2 className="text-sm font-semibold">Ask my AI assistant</h2>
                <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={closeAssistant}
                    aria-label="Close assistant"
                    className="inline-flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>
            <iframe
                src={ASSISTANT_EMBED_URL}
                title="Ask Utkarsh, AI assistant"
                className="block min-h-0 w-full flex-1 border-0"
            />
        </motion.div>
    );
}
