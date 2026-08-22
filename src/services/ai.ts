import { Resume, ATSReport, CoverLetter } from "@/types";

export interface AIImproveBulletResponse {
  improvedBullet: string;
  explanation?: string;
}

export interface AISummaryResponse {
  summary: string;
}

export class AIService {
  /**
   * Generates a professional summary based on experience, education, skills, and target role.
   */
  static async generateSummary(params: {
    targetRole: string;
    skills: string[];
    experience: string[];
    education: string[];
  }): Promise<AISummaryResponse> {
    const response = await fetch("/api/ai/generate-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error("Failed to generate summary using AI.");
    }

    return response.json();
  }

  /**
   * Optimizes a resume experience description bullet point with action verbs and quantifiable metrics.
   */
  static async improveBullet(params: {
    bullet: string;
    role: string;
    company: string;
  }): Promise<AIImproveBulletResponse> {
    const response = await fetch("/api/ai/improve-bullet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error("Failed to improve bullet point using AI.");
    }

    return response.json();
  }

  /**
   * Rewrites a project description professionally.
   */
  static async improveProjectDescription(params: {
    name: string;
    description: string;
    technologies: string[];
  }): Promise<{ rewrittenDescription: string }> {
    const response = await fetch("/api/ai/improve-project", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error("Failed to improve project description using AI.");
    }

    return response.json();
  }

  /**
   * Analyzes a resume against default criteria or a specific job description to generate an ATS Report.
   */
  static async analyzeATS(params: {
    resume: Resume;
    jobDescription?: string;
  }): Promise<ATSReport> {
    const response = await fetch("/api/ai/ats-checker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error("Failed to run ATS analysis.");
    }

    return response.json();
  }

  /**
   * Generates a cover letter based on resume and job description.
   */
  static async generateCoverLetter(params: {
    resume: Resume;
    companyName: string;
    jobTitle: string;
    hiringManager?: string;
    jobDescription?: string;
  }): Promise<CoverLetter> {
    const response = await fetch("/api/ai/cover-letter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error("Failed to generate cover letter.");
    }

    return response.json();
  }
}
