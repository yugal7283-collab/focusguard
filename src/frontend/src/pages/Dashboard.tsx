import { TimerRing } from "@/components/TimerRing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useBlockedEntries,
  useCompleteStudySession,
  useIncompleteTasks,
  useTasksCount,
} from "@/hooks/useQueries";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  ShieldBan,
  SkipForward,
  Youtube,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type TimerMode = "work" | "short" | "long";

const BREAK_DURATIONS: Record<"short" | "long", number> = {
  short: 5 * 60,
  long: 15 * 60,
};

const MODE_LABELS: Record<TimerMode, string> = {
  work: "Focus Session",
  short: "Short Break",
  long: "Long Break",
};

const WORK_PRESETS = [
  { label: "25m", seconds: 25 * 60, ocid: "timer.duration.25m" },
  { label: "1h", seconds: 60 * 60, ocid: "timer.duration.1h" },
  { label: "2h", seconds: 2 * 60 * 60, ocid: "timer.duration.2h" },
  { label: "3h", seconds: 3 * 60 * 60, ocid: "timer.duration.3h" },
  { label: "4h", seconds: 4 * 60 * 60, ocid: "timer.duration.4h" },
];

const YT_STUDY_TIPS = [
  "Search for specific topics only",
  "Avoid YouTube Shorts",
  "Use study playlists, not autoplay",
  "Keep annotations/comments hidden",
];

interface DashboardProps {
  onFocusChange: (active: boolean) => void;
}

