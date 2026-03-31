import { connectDB } from "@/lib/mongodb";
import { LearningPath } from "@/models/LearningPath";
import { NextResponse } from "next/server";

declare global {
    var mockPaths: any[];
    var isMongoOnline: boolean;
}

// UPDATE completion status of steps
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = (await params).id;
        const body = await req.json();
        const { stepIndex, completed } = body;

        if (typeof stepIndex !== "number" || typeof completed !== "boolean") {
            return NextResponse.json({ error: "Invalid data format" }, { status: 400 });
        }

        if (global.isMongoOnline !== false) {
            try {
                await connectDB();
                global.isMongoOnline = true;
            } catch {
                global.isMongoOnline = false;
            }
        }

        // In-memory fallback
        if (global.isMongoOnline === false) {
            const pathIndex = global.mockPaths.findIndex(p => p._id === id);
            if (pathIndex === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });

            if (global.mockPaths[pathIndex].roadmap[stepIndex]) {
                global.mockPaths[pathIndex].roadmap[stepIndex].completed = completed;
                const allCompleted = global.mockPaths[pathIndex].roadmap.every((s: any) => s.completed);
                global.mockPaths[pathIndex].status = allCompleted ? "Completed" : "In Progress";
                return NextResponse.json(global.mockPaths[pathIndex]);
            }
            return NextResponse.json({ error: "Step index out of bounds" }, { status: 400 });
        }

        const path = await LearningPath.findById(id);

        if (!path) {
            return NextResponse.json({ error: "Learning Path not found" }, { status: 404 });
        }

        if (path.roadmap[stepIndex]) {
            path.roadmap[stepIndex].completed = completed;

            // Check if all are completed
            const allCompleted = path.roadmap.every((step: { completed: boolean }) => step.completed);
            path.status = allCompleted ? "Completed" : "In Progress";

            await path.save();
            return NextResponse.json(path);
        } else {
            return NextResponse.json({ error: "Step index out of bounds" }, { status: 400 });
        }

    } catch (error) {
        console.error("Failed to update path:", error);
        return NextResponse.json({ error: "Failed to update" }, { status: 500 });
    }
}

// DELETE a learning path
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = (await params).id;

        if (global.isMongoOnline !== false) {
            try {
                await connectDB();
                global.isMongoOnline = true;
            } catch {
                global.isMongoOnline = false;
            }
        }

        // In-memory fallback
        if (global.isMongoOnline === false) {
            const idx = global.mockPaths.findIndex(p => p._id === id);
            if (idx !== -1) {
                global.mockPaths.splice(idx, 1);
                return NextResponse.json({ message: "Successfully deleted", pathId: id });
            }
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        const deletedPath = await LearningPath.findByIdAndDelete(id);

        if (!deletedPath) {
            return NextResponse.json({ error: "Learning Path not found" }, { status: 404 });
        }

        return NextResponse.json({ message: "Successfully deleted", pathId: id });
    } catch (error) {
        console.error("Failed to delete path:", error);
        return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
    }
}
