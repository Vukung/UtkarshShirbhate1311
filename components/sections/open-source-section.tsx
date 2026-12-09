"use client";

import { ExpandableEntry, SkillPills } from "@/components/sections/expandable-list";
import { Button } from "@/components/ui/button";
import { openSource } from "@/lib/data";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, Download, Github, Star, Users } from "lucide-react";
import { useState } from "react";

export function OpenSourceSection() {

    return (
        <section className="py-4">
            <motion.h2
                className="text-3xl font-bold tracking-tight mb-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Open Source Contributions
            </motion.h2>

            <div className="relative border-l border-zinc-800 ml-3 space-y-8">
                {openSource.map((project, index) => {
                    const logo = project.logo;
                    return (
                        <ExpandableEntry
                            key={project.title}
                            index={index}
                            title={project.title}
                            media={
                                logo ? (
                                    <img src={logo} alt="" className="w-full h-full object-cover scale-110" />
                                ) : (
                                    <span className="text-lg font-bold text-foreground">{project.title.charAt(0).toUpperCase()}</span>
                                )
                            }
                            meta={
                                <>
                                    <span className="font-medium">Open Source Project</span>
                                    <span className="mx-1.5">·</span>
                                    <span>{project.duration}</span>
                                </>
                            }
                            summary={
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                    <SkillPills skills={project.skills} />
                                    <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs border-zinc-700 bg-zinc-900/50 hover:bg-zinc-800 hover:text-white" asChild>
                                        <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                                            <Github className="w-3.5 h-3.5 mr-1.5" />
                                            GitHub (Merged PRs)
                                        </a>
                                    </Button>
                                </div>
                            }
                        >
                            <OpenSourceDetails project={project} />
                        </ExpandableEntry>
                    );
                })}
            </div>
        </section>
    );
}

function OpenSourceDetails({ project }: { project: typeof openSource[0] }) {
    const [caseStudyOpen, setCaseStudyOpen] = useState(false);
    const stats = project.stats;
    const caseStudy = project.caseStudy;

    return (
        <div className="text-muted-foreground text-sm leading-relaxed space-y-3">
            <p className="text-base">{project.description}</p>

            {/* Stats recorded at the time of contribution */}
            <div className="flex flex-wrap gap-4 py-1">
                <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <Download className="w-4 h-4 text-green-600 dark:text-green-500" />
                    <span className="font-semibold text-foreground">{stats.downloads}</span>
                    <span>downloads</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <Star className="w-4 h-4 text-yellow-600 dark:text-yellow-500" />
                    <span className="font-semibold text-foreground">{stats.stars}</span>
                    <span>stars</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <Users className="w-4 h-4 text-blue-600 dark:text-blue-500" />
                    <span className="font-semibold text-foreground">{stats.contributors}</span>
                    <span>contributors</span>
                </div>
            </div>
            <p className="text-xs">at the time of contribution</p>

            <ul className="list-disc list-outside ml-5 space-y-2">
                {project.contributions.map((contribution, cIndex) => (
                    <li key={cIndex} className="pl-1 text-base">
                        {contribution}
                    </li>
                ))}
            </ul>

            {caseStudy && (
                <div className="pt-2">
                    <button
                        type="button"
                        onClick={() => setCaseStudyOpen(!caseStudyOpen)}
                        aria-expanded={caseStudyOpen}
                        className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                    >
                        {caseStudyOpen ? (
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

                    {caseStudyOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            transition={{ duration: 0.3 }}
                            className="mt-4 space-y-4 pl-4 border-l-2 border-blue-500/20 text-sm"
                        >
                            {caseStudy.howIFound && (
                                <div>
                                    <h4 className="font-semibold text-foreground mb-1 text-base">How I Found the Project</h4>
                                    <p className="whitespace-pre-line">{caseStudy.howIFound}</p>
                                </div>
                            )}
                            {caseStudy.constraintsAndDesign && (
                                <div>
                                    <h4 className="font-semibold text-foreground mb-1 text-base">Constraints & Design Considerations</h4>
                                    <p className="whitespace-pre-line">{caseStudy.constraintsAndDesign}</p>
                                </div>
                            )}
                            {caseStudy.architectureAndImprovements && (
                                <div>
                                    <h4 className="font-semibold text-foreground mb-1 text-base">Architecture & Forward-Looking Improvements</h4>
                                    <p className="whitespace-pre-line">{caseStudy.architectureAndImprovements}</p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </div>
            )}
        </div>
    );
}
