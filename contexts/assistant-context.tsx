"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

interface AssistantContextType {
    isOpen: boolean;
    /** True once the panel has been opened at least once (the iframe stays mounted after that). */
    hasOpened: boolean;
    /** Opens the panel. Focus returns to `opener` (or the focused element) on close. */
    openAssistant: (opener?: HTMLElement | null) => void;
    closeAssistant: () => void;
    /** Element that opened the panel, used to restore focus on close. */
    openerRef: React.RefObject<HTMLElement | null>;
}

const AssistantContext = createContext<AssistantContextType | undefined>(undefined);

export function AssistantProvider({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [hasOpened, setHasOpened] = useState(false);
    const openerRef = useRef<HTMLElement | null>(null);

    const openAssistant = useCallback((opener?: HTMLElement | null) => {
        openerRef.current =
            opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
        setHasOpened(true);
        setIsOpen(true);
    }, []);

    const closeAssistant = useCallback(() => setIsOpen(false), []);

    const value = useMemo(
        () => ({ isOpen, hasOpened, openAssistant, closeAssistant, openerRef }),
        [isOpen, hasOpened, openAssistant, closeAssistant]
    );

    return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant() {
    const context = useContext(AssistantContext);
    if (!context) {
        throw new Error("useAssistant must be used within an AssistantProvider");
    }
    return context;
}
