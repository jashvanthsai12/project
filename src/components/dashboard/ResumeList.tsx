import React, { useState } from "react";
import Link from "next/link";
import { Resume } from "@/types";
import {
  FileText,
  Calendar,
  MoreVertical,
  Edit2,
  Copy,
  Trash2,
  ArrowRight,
  FolderOpen,
} from "lucide-react";

interface ResumeListProps {
  resumes: Resume[];
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onRename: (id: string, newTitle: string) => void;
}

export const ResumeList: React.FC<ResumeListProps> = ({
  resumes,
  onDelete,
  onDuplicate,
  onRename,
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const toggleMenu = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMenu(activeMenu === id ? null : id);
  };

  const handleRenamePrompt = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMenu(null);
    const newTitle = prompt("Enter a new title for your resume:", currentTitle);
    if (newTitle && newTitle.trim() !== "") {
      onRename(id, newTitle.trim());
    }
  };

  // Close menus on click outside
  React.useEffect(() => {
    const closeMenu = () => setActiveMenu(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, []);

  if (resumes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 mb-4">
          <FolderOpen className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Resumes Yet</h3>
        <p className="text-sm text-slate-400 dark:text-zinc-500 mt-1 max-w-sm">
          You haven&apos;t created any resumes yet. Select a template below or click &quot;Create Resume&quot; to get started!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
        <FileText className="h-5 w-5 text-indigo-500" />
        Your Resumes
      </h3>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {resumes.map((resume) => (
          <div
            key={resume.id}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/60 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm hover:shadow-md hover:border-indigo-500/50 dark:hover:border-indigo-400/50 transition duration-200"
          >
            {/* Header / Menu */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white line-clamp-1">
                    {resume.title}
                  </h4>
                  <p className="text-xs text-slate-400 dark:text-zinc-500 capitalize">
                    {resume.templateId} Template
                  </p>
                </div>
              </div>

              {/* Action Dropdown */}
              <div className="relative">
                <button
                  onClick={(e) => toggleMenu(resume.id, e)}
                  className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition"
                >
                  <MoreVertical className="h-4.5 w-4.5" />
                </button>

                {activeMenu === resume.id && (
                  <div className="absolute right-0 mt-1.5 w-44 origin-top-right rounded-xl border border-slate-200/60 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-lg ring-1 ring-black/5 z-20">
                    <button
                      onClick={(e) => handleRenamePrompt(resume.id, resume.title, e)}
                      className="flex w-full items-center px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-300 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition"
                    >
                      <Edit2 className="mr-2 h-4 w-4 text-slate-400" />
                      Rename
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenu(null);
                        onDuplicate(resume.id);
                      }}
                      className="flex w-full items-center px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-300 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition"
                    >
                      <Copy className="mr-2 h-4 w-4 text-slate-400" />
                      Duplicate
                    </button>
                    <div className="h-px bg-slate-100 dark:bg-zinc-800/80 my-1" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenu(null);
                        if (confirm(`Are you sure you want to delete "${resume.title}"?`)) {
                          onDelete(resume.id);
                        }
                      }}
                      className="flex w-full items-center px-3 py-2 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 transition"
                    >
                      <Trash2 className="mr-2 h-4 w-4 text-red-400 dark:text-red-400/80" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Date Details */}
            <div className="mt-6 flex items-center gap-2 text-xs text-slate-400 dark:text-zinc-500">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                Updated: {resume.updatedAt ? new Date(resume.updatedAt).toLocaleDateString() : "Just now"}
              </span>
            </div>

            {/* Go to Builder */}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800/80">
              <Link
                href={`/builder/${resume.id}`}
                className="flex items-center justify-between text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:translate-x-1 transition-transform"
              >
                <span>Edit Resume</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