export function Dashboard({ onFocusChange }: DashboardProps) {
  const [mode, setMode] = useState<TimerMode>("work");
  const [workDuration, setWorkDuration] = useState(25 * 60);
  const [selectedPreset, setSelectedPreset] = useState<number | "custom">(
    25 * 60,
  );
  const [customHours, setCustomHours] = useState(0);
  const [customMinutes, setCustomMinutes] = useState(25);
  const [showCustom, setShowCustom] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  const { data: tasksCount } = useTasksCount();
  const { data: blocklist = [] } = useBlockedEntries();
  const { data: incompleteTasks = [] } = useIncompleteTasks();
  const completeSession = useCompleteStudySession();

  const completedTasks = tasksCount ? Number(tasksCount[0]) : 0;
  const totalTasks = tasksCount ? Number(tasksCount[1]) : 0;

  const getDuration = (m: TimerMode) => {
    if (m === "work") return workDuration;
    return BREAK_DURATIONS[m];
  };

  const handleSessionComplete = useCallback(async () => {
    setIsRunning(false);
    onFocusChange(false);
    if (mode === "work") {
      const mins = BigInt(Math.round(workDuration / 60));
      await completeSession.mutateAsync(mins);
      setSessionsCompleted((p) => p + 1);
      toast.success("Focus session complete! Great work 🎉");
      const next = (sessionsCompleted + 1) % 4 === 0 ? "long" : "short";
      setMode(next);
      setTimeLeft(BREAK_DURATIONS[next]);
    } else {
      toast.success("Break over. Back to focus! 💪");
      setMode("work");
      setTimeLeft(workDuration);
    }
  }, [mode, sessionsCompleted, completeSession, onFocusChange, workDuration]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, handleSessionComplete]);

  useEffect(() => {
    onFocusChange(isRunning && mode === "work");
  }, [isRunning, mode, onFocusChange]);

  const handleStart = () => {
    startTimeRef.current = Date.now();
    setIsRunning(true);
  };

  const handlePause = () => setIsRunning(false);

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(getDuration(mode));
  };

  const handleSkip = () => {
    setIsRunning(false);
    if (mode === "work") {
      const next = (sessionsCompleted + 1) % 4 === 0 ? "long" : "short";
      setMode(next);
      setTimeLeft(BREAK_DURATIONS[next]);
    } else {
      setMode("work");
      setTimeLeft(workDuration);
    }
  };

  const handleModeSelect = (m: TimerMode) => {
    if (isRunning) return;
    setMode(m);
    setTimeLeft(getDuration(m));
  };

  const applyPreset = (seconds: number) => {
    setWorkDuration(seconds);
    setSelectedPreset(seconds);
    setShowCustom(false);
    if (mode === "work" && !isRunning) setTimeLeft(seconds);
  };

  const applyCustom = () => {
    const secs = customHours * 3600 + customMinutes * 60;
    if (secs > 0) {
      setWorkDuration(secs);
      setSelectedPreset("custom");
      if (mode === "work" && !isRunning) setTimeLeft(secs);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = timeLeft / getDuration(mode);

  return (
    <div className="space-y-10">
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-8"
      >
        {/* Mode Selector */}
        <div className="flex gap-1 p-1 rounded-xl bg-muted/50 border border-border/50">
          {(["work", "short", "long"] as TimerMode[]).map((m) => (
            <button
              type="button"
              key={m}
              data-ocid={`timer.${m}.tab`}
              onClick={() => handleModeSelect(m)}
              disabled={isRunning}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                mode === m
                  ? "bg-card text-foreground shadow-sm border border-border/50"
                  : "text-muted-foreground hover:text-foreground disabled:opacity-40"
              }`}
            >
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>

        {/* Duration Presets (work mode only) */}
        {mode === "work" && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="flex flex-wrap justify-center gap-1.5">
              {WORK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  data-ocid={preset.ocid}
                  disabled={isRunning}
                  onClick={() => applyPreset(preset.seconds)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold transition-all border ${
                    selectedPreset === preset.seconds
                      ? "bg-primary/20 text-primary border-primary/50"
                      : "bg-muted/30 text-muted-foreground border-border/40 hover:text-foreground hover:border-border disabled:opacity-40"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                data-ocid="timer.duration.custom"
                disabled={isRunning}
                onClick={() => {
                  setShowCustom((v) => !v);
                  setSelectedPreset("custom");
                }}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold transition-all border ${
                  selectedPreset === "custom"
                    ? "bg-primary/20 text-primary border-primary/50"
                    : "bg-muted/30 text-muted-foreground border-border/40 hover:text-foreground hover:border-border disabled:opacity-40"
                }`}
              >
                Custom
              </button>
            </div>
            {showCustom && selectedPreset === "custom" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="flex items-center gap-2"
              >
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    min={0}
                    max={12}
                    value={customHours}
                    data-ocid="timer.custom_hours.input"
                    onChange={(e) =>
                      setCustomHours(
                        Math.min(12, Math.max(0, Number(e.target.value))),
                      )
                    }
                    className="w-16 h-8 text-center text-xs font-mono"
                  />
                  <span className="text-xs text-muted-foreground">h</span>
                </div>
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    min={0}
                    max={59}
                    value={customMinutes}
                    data-ocid="timer.custom_minutes.input"
                    onChange={(e) =>
                      setCustomMinutes(
                        Math.min(59, Math.max(0, Number(e.target.value))),
                      )
                    }
                    className="w-16 h-8 text-center text-xs font-mono"
                  />
                  <span className="text-xs text-muted-foreground">m</span>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 text-xs"
                  onClick={applyCustom}
                >
                  Set
                </Button>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Timer Ring */}
        <TimerRing progress={progress} isActive={isRunning} mode={mode}>
          <div className="text-center">
            <div className="font-mono text-6xl font-bold tracking-tighter text-foreground">
              {String(minutes).padStart(2, "0")}:
              {String(seconds).padStart(2, "0")}
            </div>
            <div className="text-xs text-muted-foreground mt-1 tracking-widest uppercase">
              {MODE_LABELS[mode]}
            </div>
          </div>
        </TimerRing>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            data-ocid="timer.reset.button"
            onClick={handleReset}
            className="w-10 h-10 rounded-full border-border/60 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>

          {isRunning ? (
            <Button
              data-ocid="timer.pause.button"
              onClick={handlePause}
              className="w-16 h-16 rounded-full text-primary-foreground bg-primary hover:bg-primary/90 shadow-teal-glow text-lg"
            >
              <Pause className="w-6 h-6" />
            </Button>
          ) : (
            <Button
              data-ocid="timer.start.button"
              onClick={handleStart}
              className="w-16 h-16 rounded-full text-primary-foreground bg-primary hover:bg-primary/90 shadow-teal-glow text-lg"
            >
              <Play className="w-6 h-6 ml-0.5" />
            </Button>
          )}

          <Button
            variant="outline"
            size="icon"
            data-ocid="timer.skip.button"
            onClick={handleSkip}
            className="w-10 h-10 rounded-full border-border/60 text-muted-foreground hover:text-foreground"
          >
            <SkipForward className="w-4 h-4" />
          </Button>
        </div>

        {/* Session dots */}
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i < sessionsCompleted % 4 ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
      </motion.section>

      {/* Info Cards */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {/* Tasks Overview */}
        <div className="bg-card rounded-xl p-5 border border-border/50 card-glow transition-all">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Study Tasks</span>
            <Badge variant="secondary" className="ml-auto text-xs">
              {completedTasks}/{totalTasks}
            </Badge>
          </div>
          {incompleteTasks.length === 0 ? (
            <p
              className="text-xs text-muted-foreground"
              data-ocid="tasks.empty_state"
            >
              No tasks yet — add some from the Tasks page
            </p>
          ) : (
            <ul className="space-y-2">
              {incompleteTasks.slice(0, 4).map((task, i) => (
                <li
                  key={String(task.id)}
                  data-ocid={`tasks.item.${i + 1}`}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0" />
                  <span className="truncate">{task.title}</span>
                </li>
              ))}
              {incompleteTasks.length > 4 && (
                <li className="text-xs text-muted-foreground pl-3.5">
                  +{incompleteTasks.length - 4} more
                </li>
              )}
            </ul>
          )}
        </div>

        {/* Blocklist Reminder */}
        <div className="bg-card rounded-xl p-5 border border-border/50 card-glow transition-all">
          <div className="flex items-center gap-2 mb-4">
            <ShieldBan className="w-4 h-4 text-destructive" />
            <span className="text-sm font-medium">Blocked During Focus</span>
            <Badge variant="secondary" className="ml-auto text-xs">
              {blocklist.length}
            </Badge>
          </div>
          {blocklist.length === 0 ? (
            <p
              className="text-xs text-muted-foreground"
              data-ocid="blocklist.empty_state"
            >
              No sites blocked — add them from Blocklist
            </p>
          ) : (
            <ul className="space-y-2">
              {blocklist.slice(0, 4).map((entry, i) => (
                <li
                  key={String(entry.id)}
                  data-ocid={`blocklist.item.${i + 1}`}
                  className="flex items-center gap-2 text-sm"
                >
                  <div
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isRunning && mode === "work"
                        ? "bg-destructive animate-pulse"
                        : "bg-muted-foreground"
                    }`}
                  />
                  <span className="truncate text-muted-foreground">
                    {entry.name}
                  </span>
                  {entry.url && (
                    <span className="ml-auto text-xs text-muted-foreground/50 truncate max-w-[80px]">
                      {entry.url}
                    </span>
                  )}
                </li>
              ))}
              {blocklist.length > 4 && (
                <li className="text-xs text-muted-foreground pl-3.5">
                  +{blocklist.length - 4} more blocked
                </li>
              )}
            </ul>
          )}
        </div>

        {/* YouTube Study Mode */}
        <div
          data-ocid="youtube.panel.card"
          className="bg-card rounded-xl p-5 border border-border/50 card-glow transition-all sm:col-span-2 lg:col-span-1"
        >
          <div className="flex items-center gap-2 mb-4">
            <Youtube className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium">YouTube Study Mode</span>
          </div>

          {isRunning && mode === "work" ? (
            <div className="space-y-3">
              <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                <span className="text-amber-400 text-xs mt-0.5">⚠️</span>
                <p className="text-xs text-amber-300 leading-relaxed">
                  YouTube Shorts &amp; autoplay detected risk — stay focused!
                </p>
              </div>
              <a
                data-ocid="youtube.open_study.button"
                href="https://www.youtube.com/results?search_query=study+with+me+focus"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2 px-4 rounded-lg bg-primary/15 border border-primary/30 text-primary text-xs font-medium hover:bg-primary/25 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Study YouTube
              </a>
            </div>
          ) : (
            <ul className="space-y-2">
              {YT_STUDY_TIPS.map((tip) => (
                <li
                  key={tip}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary/60 shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </div>
  );
}
