import { NextResponse } from "next/server";
import { CoverLetter } from "@/types";
import { callGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { resume, companyName, jobTitle, hiringManager, jobDescription } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    const mockLetterContent = `Dear ${hiringManager || "Hiring Team at " + companyName},

I am writing to express my enthusiastic interest in the ${jobTitle} position at ${companyName}. With a strong background in software development and proven expertise in my field, I am confident that I can bring high value to your organization.

As outlined in my resume, I have successfully designed, built, and optimized complex applications, which align closely with the requirements of this role. I have worked extensively with modern development paradigms, enabling me to build solutions that are both scalable and efficient.

What excites me most about ${companyName} is your commitment to innovation and customer success. I would welcome the opportunity to discuss how my qualifications, technical skills, and drive can contribute to your goals.

Thank you for your time and consideration.

Sincerely,
${resume?.personalInfo?.fullName || "Your Name"}`;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Falling back to sandbox response.");
      const mockCL: CoverLetter = {
        id: Math.random().toString(),
        userId: resume?.userId || "user_default",
        resumeId: resume?.id,
        companyName,
        jobTitle,
        hiringManager,
        jobDescription,
        content: mockLetterContent,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return NextResponse.json(mockCL);
    }

    const prompt = `
      You are a professional hiring consultant and copywriter. Draft a persuasive, professional, and targeted cover letter for the candidate applying to:
      - Job Title: ${jobTitle}
      - Company Name: ${companyName}
      - Hiring Manager: ${hiringManager || "Hiring Committee"}

      Candidate details:
      - Name: ${resume?.personalInfo?.fullName || "Candidate"}
      - Professional Title: ${resume?.personalInfo?.jobTitle || "Professional"}
      - Summary: ${resume?.summary || ""}
      - Skills: ${resume?.skills?.technical?.join(", ") || ""}
      - Top Projects: ${resume?.projects?.map((p: { name: string }) => p.name).join(", ") || ""}

      Target Job Specifications (Optional Context):
      ${jobDescription || "Standard Role Specifications"}

      Instructions:
      1. Write in a clear, confident, yet humble professional tone (three paragraphs, around 250-300 words).
      2. Express clear interest in the company and explain why their achievements align with the role requirements.
      3. Focus on action-oriented results.
      
      Return a JSON object exactly like:
      {
        "content": "Dear [Hiring Manager],\\n\\n[Paragraph 1]\\n\\n[Paragraph 2]\\n\\n[Paragraph 3]\\n\\nSincerely,\\n[Candidate Name]"
      }
    `;

    try {
      const textOutput = await callGemini(prompt, apiKey);
      const parsed = JSON.parse(textOutput);

      const cl: CoverLetter = {
        id: Math.random().toString(),
        userId: resume?.userId || "user_default",
        resumeId: resume?.id,
        companyName,
        jobTitle,
        hiringManager,
        jobDescription,
        content: parsed.content || mockLetterContent,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      return NextResponse.json(cl);
    } catch (callErr) {
      console.warn("Gemini call failed in cover-letter, falling back to mock:", callErr);
      const cl: CoverLetter = {
        id: Math.random().toString(),
        userId: resume?.userId || "user_default",
        resumeId: resume?.id,
        companyName,
        jobTitle,
        hiringManager,
        jobDescription,
        content: mockLetterContent,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return NextResponse.json(cl);
    }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in cover-letter route:", error);
    return NextResponse.json(
      { error: "Failed to generate cover letter", details: errMessage },
      { status: 500 }
    );
  }
}
