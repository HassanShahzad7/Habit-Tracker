import {
  Sparkles,
  Calendar,
  BarChart2,
  Target,
  Wifi,
  Shield,
} from "lucide-react";

const FEATURES = [
  {
    Icon: Sparkles,
    title: "AI Habit Coach",
    description:
      "Get personalized habit recommendations powered by AI based on your goals.",
  },
  {
    Icon: Calendar,
    title: "Smart Scheduling",
    description:
      "Track daily, weekly, or custom schedules. Never miss what matters.",
  },
  {
    Icon: BarChart2,
    title: "Progress Insights",
    description:
      "Visualize your streaks, completion rates, and long-term progress.",
  },
  {
    Icon: Target,
    title: "Goal Linking",
    description:
      "Connect habits to meaningful goals. See how your daily actions drive big results.",
  },
  {
    Icon: Wifi,
    title: "Works Offline",
    description:
      "PWA support means your habits are always accessible, even without internet.",
  },
  {
    Icon: Shield,
    title: "Private by Design",
    description:
      "Your data stays yours. Row-level security ensures only you see your habits.",
  },
];

export function Features() {
  return (
    <section id="features" className="max-w-5xl mx-auto px-4 py-20">
      <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
        Everything you need to build lasting habits.
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map(({ Icon, title, description }) => (
          <div
            key={title}
            className="bg-card border border-border rounded-2xl p-6"
          >
            {/* Icon box */}
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
              <Icon size={20} className="text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
