import React from "react";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import {
  ArrowRight,
  Zap,
  Award,
  FileSignature,
  Cpu,
  CheckCircle2,
} from "lucide-react";

import { AppLogo } from "@/components/ui/AppLogo";

export default async function LandingPage() {
  const { userId } = await auth();
  const isLoggedIn = !!userId;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-500 selection:text-white relative overflow-hidden flex flex-col">
      {/* Abstract background blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-pulse" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl -z-10 animate-pulse delay-700" />
      <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl -z-10" />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] -z-20" />

      {/* Navigation Header */}
      <header className="max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between border-b border-zinc-800/40 backdrop-blur-sm sticky top-0 z-50 bg-zinc-950/80">
        <div className="flex items-center gap-3">
          <div className="bg-zinc-900 border border-amber-500/20 p-1.5 rounded-xl shadow-lg shadow-amber-500/10">
            <AppLogo size={26} className="h-6 w-6" />
          </div>
          <span className="text-lg font-black tracking-tight bg-gradient-to-r from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-transparent">
            ResumeForge AI
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-zinc-400">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#templates" className="hover:text-white transition">Templates</a>
          <a href="#security" className="hover:text-white transition">ATS Checker</a>
        </nav>

        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition-all duration-200"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="text-sm font-bold text-zinc-400 hover:text-white transition"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-zinc-100 px-4 py-2 text-sm font-bold text-zinc-950 shadow-md transition-all duration-200"
              >
                Sign Up Free
              </Link>
            </>
          )}
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 pt-16 pb-24 text-center md:text-left flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/5 text-indigo-400 text-xs font-semibold">
            <Zap className="h-3.5 w-3.5" />
            Empowered by Gemini 2.5 Flash
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
            Build ATS-Friendly Resumes{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              in Seconds with AI
            </span>
          </h1>
          <p className="text-zinc-400 text-base md:text-lg leading-relaxed max-w-xl">
            Optimized templates, live responsive designs, dynamic cover letter builders, and professional real-time ATS keyword checker audits. Land your dream job.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-7 py-4 text-base font-bold text-white shadow-xl shadow-indigo-600/30 transition duration-200"
              >
                Go to Dashboard
                <ArrowRight className="h-5 w-5" />
              </Link>
            ) : (
              <Link
                href="/sign-up"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-7 py-4 text-base font-bold text-white shadow-xl shadow-indigo-600/30 transition duration-200"
              >
                Build My Resume Free
                <ArrowRight className="h-5 w-5" />
              </Link>
            )}
            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 px-7 py-4 text-base font-bold text-zinc-300 transition"
            >
              Explore Features
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2 text-xs font-semibold text-zinc-500 pt-6">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ATS Optimized
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              No Credit Card Required
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Export to PDF instantly
            </div>
          </div>
        </div>

        {/* Hero Preview Card */}
        <div className="flex-1 w-full max-w-lg relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl opacity-20 blur-xl group-hover:opacity-30 transition duration-1000" />
          <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 backdrop-blur-md shadow-2xl">
            {/* Mock Editor Canvas */}
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <span className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                Real-Time Preview Canvas
              </div>
            </div>

            <div className="space-y-4">
              <div className="h-6 w-1/3 bg-zinc-800 rounded-lg animate-pulse" />
              <div className="h-4 w-1/2 bg-zinc-800/50 rounded-lg animate-pulse" />
              <div className="space-y-2 pt-2">
                <div className="h-3 w-full bg-zinc-800/30 rounded" />
                <div className="h-3 w-5/6 bg-zinc-800/30 rounded" />
              </div>
              <div className="border-t border-zinc-800/80 pt-4 flex justify-between items-center text-xs text-zinc-500 font-bold">
                <span>ATS Compatibility</span>
                <span className="text-emerald-400">92% score</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FEATURES SECTION */}
      <section id="features" className="border-t border-zinc-900 bg-zinc-950/50 py-24 relative">
        <div className="max-w-7xl w-full mx-auto px-6 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Everything You Need to Get Hired
            </h2>
            <p className="text-zinc-400 text-sm md:text-base leading-relaxed">
              Equipped with professional utilities designed specifically to bypass ATS constraints and spotlight your skillsets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 hover:border-indigo-500/30 transition duration-300 space-y-4">
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                <Cpu className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-white">AI Powered Suggestions</h3>
              <p className="text-zinc-400 text-xs md:text-sm leading-relaxed">
                Utilize Gemini AI to optimize single bullet points, projects descriptions, and professional summaries using high-impact action verbs.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 hover:border-indigo-500/30 transition duration-300 space-y-4">
              <div className="h-10 w-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Detailed ATS Audits</h3>
              <p className="text-zinc-400 text-xs md:text-sm leading-relaxed">
                Check key metrics of formatting, keyword compliance, and grammar. Get exact feedback on missing skills or structure faults instantly.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 hover:border-indigo-500/30 transition duration-300 space-y-4">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <FileSignature className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Cover Letter AI</h3>
              <p className="text-zinc-400 text-xs md:text-sm leading-relaxed">
                Generate highly tailored cover letters custom written to match the specific company context and target role requirements of the employer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-zinc-900 py-10 px-6 text-center text-xs text-zinc-600 bg-zinc-950">
        <p>© 2026 ResumeForge AI. All rights reserved. Built using Next.js & Tailwind CSS.</p>
      </footer>
    </div>
  );
}
