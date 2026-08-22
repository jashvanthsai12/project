"use client";

import React, { useState, useEffect } from "react";
import { Resume } from "@/types";
import {
  Search,
  Sparkles,
  Loader2,
  FileCheck2,
  Target,
  Wrench,
  CheckCircle2,
  XCircle,
} from "lucide-react";

export default function JobAnalyzerPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<{
    fitScore: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    skillsAudit: { skill: string; status: "match" | "missing" }[];
    relevanceFeedback: string;
  } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("user_resumes_list");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Resume[];
        queueMicrotask(() => {
          setResumes(parsed);
          if (parsed.length > 0) {
            setSelectedResumeId(parsed[0].id);
          }
        });
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleAnalyze = () => {
    if (!selectedResumeId) {
      alert("Please select a resume.");
      return;
    }
    setIsAnalyzing(true);

    setTimeout(() => {
      // Mock analyzer results based on selected resume skills
      const resume = resumes.find((r) => r.id === selectedResumeId);
      const userSkills = resume?.skills.technical || [];

      // Determine matching and missing
      const mockRequired = ["Docker", "Kubernetes", "TypeScript", "React", "PostgreSQL", "AWS", "CI/CD"];
      const matched = mockRequired.filter((s) =>
        userSkills.some((us) => us.toLowerCase().includes(s.toLowerCase()))
      );
      const missing = mockRequired.filter((s) => !matched.includes(s));

      const skillsAudit = mockRequired.map((s) => ({
        skill: s,
        status: matched.includes(s) ? ("match" as const) : ("missing" as const),
      }));

      const fitScore = Math.round((matched.length / mockRequired.length) * 100);

      setResults({
        fitScore: fitScore || 50,
        matchedKeywords: matched,
        missingKeywords: missing,
        skillsAudit,
        relevanceFeedback:
          matched.length > 3
            ? "Your resume has a strong technical foundation for this role. Emphasize your experiences deploying microservices with cloud tools to secure the callback."
            : "There are key framework gaps in cloud automation. Consider updating your skills block and projects section to emphasize Containerization and Database configurations.",
      });
      setIsAnalyzing(false);
    }, 1200);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          Job Fit Analyzer
          <Search className="h-6 w-6 text-indigo-500" />
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
          Perform matching audits to identify keyword gaps and role compatibility levels.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Input panel */}
        <div className="w-full lg:w-5/12 space-y-6">
          <div className="p-6 rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Target className="h-5 w-5 text-indigo-500" />
              Role Compatibility Setup
            </h3>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
                Select Target Resume
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id} className="dark:bg-zinc-900">
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
                Paste Job Ad Text
              </label>
              <textarea
                rows={6}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target employer job specifications here..."
                className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-xs bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || resumes.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-sm font-semibold transition"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running Match Audits...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Compatibility
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Panel */}
        <div className="w-full lg:w-7/12">
          {results ? (
            <div className="p-6 rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm space-y-6">
              {/* Score banner */}
              <div className="flex items-center justify-between p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-950/40 rounded-xl">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">Job Fit Score</h4>
                  <p className="text-xs text-slate-400">Match ratio against job description skills</p>
                </div>
                <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
                  {results.fitScore}%
                </span>
              </div>

              {/* Skills audit list */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wide flex items-center gap-1.5">
                  <Wrench className="h-4 w-4 text-indigo-500" />
                  Core Skills Audit
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {results.skillsAudit.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 border rounded-xl flex items-center justify-between text-xs bg-slate-50/30 dark:bg-zinc-800/10 dark:border-zinc-800"
                    >
                      <span className="font-semibold text-slate-800 dark:text-zinc-200">{item.skill}</span>
                      {item.status === "match" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                          <CheckCircle2 className="h-4 w-4" /> Match
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-500 font-semibold">
                          <XCircle className="h-4 w-4" /> Missing
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggestions */}
              <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/80">
                <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                  AI Fit Feedback
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed italic">
                  &quot;{results.relevanceFeedback}&quot;
                </p>
              </div>
            </div>
          ) : (
            <div className="h-[4in] flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-slate-50/20">
              <FileCheck2 className="h-12 w-12 text-slate-300 dark:text-zinc-800 mb-3" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Job Analysis Results</h3>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed mt-1">
                Configure your parameters and run a match check to view matching keywords and targeted resume optimization suggestions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
