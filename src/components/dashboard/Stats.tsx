import React from "react";
import { FileText, FileSignature, Award, Zap } from "lucide-react";

interface StatsProps {
  totalResumes?: number;
  totalCoverLetters?: number;
  averageAtsScore?: number;
  aiCreditsUsed?: number;
}

export const Stats: React.FC<StatsProps> = ({
  totalResumes = 0,
  totalCoverLetters = 0,
  averageAtsScore = 0,
  aiCreditsUsed = 0,
}) => {
  const cards = [
    {
      label: "Total Resumes",
      value: totalResumes,
      icon: FileText,
      color: "from-blue-500 to-indigo-500",
      description: "Active resume versions",
    },
    {
      label: "Cover Letters",
      value: totalCoverLetters,
      icon: FileSignature,
      color: "from-emerald-500 to-teal-500",
      description: "Tailored cover letters",
    },
    {
      label: "Average ATS Score",
      value: `${averageAtsScore}%`,
      icon: Award,
      color: "from-amber-500 to-orange-500",
      description: "Resume optimization score",
    },
    {
      label: "AI Enhancements",
      value: aiCreditsUsed,
      icon: Zap,
      color: "from-violet-500 to-purple-500",
      description: "AI optimizations performed",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="relative overflow-hidden rounded-2xl border border-slate-200/60 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-6 shadow-sm transition hover:shadow-md duration-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-sm`}
              >
                <Icon className="h-6 w-6" />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400 dark:text-zinc-500">
              {card.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};
