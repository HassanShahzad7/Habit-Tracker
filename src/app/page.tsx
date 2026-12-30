import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles, TrendingUp } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
              <CheckCircle2 size={16} className="text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">Habit Tracker</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="text-sm font-medium px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl md:text-5xl font-semibold text-foreground leading-tight mb-4">
          Build better habits.
          <br />
          <span className="text-primary">Become a better you.</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
          A calm, focused habit tracker that helps you build positive routines
          and visualize your progress — without the noise.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary-hover transition-colors"
          >
            Start for free <ArrowRight size={16} />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border text-foreground font-medium hover:bg-secondary transition-colors"
          >
            Sign in
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              Icon: CheckCircle2,
              title: "Track in 30 seconds",
              body: "Open the app, check off your habits, close it. That's it. No friction, no fuss.",
            },
            {
              Icon: Sparkles,
              title: "AI-powered suggestions",
              body: "Describe your goals and get personalized, realistic habit recommendations powered by AI.",
            },
            {
              Icon: TrendingUp,
              title: "Visualize your progress",
              body: "Streaks, completion rates, heatmaps, and weekly insights to keep you motivated.",
            },
          ].map(({ Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-light flex items-center justify-center mb-4">
                <Icon size={20} className="text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Install instructions */}
      <section className="max-w-5xl mx-auto px-4 py-16 border-t border-border">
        <h2 className="text-2xl font-semibold text-foreground mb-2 text-center">
          Install on your phone
        </h2>
        <p className="text-muted-foreground text-center mb-8">
          Habit Tracker is a Progressive Web App — install it like a native app, no app store needed.
        </p>
        <div className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-medium text-foreground mb-2">iOS Safari</h3>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Open this site in Safari</li>
              <li>Tap the Share button (↑)</li>
              <li>Select &ldquo;Add to Home Screen&rdquo;</li>
              <li>Tap &ldquo;Add&rdquo;</li>
            </ol>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-medium text-foreground mb-2">Android Chrome</h3>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Open this site in Chrome</li>
              <li>Tap the menu (⋮)</li>
              <li>Select &ldquo;Add to Home screen&rdquo;</li>
              <li>Tap &ldquo;Add&rdquo;</li>
            </ol>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Habit Tracker. All rights reserved.
          </p>
          <Link
            href="/privacy"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Privacy Policy
          </Link>
        </div>
      </footer>
    </div>
  );
}
