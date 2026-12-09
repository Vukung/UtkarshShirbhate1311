"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

// Fast start, soft landing.
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type ExpandableEntryProps = {
    index: number;
    /** Logo or icon, shown small to the left of the title. */
    media: ReactNode;
    title: string;
    /** One line under the title: company, tenure, date, headline result. */
    meta: ReactNode;
    /** Always visible under the header, e.g. skill pills and links. */
    summary?: ReactNode;
    /** Shown when the visitor clicks the header. */
    children: ReactNode;
};

export function ExpandableEntry({ index, media, title, meta, summary, children }: ExpandableEntryProps) {
    const [open, setOpen] = useState(false);
    const detailsId = useId();
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            className="relative pl-6 sm:pl-8"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05 }}
        >
            <h3>
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    aria-controls={detailsId}
                    className="group -mx-2 flex w-[calc(100%+1rem)] items-center gap-4 rounded-xl px-2 py-1.5 text-left cursor-pointer transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-800 bg-zinc-900 shadow-sm">
                        {media}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-lg sm:text-xl font-bold leading-tight text-foreground">{title}</span>
                        <span className="mt-1 block text-sm text-muted-foreground">{meta}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground group-hover:text-foreground">
                        <span className="hidden sm:inline">{open ? "Less" : "Details"}</span>
                        <motion.span
                            animate={{ rotate: open ? 180 : 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.35, ease: EASE_OUT }}
                            className="flex"
                        >
                            <ChevronDown aria-hidden className="h-5 w-5" />
                        </motion.span>
                    </span>
                </button>
            </h3>

            {summary && <div className="mt-3">{summary}</div>}

            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        key="details"
                        id={detailsId}
                        role="region"
                        aria-label={`${title} details`}
                        className="overflow-hidden"
                        initial={{ height: 0 }}
                        animate={{ height: "auto", transition: { duration: reduceMotion ? 0 : 0.45, ease: EASE_OUT } }}
                        exit={{ height: 0, transition: { duration: reduceMotion ? 0 : 0.3, ease: "easeInOut" } }}
                    >
                        {/* The box drops in from just above while the gap opens, and lifts out as it closes. */}
                        <motion.div
                            className="mt-4 origin-top rounded-xl border border-border/60 bg-muted/30 p-4 sm:p-5 shadow-sm"
                            initial={{ opacity: 0, y: -12, scale: 0.98, filter: "blur(4px)" }}
                            animate={{
                                opacity: 1, y: 0, scale: 1, filter: "blur(0px)",
                                transition: { duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : 0.08, ease: EASE_OUT },
                            }}
                            exit={{
                                opacity: 0, y: -8, scale: 0.98, filter: "blur(4px)",
                                transition: { duration: reduceMotion ? 0 : 0.2, ease: "easeIn" },
                            }}
                        >
                            {children}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export function SkillPills({ skills }: { skills: string[] }) {
    return (
        <div className="flex flex-wrap gap-1.5">
            {skills.map((skill) => (
                <span key={skill} className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                    {skill}
                </span>
            ))}
        </div>
    );
}
