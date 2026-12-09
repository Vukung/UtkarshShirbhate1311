"use client";

import { ExpandableEntry, SkillPills } from "@/components/sections/expandable-list";
import { Button } from "@/components/ui/button";
import { projects } from "@/lib/data";
import { motion } from "framer-motion";
import { ExternalLink, FolderGit2, Github, TrendingUp } from "lucide-react";

export function ProjectsSection() {

    return (
        <section className="py-4">
            <motion.h2
                className="text-3xl font-bold tracking-tight mb-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Projects
            </motion.h2>

            <div className="relative border-l border-zinc-800 ml-3 space-y-8">
                {projects.map((project, index) => {
                    const logo = "logo" in project ? project.logo : undefined;
                    const headline = project.stats?.impact || project.stats?.accuracy;
                    const hasLive = project.links.live && project.links.live !== "#";

                    return (
                        <ExpandableEntry
                            key={project.title}
                            index={index}
                            title={project.title}
                            media={
                                logo ? (
                                    <img src={logo} alt="" className="w-full h-full object-cover scale-110" />
                                ) : (
                                    <FolderGit2 className="w-6 h-6 text-muted-foreground" />
                                )
                            }
                            meta={
                                <>
                                    <span>{project.duration}</span>
                                    {headline && (
                                        <>
                                            <span className="mx-1.5">·</span>
                                            <span className="inline-flex items-center gap-1 font-medium text-green-600 dark:text-green-400">
                                                <TrendingUp className="w-3.5 h-3.5" />
                                                {headline}
                                            </span>
                                        </>
                                    )}
                                </>
                            }
                            summary={
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                    <SkillPills skills={project.skills} />
                                    {(hasLive || project.links.github) && (
                                        <div className="flex gap-2">
                                            {hasLive && (
                                                <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs border-zinc-700 bg-zinc-900/50 hover:bg-zinc-800 hover:text-white" asChild>
                                                    <a href={project.links.live} target="_blank" rel="noopener noreferrer">
                                                        <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                                                        Live Demo
                                                    </a>
                                                </Button>
                                            )}
                                            {project.links.github && (
                                                <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs border-zinc-700 bg-zinc-900/50 hover:bg-zinc-800 hover:text-white" asChild>
                                                    <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                                                        <Github className="w-3.5 h-3.5 mr-1.5" />
                                                        GitHub
                                                    </a>
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            }
                        >
                            <div className="text-muted-foreground leading-relaxed space-y-3">
                                {project.description && <p className="text-base">{project.description}</p>}
                                <ul className="list-disc list-outside ml-5 space-y-2">
                                    {project.highlights.map((highlight, hIndex) => (
                                        <li key={hIndex} className="pl-1 text-base">
                                            {highlight}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </ExpandableEntry>
                    );
                })}
            </div>
        </section>
    );
}
