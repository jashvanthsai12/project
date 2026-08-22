import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { bullet, role, company } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;
    const fallbackBullet = `Led development of critical features as a ${role || "Engineer"} at ${company || "Organization"}, improving responsiveness and system uptime by 30% through robust architecture design.`;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Falling back to sandbox response.");
      return NextResponse.json({
        improvedBullet: fallbackBullet,
        explanation: "Added metric-oriented results and action-driven structure.",
      });
    }

    const prompt = `
      You are a professional resume writer. Optimize the following work achievement bullet point:
      "${bullet}"

      Context:
      - Role: ${role || "Developer"}
      - Company: ${company || "Company"}

      Instructions:
      1. Rewrite the bullet point using the Google XYZ formula: "Accomplished [X] as measured by [Y], by doing [Z]".
      2. Start with a strong action verb (e.g. Orchestrated, Spearheaded, Engineered).
      3. Quantify the results with logical estimations or numbers (e.g., 20% latency reduction, $5k budget saved, 5-member team led).
      4. Make sure it stays concise and professional.
      
      Return a JSON object exactly like:
      {
        "improvedBullet": "The optimized bullet point text...",
        "explanation": "Brief explanation of the changes made..."
      }
    `;

    try {
      const textOutput = await callGemini(prompt, apiKey);
      const parsed = JSON.parse(textOutput);
      return NextResponse.json({
        improvedBullet: parsed.improvedBullet || fallbackBullet,
        explanation: parsed.explanation || "Optimized action phrasing and impact structure.",
      });
    } catch (callErr) {
      console.warn("Gemini call failed in improve-bullet, falling back to sandbox:", callErr);
      return NextResponse.json({
        improvedBullet: fallbackBullet,
        explanation: "Added metric-oriented results and action-driven structure.",
      });
    }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in improve-bullet route:", error);
    return NextResponse.json(
      { error: "Failed to improve bullet point", details: errMessage },
      { status: 500 }
    );
  }
}
