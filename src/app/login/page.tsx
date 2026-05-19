import { Music } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { ThemeSelector } from "@/components/ThemeSelector";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-primary/20 via-base-200 to-secondary/20">
      <div className="login-blob pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
      <div className="login-blob pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-secondary/30 blur-3xl [animation-delay:2s]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="flex justify-end p-3 sm:p-4">
          <ThemeSelector compact />
        </header>

        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 pb-12">
          <div className="page-enter max-w-xl text-center">
            <div className="mb-4 inline-flex rounded-full bg-primary/15 p-4">
              <Music className="h-10 w-10 text-primary" aria-hidden />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Concert Cost Tracker
            </h1>
            <p className="mt-4 text-base text-base-content/80 sm:text-lg">
              Remember every show, every dollar, and how much fun you had —
              then see which concerts were worth it.
            </p>
          </div>

          <LoginForm />
        </main>
      </div>
    </div>
  );
}
