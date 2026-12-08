"use client";

import { useAssistant } from "@/contexts/assistant-context";
import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

export function AssistantButton() {
    const { isOpen, openAssistant } = useAssistant();

    // Kept mounted (only hidden) while the panel is open, so focus can return here on close.
    return (
        <motion.button
            type="button"
            onClick={(event) => openAssistant(event.currentTarget)}
            aria-haspopup="dialog"
            aria-hidden={isOpen}
            tabIndex={isOpen ? -1 : undefined}
            initial={false}
            animate={isOpen ? { opacity: 0, scale: 0.9 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.15 }}
            // Set by React so the button is focusable again in the commit that closes the panel.
            style={{ visibility: isOpen ? "hidden" : "visible" }}
            className="fixed bottom-5 right-5 z-[1050] inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-full border border-border bg-background px-3.5 text-sm font-medium text-foreground shadow-lg transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5"
        >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            {/* Phones: icon only, named "Open AI assistant". sm and up: visible "Ask AI" label. */}
            <span className="sr-only sm:hidden">Open AI assistant</span>
            <span className="hidden sm:inline">Ask AI</span>
        </motion.button>
    );
}
