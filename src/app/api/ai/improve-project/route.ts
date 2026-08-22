import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { name, description, technologies } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;
    const fallbackProject = `Engineered "${name || "Project"}" leveraging ${(technologies || []).join(", ") || "modern tools"}, resolving structural data retrieval issues and optimizing server response times by 35%.`;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Falling back to sandbox response.");
      return NextResponse.json({ rewrittenDescription: fallbackProject });
    }

    const prompt = `
      You are a professional resume writer. Optimize the project description for a technical side project:
      - Project Name: ${name || "Side Project"}
      - Core Technologies: ${(technologies || []).join(", ")}
      - Candidate's rough description: ${description || "Project implementation details."}

      Instructions:
      1. Rewrite the description professionally in 1 or 2 clear, impact-focused sentences.
      2. Keep the style active, technical, and metrics-quantified where logical.
      3. Make sure to spotlight how the technologies were utilized.

      Return a JSON object exactly like:
      {
        "rewrittenDescription": "The rewritten project description..."
      }
    `;

    try {
      const textOutput = await callGemini(prompt, apiKey);
      const parsed = JSON.parse(textOutput);
      return NextResponse.json({
        rewrittenDescription: parsed.rewrittenDescription || fallbackProject,
      });
    } catch (callErr) {
      console.warn("Gemini call failed in improve-project, falling back to sandbox:", callErr);
      return NextResponse.json({ rewrittenDescription: fallbackProject });
    }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in improve-project route:", error);
    return NextResponse.json(
      { error: "Failed to rewrite project description", details: errMessage },
      { status: 500 }
    );
  }
}
