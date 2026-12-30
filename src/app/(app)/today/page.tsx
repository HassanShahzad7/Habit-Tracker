
import { CalendarIcon } from "lucide-react";

export const metadata = { title: "Today" };

export default function TodayPage() {
  return (
    <div className="px-4 py-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2 text-muted-foreground">
        <CalendarIcon size={16} />
        <span className="text-sm">Dashboard coming soon…</span>
      </div>
    </div>
  );
}
