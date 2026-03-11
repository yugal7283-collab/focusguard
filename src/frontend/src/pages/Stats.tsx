import { Skeleton } from "@/components/ui/skeleton";
import { useRecentSessions, useSessionStats } from "@/hooks/useQueries";
import { BarChart3, Calendar, Clock, Target, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

const SESSION_SKELETON_KEYS = ["a", "b", "c", "d"];

function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds / 1_000_000n);
  const d = new Date(ms);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(minutes: bigint): string {
  const m = Number(minutes);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}

export function Stats() {
  const { data: stats, isLoading: statsLoading } = useSessionStats();
  const { data: sessions = [], isLoading: sessionsLoading } =
    useRecentSessions();

  const totalMinutes = stats ? Number(stats[0]) : 0;
  const totalSessions = stats ? Number(stats[1]) : 0;
  const avgMinutes =
    totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;

  const statCards = [
    {
      label: "Total Focus Time",
      value:
        totalMinutes >= 60
          ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
          : `${totalMinutes}m`,
      icon: Clock,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Sessions Completed",
      value: String(totalSessions),
      icon: Target,
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      label: "Avg Session Length",
      value: `${avgMinutes}m`,
      icon: TrendingUp,
      color: "text-chart-3",
      bg: "bg-chart-3/10",
    },
  ];

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          Study Stats
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your focus history and progress
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="bg-card border border-border/50 rounded-xl p-6 card-glow transition-all"
          >
            {statsLoading ? (
              <Skeleton className="h-10 w-20" data-ocid="stats.loading_state" />
            ) : (
              <>
                <div
                  className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center mb-4`}
                >
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <div
                  className={`text-3xl font-mono font-bold ${card.color} mb-1`}
                >
                  {card.value}
                </div>
                <div className="text-xs text-muted-foreground">
                  {card.label}
                </div>
              </>
            )}
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="space-y-3"
      >
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          Recent Sessions
        </h2>

        {sessionsLoading ? (
          SESSION_SKELETON_KEYS.map((k) => (
            <Skeleton
              key={k}
              className="h-14 rounded-xl"
              data-ocid="sessions.loading_state"
            />
          ))
        ) : sessions.length === 0 ? (
          <div
            data-ocid="sessions.empty_state"
            className="text-center py-16 text-muted-foreground"
          >
            <BarChart3 className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No sessions yet</p>
            <p className="text-xs mt-1 opacity-60">
              Complete a focus session to see your stats
            </p>
          </div>
        ) : (
          sessions.map((session, i) => (
            <motion.div
              key={String(session.id)}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              data-ocid={`sessions.item.${i + 1}`}
              className="flex items-center gap-4 bg-card border border-border/40 rounded-xl px-5 py-3.5"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <Target className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">
                  {formatDuration(session.durationMinutes)} focus session
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(session.completedAt)}
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm font-mono font-semibold text-primary">
                  {formatDuration(session.durationMinutes)}
                </div>
                {Number(session.tasksCompleted) > 0 && (
                  <div className="text-xs text-muted-foreground">
                    {String(session.tasksCompleted)} tasks
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
}
