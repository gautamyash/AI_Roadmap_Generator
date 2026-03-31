"use client";

import { useState } from "react";
import { Info, CopyPlus, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

interface CreatePathFormProps {
    onSuccess: () => void;
}

export function CreatePathForm({ onSuccess }: CreatePathFormProps) {
    const [skill, setSkill] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!skill.trim()) {
            setError("Please enter a skill");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/learning-path", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ skill }),
            });

            if (!res.ok) {
                throw new Error("Failed to generate learning path");
            }

            setSkill("");
            onSuccess();
        } catch (err: unknown) {
            setError((err as Error).message || "An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="border-indigo-100 dark:border-indigo-900/50 shadow-md">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-500" />
                    Generate New Path
                </CardTitle>
                <CardDescription>
                    Enter any skill or topic you want to learn, and our AI will create a step-by-step personalized roadmap for you.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex gap-3">
                        <Input
                            value={skill}
                            onChange={(e) => {
                                setSkill(e.target.value);
                                if (error) setError("");
                            }}
                            placeholder="e.g. Next.js, Python, Digital Marketing..."
                            disabled={isLoading}
                            className="flex-1"
                        />
                        <Button type="submit" isLoading={isLoading} className="gap-2">
                            {!isLoading && <CopyPlus className="w-4 h-4" />}
                            Generate
                        </Button>
                    </div>
                    {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
                </form>

                <div className="mt-6 flex items-start gap-2 text-xs text-neutral-500 bg-neutral-50 p-3 flex-wrap rounded-lg dark:bg-neutral-900 dark:text-neutral-400">
                    <Info className="w-4 h-4 shrink-0 text-indigo-400 mt-0.5" />
                    <p className="flex-1 leading-relaxed">
                        <strong className="text-neutral-700 dark:text-neutral-300">Architecture Note:</strong> The system supports real-time OpenAI generation but seamlessly falls back to a deterministic roadmap algorithm if the API is unavailable.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
