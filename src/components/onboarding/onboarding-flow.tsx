"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { completeOnboarding } from "@/actions/auth";

// ─── Category data ────────────────────────────────────────────────────────────

type Category = {
  id: string;
  label: string;
  emoji: string;
};

const CATEGORIES: Category[] = [
  { id: "health", label: "Health", emoji: "🏃" },
  { id: "fitness", label: "Fitness", emoji: "💪" },
  { id: "education", label: "Education", emoji: "📚" },
  { id: "career", label: "Career", emoji: "💼" },
  { id: "creativity", label: "Creativity", emoji: "🎨" },
  { id: "relationships", label: "Relationships", emoji: "🤝" },
  { id: "finance", label: "Finance", emoji: "💰" },
  { id: "mindfulness", label: "Mindfulness", emoji: "🧘" },
  { id: "productivity", label: "Productivity", emoji: "⚡" },
];

// ─── Shared styles ────────────────────────────────────────────────────────────

const primaryBtnClass =
  "bg-primary text-primary-foreground hover:opacity-90 rounded-xl h-11 w-full font-medium " +
  "inline-flex items-center justify-center transition-opacity disabled:opacity-70 disabled:cursor-not-allowed";

const secondaryBtnClass =
  "border border-border bg-background hover:bg-muted rounded-xl h-11 w-full font-medium " +
  "inline-flex items-center justify-center transition-colors";

// ─── Step 1: Choose categories ────────────────────────────────────────────────

function StepCategories({
  selected,
  onToggle,
  onNext,
  onSkip,
}: {
  selected: string[];
  onToggle: (id: string) => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          What areas do you want to improve?
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Select all that apply — you can change these later.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const isSelected = selected.includes(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onToggle(cat.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium border transition-colors",
                isSelected
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-border hover:bg-muted",
              )}
              aria-pressed={isSelected}
            >
              <span aria-hidden="true">{cat.emoji}</span>
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onNext}
          className={primaryBtnClass}
        >
          Continue
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors text-center"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}

// ─── Step 2: Set first goal ───────────────────────────────────────────────────

function StepGoal({
  goal,
  onChange,
  onNext,
  onSkip,
}: {
  goal: string;
  onChange: (value: string) => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Set your first goal
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          A clear goal gives your habits direction.
        </p>
      </div>

      <div>
        <label
          htmlFor="goal"
          className="block text-sm font-medium text-foreground mb-1"
        >
          What do you want to achieve? <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <input
          id="goal"
          type="text"
          value={goal}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Read 20 books this year"
          maxLength={200}
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onNext}
          className={primaryBtnClass}
        >
          Continue
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors text-center"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}

// ─── Step 3: All set ─────────────────────────────────────────────────────────

function StepAllSet({
  onAiSuggestions,
  onManual,
  onSkip,
  isPending,
}: {
  onAiSuggestions: () => void;
  onManual: () => void;
  onSkip: () => void;
  isPending: boolean;
}) {
  return (
    <div className="space-y-6 text-center">
      <div>
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
          <span className="text-3xl" aria-hidden="true">🎉</span>
        </div>
        <h2 className="text-xl font-semibold text-foreground">
          You&apos;re all set!
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          How would you like to get started?
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onAiSuggestions}
          disabled={isPending}
          className={primaryBtnClass}
        >
          {isPending ? (
            <Loader2 className="animate-spin size-4" aria-hidden="true" />
          ) : (
            "Start with AI suggestions"
          )}
        </button>
        <button
          type="button"
          onClick={onManual}
          disabled={isPending}
          className={secondaryBtnClass}
        >
          Create habit manually
        </button>
        <button
          type="button"
          onClick={onSkip}
          disabled={isPending}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}

// ─── Progress indicator ───────────────────────────────────────────────────────

function StepIndicator({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8" aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 rounded-full transition-all duration-300",
            i + 1 === step
              ? "w-6 bg-primary"
              : i + 1 < step
                ? "w-3 bg-primary/50"
                : "w-3 bg-border",
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function OnboardingFlow() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [step, setStep] = useState(1);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [goal, setGoal] = useState("");

  function toggleCategory(id: string) {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }

  function goToStep(n: number) {
    setStep(n);
  }

  async function finishOnboarding(destination: string) {
    startTransition(async () => {
      await completeOnboarding();
      router.push(destination);
    });
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <StepIndicator step={step} total={3} />

      {step === 1 && (
        <StepCategories
          selected={selectedCategories}
          onToggle={toggleCategory}
          onNext={() => goToStep(2)}
          onSkip={() => goToStep(2)}
        />
      )}

      {step === 2 && (
        <StepGoal
          goal={goal}
          onChange={setGoal}
          onNext={() => goToStep(3)}
          onSkip={() => goToStep(3)}
        />
      )}

      {step === 3 && (
        <StepAllSet
          onAiSuggestions={() => finishOnboarding("/habits?generate=true")}
          onManual={() => finishOnboarding("/habits/new")}
          onSkip={() => finishOnboarding("/today")}
          isPending={isPending}
        />
      )}
    </div>
  );
}
