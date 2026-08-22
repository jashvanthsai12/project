import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-violet-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-black p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/20 bg-white/40 dark:bg-zinc-900/40 p-8 shadow-2xl backdrop-blur-xl flex flex-col items-center justify-center">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400">
            AI Resume Builder
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
            Create professional resumes in minutes
          </p>
        </div>
        <SignIn
          appearance={{
            elements: {
              formButtonPrimary:
                "bg-indigo-600 hover:bg-indigo-700 text-white text-sm normal-case",
              card: "shadow-none border-none bg-transparent p-0 w-full",
              headerTitle: "hidden",
              headerSubtitle: "hidden",
            },
          }}
        />
      </div>
    </div>
  );
}
