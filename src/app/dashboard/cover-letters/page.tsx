"use client";

import React, { useState, useEffect } from "react";
import { CoverLetter } from "@/types";
import {
  FileSignature,
  FileText,
  Calendar,
  Trash2,
  Copy,
  Printer,
  FolderOpen,
  Eye,
} from "lucide-react";

export default function CoverLettersPage() {
  const [coverLetters, setCoverLetters] = useState<CoverLetter[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<CoverLetter | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("user_cover_letters_list");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        queueMicrotask(() => {
          setCoverLetters(parsed);
        });
      } catch (e) {
        console.error(e);
      }
    } else {
      // Fallback check: check if any letter was saved in the active draft
      // We can seed a list or let the user create one
    }
  }, []);

  const saveCoverLetters = (updated: CoverLetter[]) => {
    setCoverLetters(updated);
    localStorage.setItem("user_cover_letters_list", JSON.stringify(updated));
    localStorage.setItem("user_cover_letters_count", updated.length.toString());
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this cover letter?")) {
      const updated = coverLetters.filter((cl) => cl.id !== id);
      saveCoverLetters(updated);
      if (selectedLetter?.id === id) {
        setSelectedLetter(null);
      }
    }
  };

  const handleCopy = (content: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(content);
    alert("Copied to clipboard!");
  };

  const handlePrint = (content: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Cover Letter</title>
            <style>
              body {
                font-family: sans-serif;
                font-size: 14px;
                line-height: 1.6;
                padding: 40px;
                color: #333;
                max-width: 800px;
                margin: auto;
              }
              pre {
                white-space: pre-wrap;
                font-family: inherit;
              }
            </style>
          </head>
          <body>
            <pre>${content}</pre>
            <script>
              window.onload = function() {
                window.print();
                window.close();
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          Cover Letters
          <FileSignature className="h-6 w-6 text-indigo-500" />
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
          Review, copy, and print your customized targeted application cover letters.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Side: List */}
        <div className="w-full lg:w-1/2 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-500" />
            Generated Letters
          </h3>

          {coverLetters.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <FolderOpen className="h-10 w-10 text-slate-300 dark:text-zinc-700 mb-4" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Cover Letters</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                You haven&apos;t generated any cover letters yet. Head to the Resume Builder to generate a targeted cover letter for any role!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {coverLetters.map((cl) => (
                <div
                  key={cl.id}
                  onClick={() => setSelectedLetter(cl)}
                  className={`p-4 rounded-xl border transition cursor-pointer text-left ${
                    selectedLetter?.id === cl.id
                      ? "border-indigo-600 bg-indigo-50/20 dark:border-indigo-400 dark:bg-indigo-950/20"
                      : "border-slate-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900 hover:border-indigo-500/50"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                        {cl.jobTitle} at {cl.companyName}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{new Date(cl.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={(e) => handleCopy(cl.content, e)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800"
                        title="Copy text"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => handlePrint(cl.content, e)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800"
                        title="Print letter"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(cl.id, e)}
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800"
                        title="Delete letter"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Preview Canvas */}
        <div className="w-full lg:w-1/2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <Eye className="h-5 w-5 text-indigo-500" />
            Letter Content
          </h3>

          {selectedLetter ? (
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm relative space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-zinc-800/80">
                <div>
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                    {selectedLetter.jobTitle}
                  </h4>
                  <p className="text-xs text-slate-400">Targeting: {selectedLetter.companyName}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => handleCopy(selectedLetter.content, e)}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </button>
                  <button
                    onClick={(e) => handlePrint(selectedLetter.content, e)}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </button>
                </div>
              </div>
              <pre className="text-xs text-slate-700 dark:text-zinc-300 font-sans whitespace-pre-wrap leading-relaxed min-h-[4in] max-h-[6in] overflow-y-auto">
                {selectedLetter.content}
              </pre>
            </div>
          ) : (
            <div className="h-[4.5in] flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-slate-50/20">
              <FileSignature className="h-10 w-10 text-slate-300 dark:text-zinc-800 mb-2" />
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Select a cover letter from the list to view its complete structure and formatting detail.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
