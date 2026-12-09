"use client";

import { ExpandableEntry, SkillPills } from "@/components/sections/expandable-list";
import { experience } from "@/lib/data";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export function ExperienceSection() {
    const [caseStudyOpen, setCaseStudyOpen] = useState<number | null>(null);

    return (
        <section className="py-4">
            <motion.h2
                className="text-3xl font-bold tracking-tight mb-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Experience
            </motion.h2>

            <div className="relative border-l border-zinc-800 ml-3 space-y-8">
                {experience.map((exp, index) => {
                    const caseStudy = "caseStudy" in exp ? exp.caseStudy : undefined;
                    const logo = exp.logo;
                    const location = exp.company === "PulseOn-EV" ? "Remote" : "India";

                    return (
                        <ExpandableEntry
                            key={exp.company}
                            index={index}
                            title={exp.role}
                            media={
                                logo ? (
                                    <img src={logo} alt="" className="w-full h-full object-cover scale-[1.15]" />
                                ) : (
                                    <span className="text-lg font-bold text-foreground">{exp.company.charAt(0).toUpperCase()}</span>
                                )
                            }
                            meta={
                                <>
                                    <span className="font-medium">{exp.company}, {location}</span>
                                    <span className="mx-1.5">·</span>
                                    <span>{exp.duration} ({exp.period.toLowerCase()})</span>
                                </>
                            }
                            summary={<SkillPills skills={exp.skills} />}
                        >
                            <div className="text-muted-foreground leading-relaxed space-y-3">
                                {exp.description && <p className="text-base">{exp.description}</p>}

                                <ul className="list-disc list-outside ml-5 space-y-2">
                                    {exp.highlights.map((highlight, hIndex) => (
                                        <li key={hIndex} className="pl-1 text-base">
                                            {highlight}
                                        </li>
                                    ))}
                                </ul>

                                {caseStudy && (
                                    <div className="pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setCaseStudyOpen(caseStudyOpen === index ? null : index)}
                                            aria-expanded={caseStudyOpen === index}
                                            className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                                        >
                                            {caseStudyOpen === index ? (
                                                <>
                                                    <ChevronUp className="w-4 h-4" />
                                                    Hide Case Study
                                                </>
                                            ) : (
                                                <>
                                                    <ChevronDown className="w-4 h-4" />
                                                    Read Case Study
                                                </>
                                            )}
                                        </button>

                                        {caseStudyOpen === index && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                transition={{ duration: 0.3 }}
                                                className="mt-4 space-y-4 pl-4 border-l-2 border-blue-500/20 text-sm"
                                            >
                                                <div>
                                                    <h4 className="font-semibold text-foreground mb-1 text-base">Problem & Constraints</h4>
                                                    <p>{caseStudy.problemAndConstraints}</p>
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-foreground mb-1 text-base">Architecture</h4>
                                                    <p>{caseStudy.architecture}</p>
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-foreground mb-1 text-base">Key Decision</h4>
                                                    <p>{caseStudy.keyDecision}</p>
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-foreground mb-1 text-base">Business Impact</h4>
                                                    <p>{caseStudy.businessImpact}</p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </ExpandableEntry>
                    );
                })}
            </div>
        </section>
    );
}
