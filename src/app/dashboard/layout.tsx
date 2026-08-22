import React from "react";
import { UserButton } from "@clerk/nextjs";
import { Sparkles } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-zinc-950">
      {/* Client-side Sidebar with active route highlighting */}
      <DashboardSidebar />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 md:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-10 flex h-16 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-zinc-800 px-6 items-center justify-between">
          <div className="flex items-center md:hidden gap-2">
            <div className="h-7 w-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-bold bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              ResumeForge AI
            </span>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500 dark:text-zinc-400">
              Welcome back!
            </span>
            <span className="text-sm text-slate-300 dark:text-zinc-700">—</span>
            <span className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
              Let&apos;s build your dream career.
            </span>
          </div>
          <div className="flex items-center gap-4">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "h-9 w-9 border-2 border-indigo-100 dark:border-zinc-800 shadow-sm",
                },
              }}
            />
          </div>
        </header>

        {/* Page Render */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
