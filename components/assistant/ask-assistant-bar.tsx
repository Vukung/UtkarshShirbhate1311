"use client";

import { useAssistant } from "@/contexts/assistant-context";
import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

export function AskAssistantBar() {
    const { isOpen, openAssistant } = useAssistant();

    return (
        <motion.button
            type="button"
            onClick={(event) => openAssistant(event.currentTarget)}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex h-10 w-full items-center gap-3 rounded-md border border-border bg-muted/40 px-3 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <MessageCircle className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">Ask my AI assistant about my work</span>
        </motion.button>
    );
}
