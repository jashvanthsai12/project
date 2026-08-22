import React from "react";
import { TEMPLATES } from "@/lib/constants";
import { Sparkles, FileText, CheckCircle } from "lucide-react";

interface TemplateSelectorProps {
  onCreateFromTemplate: (templateId: string) => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  onCreateFromTemplate,
}) => {
  // Add some aesthetic tags for the templates
  const templateMetadata: Record<string, { badge: string; color: string }> = {
    modern: { badge: "Popular", color: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
    professional: { badge: "Corporate", color: "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-400" },
    harvard: { badge: "Ivy League", color: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
    minimal: { badge: "Clean", color: "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400" },
    elegant: { badge: "Executive", color: "bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400" },
    executive: { badge: "Leadership", color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
    creative: { badge: "Dynamic", color: "bg-pink-50 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400" },
    google: { badge: "Tech Standard", color: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
    microsoft: { badge: "Enterprise", color: "bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400" },
    classic: { badge: "Traditional", color: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400" },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            Select a Template to Start
          </h3>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Choose from our collection of ATS-optimized resumes. You can change templates anytime.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {TEMPLATES.map((tpl) => {
          const meta = templateMetadata[tpl.id] || { badge: "Standard", color: "bg-slate-50 text-slate-600" };
          return (
            <div
              key={tpl.id}
              onClick={() => onCreateFromTemplate(tpl.id)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/60 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm hover:shadow-md hover:border-indigo-500/50 dark:hover:border-indigo-400/50 transition duration-200 cursor-pointer text-left"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${meta.color}`}>
                    {meta.badge}
                  </span>
                  <FileText className="h-4 w-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors text-base">
                    {tpl.name}
                  </h4>
                  <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1 line-clamp-2">
                    {tpl.description}
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-indigo-600 dark:text-indigo-400 font-semibold group-hover:translate-x-1 transition-transform">
                <span>Use Layout</span>
                <CheckCircle className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
