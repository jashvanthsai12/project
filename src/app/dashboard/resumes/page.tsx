"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Resume } from "@/types";
import { DEFAULT_RESUME_DATA } from "@/lib/constants";
import { ResumeList } from "@/components/dashboard/ResumeList";
import { TemplateSelector } from "@/components/dashboard/TemplateSelector";
import { Sparkles, Plus } from "lucide-react";

export default function ResumesListPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("user_resumes_list");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        queueMicrotask(() => {
          setResumes(parsed);
        });
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const saveResumesList = (updated: Resume[]) => {
    setResumes(updated);
    localStorage.setItem("user_resumes_list", JSON.stringify(updated));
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
    localStorage.setItem("active_resume_draft", JSON.stringify(newResume));
    router.push(`/builder/${newId}`);
  };

  const handleDelete = (id: string) => {
    const updated = resumes.filter((r) => r.id !== id);
    saveResumesList(updated);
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
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            My Resumes
            <Sparkles className="h-6 w-6 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Manage, clone, edit, and organize all your custom resume versions.
          </p>
        </div>

        <button
          onClick={() => handleCreateResume("modern")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200"
        >
          <Plus className="h-5 w-5" />
          New Resume
        </button>
      </div>

      <ResumeList
        resumes={resumes}
        onDelete={handleDelete}
        onDuplicate={handleDuplicate}
        onRename={handleRename}
      />

      <div className="pt-6 border-t border-slate-200/60 dark:border-zinc-800/80">
        <TemplateSelector onCreateFromTemplate={handleCreateResume} />
      </div>
    </div>
  );
}
