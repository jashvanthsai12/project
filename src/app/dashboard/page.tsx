"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Resume } from "@/types";
import { DEFAULT_RESUME_DATA } from "@/lib/constants";
import { Stats } from "@/components/dashboard/Stats";
import { ResumeList } from "@/components/dashboard/ResumeList";
import { TemplateSelector } from "@/components/dashboard/TemplateSelector";
import { Sparkles, Plus } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [stats, setStats] = useState({
    totalResumes: 0,
    totalCoverLetters: 0,
    averageAtsScore: 78, // Initial mock average
    aiCreditsUsed: 12,  // Initial mock enhancements
  });

  // Load resumes from localStorage on client side
  useEffect(() => {
    const loadResumes = () => {
      const savedResumesRaw = localStorage.getItem("user_resumes_list");
      let loadedResumes: Resume[] = [];

      if (savedResumesRaw) {
        try {
          loadedResumes = JSON.parse(savedResumesRaw);
        } catch (e) {
          console.error("Failed to parse saved resumes:", e);
        }
      } else {
        // Fallback check: check if there is an active draft we can seed into list
        const activeDraftRaw = localStorage.getItem("active_resume_draft");
        if (activeDraftRaw) {
          try {
            const activeDraft = JSON.parse(activeDraftRaw) as Resume;
            if (activeDraft.title) {
              loadedResumes = [{ ...activeDraft, id: activeDraft.id || "default-draft" }];
              localStorage.setItem("user_resumes_list", JSON.stringify(loadedResumes));
            }
          } catch (e) {
            console.error("Failed to parse active draft:", e);
          }
        }
      }

      setResumes(loadedResumes);
      setStats((prev) => ({
        ...prev,
        totalResumes: loadedResumes.length,
        totalCoverLetters: localStorage.getItem("user_cover_letters_count")
          ? parseInt(localStorage.getItem("user_cover_letters_count") || "0")
          : 0,
      }));
    };

    loadResumes();
  }, []);

  const saveResumesList = (updated: Resume[]) => {
    setResumes(updated);
    localStorage.setItem("user_resumes_list", JSON.stringify(updated));
    setStats((prev) => ({
      ...prev,
      totalResumes: updated.length,
    }));
  };

  const handleCreateResume = (templateId: string) => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newResume: Resume = {
      ...(DEFAULT_RESUME_DATA as Resume),
      id: newId,
      title: `Resume ${resumes.length + 1}`,
      templateId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [newResume, ...resumes];
    saveResumesList(updated);

    // Set this new resume as active editor draft
    localStorage.setItem("active_resume_draft", JSON.stringify(newResume));

    // Route to builder
    router.push(`/builder/${newId}`);
  };

  const handleDelete = (id: string) => {
    const updated = resumes.filter((r) => r.id !== id);
    saveResumesList(updated);

    // If active draft is deleted, clean it up
    const activeDraftRaw = localStorage.getItem("active_resume_draft");
    if (activeDraftRaw) {
      try {
        const activeDraft = JSON.parse(activeDraftRaw);
        if (activeDraft.id === id) {
          localStorage.removeItem("active_resume_draft");
        }
      } catch (e) {
        console.error("Failed to parse active draft in delete:", e);
      }
    }
  };

  const handleDuplicate = (id: string) => {
    const target = resumes.find((r) => r.id === id);
    if (!target) return;

    const newId = Math.random().toString(36).substr(2, 9);
    const duplicated: Resume = {
      ...target,
      id: newId,
      title: `${target.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [duplicated, ...resumes];
    saveResumesList(updated);
  };

  const handleRename = (id: string, newTitle: string) => {
    const updated = resumes.map((r) =>
      r.id === id ? { ...r, title: newTitle, updatedAt: new Date().toISOString() } : r
    );
    saveResumesList(updated);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Dashboard
            <Sparkles className="h-6 w-6 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Build, optimize, and organize your job application materials in one hub.
          </p>
        </div>
        <button
          onClick={() => handleCreateResume("modern")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all duration-200"
        >
          <Plus className="h-5 w-5" />
          Create Resume
        </button>
      </div>

      {/* KPI Stats Grid */}
      <Stats
        totalResumes={stats.totalResumes}
        totalCoverLetters={stats.totalCoverLetters}
        averageAtsScore={stats.averageAtsScore}
        aiCreditsUsed={stats.aiCreditsUsed}
      />

      {/* Main List */}
      <div className="pt-4 border-t border-slate-200/60 dark:border-zinc-800/80">
        <ResumeList
          resumes={resumes}
          onDelete={handleDelete}
          onDuplicate={handleDuplicate}
          onRename={handleRename}
        />
      </div>

      {/* Templates Selector */}
      <div className="pt-6 border-t border-slate-200/60 dark:border-zinc-800/80">
        <TemplateSelector onCreateFromTemplate={handleCreateResume} />
      </div>
    </div>
  );
}
