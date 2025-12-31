import { NextResponse } from 'next/server';
import OpenAI from 'openai';

import fs from 'fs';
import path from 'path';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'dummy-key-for-build',
});

function logToFile(message: string) {
    try {
        const logPath = path.join(process.cwd(), 'api-debug.log');
        fs.appendFileSync(logPath, `${new Date().toISOString()} - ${message}\n`);
    } catch (e) {
        // ignore
    }
}

export async function POST(req: Request) {
    try {
        logToFile("Recieved request at /api/ai/annotate");
        const { image } = await req.json();

        if (!image) {
            logToFile("Error: No image provided");
            return NextResponse.json({ error: 'No image provided' }, { status: 400 });
        }

        // Check for dummy key to avoid 500 from OpenAI lib
        const apiKey = process.env.OPENAI_API_KEY;
        logToFile(`API Key present: ${!!apiKey}, Length: ${apiKey?.length}`);
        logToFile(`Image length: ${image.length}`);

        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'dummy-key-for-build') {
            logToFile("Warn: Dummy key detected");
            console.warn("OpenAI API Key missing, returning default caption.");
            return NextResponse.json({ caption: "" });
        }

        logToFile("Calling OpenAI...");
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "user",
                    content: [
                        { type: "text", text: "Identify the office fitout element and its current state (e.g., being painted, to be painted, or roughed in). Keep it under 5 words." },
                        {
                            type: "image_url",
                            image_url: {
                                "url": image, // Expecting base64 data URL
                            },
                        },
                    ],
                },
            ],
            max_tokens: 10,
        });
        logToFile("OpenAI responded");

        const caption = response.choices[0]?.message?.content || "Site Photo";
        logToFile(`Generated caption: ${caption}`);

        // Remove any periods or quotes if AI adds them
        const cleanCaption = caption.replace(/[\."]/g, '').trim();

        return NextResponse.json({ caption: cleanCaption });

    } catch (error) {
        logToFile(`Error: ${error}`);
        console.error("AI Annotation Error:", error);
        // Return 200 with empty caption so UI doesn't break, just falls back to manual
        return NextResponse.json({ caption: "" });
    }
}
