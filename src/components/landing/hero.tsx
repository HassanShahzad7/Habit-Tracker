import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden min-h-[80vh] flex flex-col items-center justify-center px-4 py-20">
      {/* Subtle radial gradient from primary in top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklch, var(--primary) 8%, transparent) 0%, transparent 70%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-3xl mx-auto text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-foreground leading-tight tracking-tight mb-4">
          Build habits that stick.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto mb-8">
          AI-powered habit tracking for calm, sustainable progress.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary-hover transition-colors"
          >
            Get started free <ArrowRight size={16} />
          </Link>
          <Link
            href="#features"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-border text-foreground font-medium hover:bg-secondary transition-colors"
          >
            See how it works
          </Link>
        </div>

        {/* Phone mockup placeholder */}
        <div className="mx-auto w-[220px] rounded-3xl border-4 border-border bg-card shadow-2xl overflow-hidden">
          {/* Status bar placeholder */}
          <div className="h-6 bg-muted/50 flex items-center justify-center">
            <div className="w-16 h-1.5 rounded-full bg-border" />
          </div>
          {/* Habit card placeholders */}
          <div className="p-3 space-y-2.5">
            {[
              { width: "w-3/4", color: "bg-primary/20" },
              { width: "w-2/3", color: "bg-success/20" },
              { width: "w-4/5", color: "bg-warning/20" },
            ].map(({ width, color }, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
              >
                <div
                  className={`w-8 h-8 rounded-lg shrink-0 ${color}`}
                />
                <div className="flex-1 space-y-1.5">
                  <div className={`h-2.5 rounded-full bg-muted ${width}`} />
                  <div className="h-2 rounded-full bg-muted w-1/2" />
                </div>
                <div className="w-6 h-6 rounded-full border-2 border-border shrink-0" />
              </div>
            ))}
          </div>
          {/* Bottom nav placeholder */}
          <div className="h-10 bg-muted/30 border-t border-border flex items-center justify-around px-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-5 h-5 rounded ${i === 0 ? "bg-primary/40" : "bg-muted"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
