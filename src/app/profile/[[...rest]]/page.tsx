import { UserProfile } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 p-6 sm:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>

        <div className="flex flex-col items-center">
          <UserProfile
            routing="hash"
            appearance={{
              elements: {
                card: "shadow-md border border-slate-200/50 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-2xl w-full",
                navbar: "border-r border-slate-100 dark:border-zinc-800",
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
