"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Circle, LibraryBig, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface Step {
    title: string;
    description: string;
    completed: boolean;
}

interface LearningPath {
    _id: string;
    skill: string;
    status: string;
    roadmap: Step[];
    createdAt: string;
}

interface LearningPathCardProps {
    path: LearningPath;
    onUpdate: () => void;
    onDelete: (id: string) => void;
}

export function LearningPathCard({ path, onUpdate, onDelete }: LearningPathCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [updatingStep, setUpdatingStep] = useState<number | null>(null);

    const completedSteps = path.roadmap.filter((r) => r.completed).length;
    const progressPercent = Math.round((completedSteps / path.roadmap.length) * 100);

    const toggleStep = async (stepIndex: number, currentStatus: boolean) => {
        setUpdatingStep(stepIndex);
        try {
            const res = await fetch(`/api/learning-path/${path._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ stepIndex, completed: !currentStatus }),
            });
            if (!res.ok) throw new Error("Failed to update");
            onUpdate();
        } catch (error) {
            console.error(error);
            alert("Failed to update step.");
        } finally {
            setUpdatingStep(null);
        }
    };

    return (
        <Card className={cn(
            "border outline-none transition-all duration-300",
            path.status === "Completed" ? "border-green-200 bg-green-50/30 dark:border-green-900/40 dark:bg-green-900/10" : "border-neutral-200"
        )}>
            <CardHeader className="cursor-pointer pb-4" onClick={() => setIsExpanded(!isExpanded)}>
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2 text-xl capitalize">
                            <LibraryBig className="w-5 h-5 text-indigo-500" />
                            {path.skill}
                        </CardTitle>
                        <div className="flex items-center gap-3 text-sm text-neutral-500">
                            <span className={cn(
                                "px-2 py-0.5 rounded-full text-xs font-medium border",
                                path.status === "Completed" ? "border-green-500 text-green-600 bg-green-50" : "border-amber-400 text-amber-600 bg-amber-50"
                            )}>
                                {path.status}
                            </span>
                            <span>{progressPercent}% Complete</span>
                            <span>•</span>
                            <span>
                                {completedSteps} / {path.roadmap.length} Steps
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            className="h-8 w-8 !p-0 text-red-500 bg-red-100/50 hover:bg-red-200"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (confirm("Are you sure you want to delete this track?")) {
                                    onDelete(path._id);
                                }
                            }}
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                        <div className="p-2 bg-neutral-100 rounded-full dark:bg-neutral-800">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                    </div>
                </div>

                {/* Progress Bar Header */}
                <div className="w-full bg-neutral-200 rounded-full h-1.5 mt-4 dark:bg-neutral-800">
                    <div
                        className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            </CardHeader>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                    >
                        <CardContent className="pt-2 pb-6 space-y-3">
                            {path.roadmap.map((step, idx) => (
                                <div
                                    key={idx}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        toggleStep(idx, step.completed);
                                    }}
                                    className={cn(
                                        "flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all hover:shadow-sm",
                                        step.completed ? "bg-neutral-50 border-neutral-200/50 dark:bg-neutral-900/30" : "bg-white border-neutral-200 dark:bg-neutral-950",
                                        updatingStep === idx && "opacity-50 pointer-events-none"
                                    )}
                                >
                                    <div className="mt-0.5 shrink-0">
                                        {step.completed ? (
                                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                                        ) : (
                                            <Circle className="w-5 h-5 text-neutral-400" />
                                        )}
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <p className={cn("font-medium", step.completed && "line-through text-neutral-500")}>
                                            {idx + 1}. {step.title}
                                        </p>
                                        <p className="text-sm text-neutral-500 dark:text-neutral-400">
                                            {step.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </motion.div>
                )}
            </AnimatePresence>
        </Card>
    );
}
