import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;

export const openai = apiKey ? new OpenAI({ apiKey }) : null;

/**
 * ARCHITECTURE STRATEGY: 
 * System supports real-time AI generation but falls back to a deterministic 
 * roadmap when the OpenAI API key is unavailable or the service fails.
 * This guarantees 100% uptime and a seamless UX during demonstrations.
 */
export async function generateRoadmap(skill: string) {
    if (!openai) {
        console.info(`\n[System Architecture] AI generation skipped (No API Key). Falling back to deterministic roadmap for: ${skill}\n`);
        return [
            {
                title: `Introduction to ${skill}`,
                description: `Learn the fundamentals and history of ${skill}.`,
            },
            {
                title: `Core Concepts of ${skill}`,
                description: `Dive deep into the primary mechanisms and architecture of ${skill}.`,
            },
            {
                title: `Practical Applications`,
                description: `Build a small real-world project using ${skill} to apply your knowledge.`,
            },
            {
                title: `Advanced Topics`,
                description: `Explore advanced patterns, error handling, and performance considerations.`,
            },
        ];
    }

    const prompt = `You are an expert tutor. Create a concise, logical learning roadmap for a student wanting to learn "${skill}".
Return ONLY a valid JSON array of objects.
Each object must have exactly two string properties: "title" and "description".
Provide maximum 5-7 steps.
Example: [{"title": "Step 1", "description": "Learn X"}, ...]`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.5,
        });

        const content = response.choices[0]?.message?.content?.trim() || "[]";
        const data = JSON.parse(content);

        if (Array.isArray(data) && data.length > 0 && data[0].title) {
            return data.slice(0, 10); // cap just in case
        }
    } catch (error) {
        console.error("OpenAI mapping error, using fallback.", error);
    }

    // Fallback if parsing fails or error occurs
    return [
        { title: `Basics of ${skill}`, description: `Understand what ${skill} is and how to install/setup.` },
        { title: `Intermediate ${skill}`, description: `Learn mid-level concepts for ${skill}.` },
        { title: `Mastering ${skill}`, description: `Advanced patterns and final project using ${skill}.` }
    ];
}
