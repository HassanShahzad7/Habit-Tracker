import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { HabitForm } from "@/components/habits/habit-form";

export const metadata = { title: "New Habit" };

export default function NewHabitPage() {
  return (
    <div className="px-4 py-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/habits"
          className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Back to habits"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-foreground">New Habit</h1>
      </div>

      <HabitForm mode="create" />
    </div>
  );
}
