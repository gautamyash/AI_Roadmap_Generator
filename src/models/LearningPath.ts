import { Schema, Document, models, model } from "mongoose";

export interface ILearningStep {
    title: string;
    description: string;
    completed: boolean;
}

export interface ILearningPath extends Document {
    skill: string;
    roadmap: ILearningStep[];
    status: "In Progress" | "Completed";
    createdAt: Date;
    updatedAt: Date;
}

const LearningStepSchema = new Schema<ILearningStep>({
    title: { type: String, required: true },
    description: { type: String, required: true },
    completed: { type: Boolean, default: false },
});

const LearningPathSchema = new Schema<ILearningPath>(
    {
        skill: { type: String, required: true, trim: true },
        roadmap: { type: [LearningStepSchema], required: true },
        status: { type: String, enum: ["In Progress", "Completed"], default: "In Progress" },
    },
    { timestamps: true }
);

export const LearningPath = models.LearningPath || model<ILearningPath>("LearningPath", LearningPathSchema);