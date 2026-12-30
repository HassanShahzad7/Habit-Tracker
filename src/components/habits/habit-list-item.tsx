"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MoreVertical, Pencil, Archive, Trash2 } from "lucide-react";
import { Menu } from "@base-ui/react/menu";
import { cn } from "@/lib/utils";
import { CATEGORY_META } from "@/lib/constants";
import { archiveHabit, deleteHabit } from "@/actions/habits";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { HabitWithSchedule } from "@/types";

interface HabitListItemProps {
  habit: HabitWithSchedule;
}

function formatScheduleDescription(schedule: HabitWithSchedule["schedule"]): string {
  if (schedule.frequency_type === "daily") {
    return "Every day";
  }
  if (schedule.frequency_type === "times_per_week") {
    const n = schedule.times_per_week ?? 1;
    return `${n}\u00d7 per week`;
  }
  if (schedule.frequency_type === "specific_days") {
    const dayAbbreviations = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const days = schedule.specific_days
      .slice()
      .sort((a, b) => a - b)
      .map((d) => dayAbbreviations[d]);
    if (days.length === 7) return "Every day";
    if (days.length === 0) return "No days selected";
    return days.join(", ");
  }
  return "";
}

export function HabitListItem({ habit }: HabitListItemProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  const categoryMeta = CATEGORY_META[habit.category] ?? CATEGORY_META.custom;

  async function handleArchive() {
    setIsArchiving(true);
    await archiveHabit(habit.id);
    setIsArchiving(false);
    router.refresh();
  }

  async function handleDelete() {
    await deleteHabit(habit.id);
    router.refresh();
  }

  const scheduleDesc = formatScheduleDescription(habit.schedule);

  return (
    <>
      <div className="flex items-center gap-3 p-4 bg-card border border-border rounded-2xl">
        {/* Icon box */}
        <div
          className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
            categoryMeta.bgClass,
          )}
          aria-hidden="true"
        >
          <span className={cn("text-lg", categoryMeta.textClass)}>{habit.icon}</span>
        </div>

        {/* Middle content */}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground truncate">{habit.name}</p>
          <p className="text-sm text-muted-foreground truncate">{scheduleDesc}</p>
        </div>

        {/* Kebab menu */}
        <Menu.Root>
          <Menu.Trigger
            aria-label="Habit options"
            className={cn(
              "p-2 rounded-lg text-muted-foreground",
              "hover:bg-muted hover:text-foreground transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            )}
          >
            <MoreVertical size={18} />
          </Menu.Trigger>

          <Menu.Portal>
            <Menu.Positioner
              side="bottom"
              align="end"
              sideOffset={4}
              className="z-50"
            >
              <Menu.Popup
                className={cn(
                  "min-w-[160px] rounded-xl bg-card border border-border shadow-lg",
                  "p-1 outline-none",
                  "data-[starting-style]:opacity-0 data-[starting-style]:scale-95",
                  "data-[ending-style]:opacity-0 data-[ending-style]:scale-95",
                  "transition-all duration-150 origin-top-right",
                )}
              >
                <Menu.Item
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 text-sm rounded-lg",
                    "text-foreground cursor-pointer",
                    "hover:bg-muted focus:bg-muted outline-none",
                    "data-[highlighted]:bg-muted",
                  )}
                  render={<Link href={`/habits/${habit.id}/edit`} />}
                >
                  <Pencil size={15} />
                  Edit
                </Menu.Item>

                <Menu.Item
                  disabled={isArchiving}
                  onClick={handleArchive}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 text-sm rounded-lg",
                    "text-foreground cursor-pointer",
                    "hover:bg-muted focus:bg-muted outline-none",
                    "data-[highlighted]:bg-muted",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                  )}
                >
                  <Archive size={15} />
                  Archive
                </Menu.Item>

                <Menu.Separator className="my-1 h-px bg-border" />

                <Menu.Item
                  onClick={() => setConfirmOpen(true)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 text-sm rounded-lg",
                    "text-destructive cursor-pointer",
                    "hover:bg-destructive/10 focus:bg-destructive/10 outline-none",
                    "data-[highlighted]:bg-destructive/10",
                  )}
                >
                  <Trash2 size={15} />
                  Delete
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete habit"
        description={`Are you sure you want to delete "${habit.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </>
  );
}
