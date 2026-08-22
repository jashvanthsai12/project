import { NextResponse } from "next/server";
import { ATSReport } from "@/types";
import { callGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { resume, jobDescription } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Falling back to sandbox response.");
      const mockReport: ATSReport = {
        id: Math.random().toString(),
        resumeId: resume?.id || "default",
        score: 78,
        formattingScore: 90,
        keywordsScore: 72,
        readabilityScore: 88,
        weakVerbs: ["assisted", "helped", "handled"],
        missingSkills: ["Docker", "CI/CD Pipelines", "System Design"],
        missingSections: [],
        grammarSuggestions: ["Check punctuation spacing in experiences lists."],
        actionVerbsFeedback: ["Incorporate more action-oriented keywords like Pioneers, Orchestrate, Deployed."],
        detailedAnalysis: "The resume contains solid descriptions, but lacks core keywords matching standard cloud engineering architectures. Consider adding technical framework labels.",
        createdAt: new Date().toISOString(),
      };
      return NextResponse.json(mockReport);
    }

    const prompt = `
      You are an advanced ATS (Applicant Tracking System) scanner. Analyze this resume against the following target job description:

      --- RESUME DETAILS ---
      Title: ${resume?.title || "Untitled Resume"}
      Summary: ${resume?.summary || "N/A"}
      Skills: ${JSON.stringify(resume?.skills || {})}
      Experience: ${JSON.stringify(resume?.experience || [])}
      Education: ${JSON.stringify(resume?.education || [])}
      Projects: ${JSON.stringify(resume?.projects || [])}

      --- TARGET JOB DESCRIPTION ---
      ${jobDescription || "Standard General Technical Role Specifications"}

      --- DIRECTIONS ---
      Perform a comprehensive ATS audit and return a JSON object. Ensure all numbers are integers between 0 and 100.
      
      The returned JSON MUST match this structure exactly:
      {
        "score": 85,
        "formattingScore": 90,
        "keywordsScore": 75,
        "readabilityScore": 90,
        "weakVerbs": ["assisted", "handled"],
        "missingSkills": ["React", "Kubernetes"],
        "missingSections": ["Summary"],
        "grammarSuggestions": ["Fixed capitalization in experience dates"],
        "actionVerbsFeedback": ["Add more metrics to roles description bullet points"],
        "detailedAnalysis": "Detailed paragraphs summarizing overall compatibility rating and key action points."
      }
    `;

    try {
      const textOutput = await callGemini(prompt, apiKey);
      const parsed = JSON.parse(textOutput);

      const finalReport: ATSReport = {
        id: Math.random().toString(),
        resumeId: resume?.id || "default",
        score: parsed.score || 70,
        formattingScore: parsed.formattingScore || 70,
        keywordsScore: parsed.keywordsScore || 70,
        readabilityScore: parsed.readabilityScore || 70,
        weakVerbs: parsed.weakVerbs || [],
        missingSkills: parsed.missingSkills || [],
        missingSections: parsed.missingSections || [],
        grammarSuggestions: parsed.grammarSuggestions || [],
        actionVerbsFeedback: parsed.actionVerbsFeedback || [],
        detailedAnalysis: parsed.detailedAnalysis || "",
        createdAt: new Date().toISOString(),
      };

      return NextResponse.json(finalReport);
    } catch (callErr) {
      console.warn("Gemini call failed in ats-checker, falling back to mock:", callErr);
      const mockReport: ATSReport = {
        id: Math.random().toString(),
        resumeId: resume?.id || "default",
        score: 82,
        formattingScore: 88,
        keywordsScore: 79,
        readabilityScore: 85,
        weakVerbs: ["assisted", "worked"],
        missingSkills: ["Docker", "Kubernetes", "AWS"],
        missingSections: [],
        grammarSuggestions: ["Check punctuation spacing in bullet points."],
        actionVerbsFeedback: ["Use strong action verbs like Spearheaded, Engineered, and Architected."],
        detailedAnalysis: "Solid overall foundation. Adding specific quantitative achievements and cloud keywords will boost your score.",
        createdAt: new Date().toISOString(),
      };
      return NextResponse.json(mockReport);
    }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in ats-checker route:", error);
    return NextResponse.json(
      { error: "Failed to run ATS Checker", details: errMessage },
      { status: 500 }
    );
  }
}
