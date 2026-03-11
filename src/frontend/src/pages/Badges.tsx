import { Progress } from "@/components/ui/progress";
import { useSessionStats } from "@/hooks/useQueries";
import { Lock, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const BADGES = [
  {
    id: "first_steps",
    name: "First Steps",
    desc: "3 hours of focus",
    hours: 3,
    emoji: "🌱",
    color: "text-green-400",
    glow: "shadow-green-500/30",
  },
  {
    id: "getting_started",
    name: "Getting Started",
    desc: "10 hours of focus",
    hours: 10,
    emoji: "📚",
    color: "text-blue-400",
    glow: "shadow-blue-500/30",
  },
  {
    id: "focused",
    name: "Focused",
    desc: "25 hours of focus",
    hours: 25,
    emoji: "🎯",
    color: "text-purple-400",
    glow: "shadow-purple-500/30",
  },
  {
    id: "dedicated",
    name: "Dedicated",
    desc: "50 hours of focus",
    hours: 50,
    emoji: "💪",
    color: "text-orange-400",
    glow: "shadow-orange-500/30",
  },
  {
    id: "century",
    name: "Century",
    desc: "100 hours of focus",
    hours: 100,
    emoji: "🏆",
    color: "text-yellow-400",
    glow: "shadow-yellow-500/30",
  },
  {
    id: "scholar",
    name: "Scholar",
    desc: "250 hours of focus",
    hours: 250,
    emoji: "🎓",
    color: "text-cyan-400",
    glow: "shadow-cyan-500/30",
  },
  {
    id: "expert",
    name: "Expert",
    desc: "500 hours of focus",
    hours: 500,
    emoji: "⚡",
    color: "text-pink-400",
    glow: "shadow-pink-500/30",
  },
  {
    id: "master",
    name: "Master",
    desc: "1,000 hours of focus",
    hours: 1000,
    emoji: "🔥",
    color: "text-red-400",
    glow: "shadow-red-500/30",
  },
  {
    id: "legend",
    name: "Legend",
    desc: "5,000 hours of focus",
    hours: 5000,
    emoji: "💎",
    color: "text-indigo-400",
    glow: "shadow-indigo-500/30",
  },
  {
    id: "grandmaster",
    name: "Grandmaster",
    desc: "10,000 hours of focus",
    hours: 10000,
    emoji: "👑",
    color: "text-amber-400",
    glow: "shadow-amber-500/30",
  },
  {
    id: "ultimate",
    name: "Ultimate",
    desc: "100,000 hours of focus",
    hours: 100000,
    emoji: "🌟",
    color: "text-white",
    glow: "shadow-white/20",
  },
];

export function Badges() {
  const { data: stats } = useSessionStats();
  const totalMinutes = stats ? Number(stats[0]) : 0;
  const totalHours = totalMinutes / 60;

  const earnedCount = BADGES.filter((b) => totalHours >= b.hours).length;

  const nextBadge = BADGES.find((b) => totalHours < b.hours);
  const prevBadge = nextBadge
    ? BADGES[BADGES.indexOf(nextBadge) - 1]
    : BADGES[BADGES.length - 1];

  const progressToNext = nextBadge
    ? Math.min(
        100,
        ((totalHours - (prevBadge?.hours ?? 0)) /
          (nextBadge.hours - (prevBadge?.hours ?? 0))) *
          100,
      )
    : 100;

  return (
    <div className="space-y-8" data-ocid="badges.page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Trophy className="w-6 h-6 text-primary" />
          Achievements
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track your focus milestones and earn badges
        </p>
      </motion.div>

      {/* Stats Summary */}
      <motion.div
        data-ocid="badges.progress.panel"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border/50 rounded-xl p-6 card-glow"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <div className="text-3xl font-mono font-bold text-primary">
              {totalHours.toFixed(1)}h
            </div>
            <div className="text-sm text-muted-foreground mt-0.5">
              Total focus time
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">
              {earnedCount}
              <span className="text-muted-foreground text-lg">
                /{BADGES.length}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">Badges earned</div>
          </div>
        </div>

        {nextBadge && (
          <div className="mt-5">
            <div className="flex justify-between text-xs text-muted-foreground mb-2">
              <span>
                Next: {nextBadge.emoji} {nextBadge.name}
              </span>
              <span>
                {totalHours.toFixed(1)}h / {nextBadge.hours}h
              </span>
            </div>
            <Progress value={progressToNext} className="h-2" />
          </div>
        )}

        {!nextBadge && (
          <div className="mt-4 text-center text-sm text-primary font-semibold">
            🌟 You've earned all badges! Legendary! 🌟
          </div>
        )}
      </motion.div>

      {/* Badge Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        <AnimatePresence>
          {BADGES.map((badge, i) => {
            const earned = totalHours >= badge.hours;
            return (
              <motion.div
                key={badge.id}
                data-ocid={`badges.item.${i + 1}`}
                initial={{ opacity: 0, scale: 0.9, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  delay: 0.15 + i * 0.05,
                  type: "spring",
                  stiffness: 200,
                }}
                whileHover={earned ? { scale: 1.05 } : { scale: 1.02 }}
                className={`relative flex flex-col items-center justify-center gap-2 p-5 rounded-xl border aspect-square transition-all ${
                  earned
                    ? `bg-card border-border/60 shadow-lg ${badge.glow}`
                    : "bg-card/40 border-border/30"
                }`}
              >
                {/* Emoji */}
                <div
                  className={`text-4xl transition-all ${
                    earned ? "" : "grayscale opacity-30"
                  }`}
                >
                  {badge.emoji}
                </div>

                {/* Name */}
                <div
                  className={`text-xs font-semibold text-center leading-tight ${
                    earned ? badge.color : "text-muted-foreground/40"
                  }`}
                >
                  {badge.name}
                </div>

                {/* Desc */}
                <div
                  className={`text-[10px] text-center leading-tight ${
                    earned
                      ? "text-muted-foreground"
                      : "text-muted-foreground/30"
                  }`}
                >
                  {badge.desc}
                </div>

                {/* Lock overlay */}
                {!earned && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl">
                    <Lock className="w-5 h-5 text-muted-foreground/20" />
                  </div>
                )}

                {/* Earned checkmark */}
                {earned && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2 + i * 0.05 }}
                    className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center"
                  >
                    <span className="text-[8px] text-primary">✓</span>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
