"use client";

import { skills } from "@/lib/data";
import { motion } from "framer-motion";

const skillCategories = [
    {
        title: "Languages",
        skills: skills.languages,
        colorClasses: "badge-blue",
    },
    {
        title: "AI & Automation",
        skills: skills.aiAutomation,
        colorClasses: "badge-purple",
    },
    {
        title: "Frameworks",
        skills: skills.frameworks,
        colorClasses: "badge-green",
    },
    {
        title: "Backend",
        skills: skills.backend,
        colorClasses: "badge-purple",
    },
    {
        title: "Databases",
        skills: skills.databases,
        colorClasses: "badge-red",
    },
    {
        title: "Data & Analytics",
        skills: skills.dataAnalytics,
        colorClasses: "badge-green",
    },
    {
        title: "Cloud & Deployment",
        skills: skills.cloud,
        colorClasses: "badge-blue",
    },
    {
        title: "Data & ML (Applied)",
        skills: skills.dataML,
        colorClasses: "badge-purple",
    },
    {
        title: "Practices & Tooling",
        skills: skills.practices,
        colorClasses: "badge-yellow",
    },
];

export function SkillsSection() {
    return (
        <section className="py-4">
            <motion.h2
                className="text-3xl font-bold tracking-tight mb-4"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Skills
            </motion.h2>

            <motion.dl
                className="divide-y divide-border/60"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                {skillCategories.map((category) => (
                    <div key={category.title} className="grid gap-1.5 py-2.5 sm:grid-cols-[170px_1fr] sm:gap-4">
                        <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:pt-1">
                            {category.title}
                        </dt>
                        <dd className="flex flex-wrap gap-1.5">
                            {category.skills.map((skill) => (
                                <span
                                    key={skill}
                                    className={`inline-flex items-center rounded-full border text-xs px-2 py-0.5 ${category.colorClasses}`}
                                >
                                    {skill}
                                </span>
                            ))}
                        </dd>
                    </div>
                ))}
            </motion.dl>
        </section>
    );
}
