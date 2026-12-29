import { ArrowUpRight, Files } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 py-16">
      <article className="w-full max-w-xl -rotate-2 rounded-lg border border-border bg-card shadow-sm">
        <div className="rotate-2 rounded-lg border border-border bg-card p-8 shadow-sm sm:p-14">
          <header className="flex items-center gap-2 font-semibold tracking-tight">
            <Files className="text-primary" aria-hidden />
            Draftspace
          </header>
          <h1 className="mt-16 font-serif text-4xl tracking-tight sm:text-5xl">
            A place to write together.
          </h1>
          <p className="mt-5 max-w-sm text-muted-foreground">
            This is an early preview. Document editing and sharing are still in development.
          </p>
          <Button asChild className="mt-8">
            <a href="https://github.com/DanaHmeed/Draftspace">
              View project on GitHub <ArrowUpRight size={16} aria-hidden />
            </a>
          </Button>
        </div>
      </article>
    </main>
  );
}
