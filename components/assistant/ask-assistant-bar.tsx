"use client";

import { GenieIntro } from "@/components/assistant/genie-intro";
import { useAssistant } from "@/contexts/assistant-context";
import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { useRef } from "react";

export function AskAssistantBar() {
    const { isOpen, openAssistant } = useAssistant();
    const barRef = useRef<HTMLButtonElement>(null);

    return (
        <>
            <motion.button
                ref={barRef}
                type="button"
                onClick={(event) => openAssistant(event.currentTarget)}
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                // Gemini gradient states, driven by GenieIntro (see .genie-bar in globals.css).
                data-genie="lit"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="genie-bar flex h-10 w-full items-center gap-3 rounded-md border border-border bg-muted/40 px-3 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <MessageCircle className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">Ask my AI assistant about my work</span>
            </motion.button>
            {/* Once per visit: a promo panel "genies" out of this bar, then back in. */}
            <GenieIntro anchorRef={barRef} />
        </>
    );
}
