import { redirect } from "next/navigation";
import { getAuthUser, createSupabaseServerClient } from "@/lib/supabase/server";
import { GoalsClient } from "@/components/goals/goals-client";
import type { Goal } from "@/types";

export const metadata = { title: "Goals" };

export default async function GoalsPage() {
  const user = await getAuthUser();
  if (!user) redirect("/login");

  const supabase = await createSupabaseServerClient();

  const { data: goals } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", user.id)
    .neq("status", "archived")
    .order("sort_order", { ascending: true });

  const allGoals: Goal[] = goals ?? [];
  const activeGoals = allGoals.filter((g) => g.status === "active");
  const completedGoals = allGoals.filter((g) => g.status === "completed");

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto">
      <GoalsClient activeGoals={activeGoals} completedGoals={completedGoals} />
    </div>
  );
}
