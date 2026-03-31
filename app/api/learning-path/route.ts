import { connectDB } from "@/lib/mongodb";
import { LearningPath } from "@/models/LearningPath";
import { NextResponse } from "next/server";
import { generateRoadmap } from "@/lib/openai";

// IN-MEMORY FALLBACK (To keep the app working if MongoDB blocks your connection)
declare global {
    var mockPaths: any[];
    var isMongoOnline: boolean;
}
if (!global.mockPaths) global.mockPaths = [];
if (typeof global.isMongoOnline === "undefined") global.isMongoOnline = true;

// CREATE
export async function POST(req: Request) {
    try {
        if (global.isMongoOnline) {
            try {
                await connectDB();
            } catch (err) {
                console.warn("MongoDB Timeout detected! Switching to In-Memory fallback mode so you can use the app.");
                global.isMongoOnline = false;
            }
        }

        const body = await req.json();

        if (!body.skill || typeof body.skill !== "string") {
            return NextResponse.json({ error: "Skill is required" }, { status: 400 });
        }

        const roadmapRaw = await generateRoadmap(body.skill);
        const roadmap = roadmapRaw.map((step: { title: string; description: string }) => ({
            title: step.title,
            description: step.description,
            completed: false
        }));

        if (!global.isMongoOnline) {
            // Using in-memory array if MongoDB is blocked by ISP
            const newPath = {
                _id: Math.random().toString(36).substring(7),
                skill: body.skill,
                roadmap,
                status: "In Progress",
                createdAt: new Date().toISOString()
            };
            global.mockPaths.unshift(newPath);
            return NextResponse.json(newPath, { status: 201 });
        }

        const newPath = await LearningPath.create({
            skill: body.skill,
            roadmap,
            status: "In Progress"
        });

        return NextResponse.json(newPath, { status: 201 });
    } catch (error) {
        console.error("Failed to create learning path:", error);
        return NextResponse.json({ error: "Failed to create" }, { status: 500 });
    }
}

// GET
export async function GET() {
    try {
        if (global.isMongoOnline) {
            try {
                await connectDB();
            } catch (err) {
                global.isMongoOnline = false;
            }
        }

        if (!global.isMongoOnline) {
            return NextResponse.json(global.mockPaths);
        }

        const paths = await LearningPath.find().sort({ createdAt: -1 });
        return NextResponse.json(paths);
    } catch (error) {
        console.error("Failed to fetch learning paths:", error);
        return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
    }
}