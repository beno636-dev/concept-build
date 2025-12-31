import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'dummy-key-for-build',
});

// Helper to sanitize text for mailto
function sanitizeForEmail(text: string) {
    return text.replace(/[""]/g, '"').replace(/['']/g, "'");
}

export async function POST(req: Request) {
    try {
        const { project, status, checklist, photos, date, reportLink } = await req.json();

        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'dummy-key-for-build') {
            return NextResponse.json({
                error: 'OpenAI API Key missing',
                fallback: "Please configure your API key to use AI drafting."
            }, { status: 500 });
        }

        // Construct Context
        const statusSummary = Object.entries(status).map(([cat, item]: [string, any]) => {
            return `${cat}: ${item.status.toUpperCase()} ${item.comment ? `- ${item.comment}` : ''}`;
        }).join('\n');

        const checklistSummary = checklist.filter((i: any) => i.isChecked).map((i: any) => i.text).join(', ');

        const photoContext = photos.length > 0
            ? `There are ${photos.length} new photos attached showing: ${photos.map((p: any) => p.caption).join(', ')}`
            : "No photos this week.";

        const prompt = `
            You are a professional Project Manager at "Concept Build". 
            Write a "Weekly Project Update" email to the client for the project "${project.name}".
            
            TONE: Personable, professional, tailored, confidence-inspiring.
            
            CONTEXT:
            - Project: ${project.name}
            - PM Completion: ${project.pmCompletion}%
            - Status Overview: ${project.status}

            DETAILS:
            ${statusSummary}

            COMPLETED CHECKS: ${checklistSummary}

            PHOTOS: ${photoContext}
            
            REPORT LINK: ${reportLink}

            INSTRUCTIONS:
            1. Subject Line: "Weekly Update - ${project.name} - ${date ? new Date(date).toLocaleDateString() : new Date().toLocaleDateString()}"
            2. Opening: Friendly greeting (e.g., "Hi Team,"). DO NOT use "I hope this message finds you well".
            3. Body: 
               - Start by saying something like "Please find the weekly report for [Project Name] here: [Link] ." (Ensure there is a space before the full stop so the link works).
               - Summarize progress. 
               - STATUS HANDLING:
                 * GREEN items: Refer to them as "On Track".
                 * AMBER (Yellow) items: Explicitly describe the issues mentioned in the context.
                 * RED items: Refer to them as "Issues to discuss".
               - Mention the photos if attached.
            4. Closing: Sign off ONLY with "Kind regards," (do not add a name or placeholder, as the user has an auto-signature).
            5. FORMAT: Return JSON object with keys: "subject" and "body". The body should be plain text, suitable for email.
        `;

        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are a helpful Project Manager assistant." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        const content = response.choices[0]?.message?.content;
        if (!content) throw new Error("No content generated");

        const result = JSON.parse(content);

        return NextResponse.json({
            subject: result.subject,
            body: result.body
        });

    } catch (error: any) {
        console.error("AI Email Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
