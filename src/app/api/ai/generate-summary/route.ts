import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { targetRole, skills, experience, education } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    const fallbackSummary = `Dedicated and detail-oriented ${targetRole || "Professional"} with hands-on experience in ${(skills || []).slice(0, 4).join(", ") || "software technologies"}. Skilled at aligning complex development architectures to user needs, optimizing project scopes, and driving agile deliveries. Strong academic background from ${(education || [])[0] || "relevant university program"}.`;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Falling back to sandbox response.");
      return NextResponse.json({ summary: fallbackSummary });
    }

    const prompt = `
      You are an expert resume writer. Generate a professional summary (around 3 to 4 sentences, 60-80 words) for a candidate applying for the role of "${targetRole || "Software Developer"}".
      
      Here are the candidate's details:
      - Core Skills: ${(skills || []).join(", ")}
      - Experience: ${(experience || []).join("; ")}
      - Education: ${(education || []).join("; ")}

      Make the summary highly impact-driven, using professional action verbs. Do not mention "as a candidate" or use conversational fillers.
      Return the summary wrapped inside a standard JSON format exactly like:
      {
        "summary": "The generated summary text..."
      }
    `;

    try {
      const textOutput = await callGemini(prompt, apiKey);
      const parsed = JSON.parse(textOutput);
      return NextResponse.json({ summary: parsed.summary || fallbackSummary });
    } catch (callErr) {
      console.warn("Gemini call failed in generate-summary, falling back to sandbox:", callErr);
      return NextResponse.json({ summary: fallbackSummary });
    }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in generate-summary route:", error);
    return NextResponse.json(
      { error: "Failed to generate summary", details: errMessage },
      { status: 500 }
    );
  }
}
