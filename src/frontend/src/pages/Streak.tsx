import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Flame } from "lucide-react";
import { type Variants, motion } from "motion/react";
import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const STORAGE_KEY = "focusguard_usage_log";

type DayLog = { study: number; distraction: number; other: number };
type UsageLog = Record<string, DayLog>;

function loadLog(): UsageLog {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

function getToday(): string {
  return formatDate(new Date());
}

const STUDY_COLOR = "oklch(0.74 0.14 188)";
const DISTRACT_COLOR = "oklch(0.55 0.19 25)";
const OTHER_COLOR = "oklch(0.35 0.01 240)";

// SVG Donut Chart
function DonutChart({ study, distraction, other }: DayLog) {
  const total = study + distraction + other;
  const size = 140;
  const cx = size / 2;
  const cy = size / 2;
  const r = 50;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * r;

  const segments = [
    { value: study, color: STUDY_COLOR, label: "study" },
    { value: distraction, color: DISTRACT_COLOR, label: "distract" },
    { value: other, color: OTHER_COLOR, label: "other" },
  ];

  let offset = 0;
  const arcs = segments.map((seg) => {
    const pct = total > 0 ? seg.value / total : 0;
    const dash = pct * circumference;
    const gap = circumference - dash;
    const arc = { ...seg, dash, gap, offset: offset * circumference };
    offset += pct;
    return arc;
  });

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        width={size}
        height={size}
        role="img"
        aria-label={`Today's usage: study ${study}h, distraction ${distraction}h, other ${other}h`}
      >
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="oklch(0.22 0.015 240)"
          strokeWidth={strokeWidth}
        />
        {total === 0 ? (
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="oklch(0.25 0.01 240)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} 0`}
          />
        ) : (
          arcs.map((arc) => (
            <circle
              key={arc.label}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={arc.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${arc.dash} ${arc.gap}`}
              strokeDashoffset={-arc.offset}
              transform={`rotate(-90 ${cx} ${cy})`}
              style={{ transition: "stroke-dasharray 0.4s ease" }}
            />
          ))
        )}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          fill="oklch(0.93 0.008 240)"
          fontSize="18"
          fontWeight="700"
          fontFamily="Geist Mono, monospace"
        >
          {total > 0 ? total.toFixed(1) : "0"}
        </text>
        <text
          x={cx}
          y={cy + 12}
          textAnchor="middle"
          fill="oklch(0.52 0.012 240)"
          fontSize="10"
          fontFamily="Outfit, sans-serif"
        >
          hrs total
        </text>
      </svg>
      <div className="flex gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: STUDY_COLOR }}
          />
          <span className="text-muted-foreground">Study {study}h</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: DISTRACT_COLOR }}
          />
          <span className="text-muted-foreground">Distract {distraction}h</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: OTHER_COLOR }}
          />
          <span className="text-muted-foreground">Other {other}h</span>
        </span>
      </div>
    </div>
  );
}

// Weekly Bar Chart
function WeeklyBars({ log }: { log: UsageLog }) {
  const days = useMemo(() => {
    const today = new Date();
    const dow = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((dow + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return {
        date: formatDate(d),
        label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
      };
    });
  }, []);

  const maxH = Math.max(
    ...days.map((d) => {
      const e = log[d.date];
      return e ? e.study + e.distraction + e.other : 0;
    }),
    1,
  );
  const barH = 80;

  return (
    <div className="flex items-end justify-around gap-1 h-28">
      {days.map(({ date, label }) => {
        const entry = log[date];
        const study = entry?.study || 0;
        const distraction = entry?.distraction || 0;
        const other = entry?.other || 0;
        const total = study + distraction + other;
        const isToday = date === getToday();
        const scale = total / maxH;

        return (
          <div key={date} className="flex flex-col items-center gap-1 flex-1">
            <div
              className="w-full flex flex-col-reverse"
              style={{ height: barH }}
            >
              {total === 0 ? (
                <div
                  className="w-full rounded-sm"
                  style={{ height: 3, background: "oklch(0.22 0.015 240)" }}
                />
              ) : (
                <div
                  className="w-full rounded-sm overflow-hidden flex flex-col-reverse"
                  style={{ height: barH * scale }}
                >
                  <div style={{ flex: study, background: STUDY_COLOR }} />
                  <div
                    style={{ flex: distraction, background: DISTRACT_COLOR }}
                  />
                  <div style={{ flex: other, background: OTHER_COLOR }} />
                </div>
              )}
            </div>
            <span
              className="text-xs"
              style={{ color: isToday ? STUDY_COLOR : "oklch(0.52 0.012 240)" }}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Yearly Heatmap
function YearlyHeatmap({ log }: { log: UsageLog }) {
  const months = useMemo(() => {
    const yr = new Date().getFullYear();
    return Array.from({ length: 12 }, (_, m) => {
      const daysInMonth = new Date(yr, m + 1, 0).getDate();
      const firstDow = (new Date(yr, m, 1).getDay() + 6) % 7;
      return {
        label: MONTH_LABELS[m],
        days: Array.from({ length: daysInMonth }, (_, d) => {
          const date = `${yr}-${String(m + 1).padStart(2, "0")}-${String(d + 1).padStart(2, "0")}`;
          const entry = log[date];
          const total = entry
            ? entry.study + entry.distraction + entry.other
            : 0;
          return { date, total };
        }),
        firstDow,
      };
    });
  }, [log]);

  function cellColor(total: number): string {
    if (total === 0) return "oklch(0.18 0.01 240)";
    if (total < 3) return "oklch(0.45 0.1 188)";
    if (total < 6) return "oklch(0.62 0.13 188)";
    return STUDY_COLOR;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {months.map(({ label, days, firstDow }) => (
        <div key={label}>
          <p className="text-xs font-medium text-muted-foreground mb-1.5">
            {label}
          </p>
          <div
            className="grid gap-0.5"
            style={{ gridTemplateColumns: "repeat(7, 1fr)" }}
          >
            {["0", "1", "2", "3", "4", "5", "6"].slice(0, firstDow).map((k) => (
              <div key={`${label}-pad-${k}`} />
            ))}
            {days.map(({ date, total }) => (
              <div
                key={date}
                title={`${date}: ${total}h`}
                className="rounded-sm aspect-square"
                style={{ background: cellColor(total) }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Streak() {
  const [log, setLog] = useState<UsageLog>(loadLog);
  const today = getToday();
  const todayEntry = log[today] || { study: 0, distraction: 0, other: 0 };

  const [study, setStudy] = useState(String(todayEntry.study || ""));
  const [distraction, setDistraction] = useState(
    String(todayEntry.distraction || ""),
  );
  const [other, setOther] = useState(String(todayEntry.other || ""));

  const streak = useMemo(() => {
    let count = 0;
    const d = new Date();
    while (true) {
      const key = formatDate(d);
      const entry = log[key];
      if (!entry || entry.study + entry.distraction + entry.other === 0) break;
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }, [log]);

  function handleSave() {
    const s = Number.parseFloat(study) || 0;
    const dis = Number.parseFloat(distraction) || 0;
    const o = Number.parseFloat(other) || 0;
    const updated = {
      ...log,
      [today]: { study: s, distraction: dis, other: o },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setLog(updated);
    toast.success("Today's log saved!");
  }

  const container: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  const itemVariant: Variants = {
    hidden: { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: "easeOut" as const },
    },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page Title */}
      <motion.div variants={itemVariant} className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
          <Flame className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Usage Streak
          </h1>
          <p className="text-xs text-muted-foreground">
            Track your daily phone usage — study, distraction &amp; more
          </p>
        </div>
      </motion.div>

      {/* Top Row: Log Form + Donut */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div variants={itemVariant}>
          <Card className="border-border/50 bg-card card-glow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">
                Log Today — {today}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-primary font-medium">
                  Study Hours
                </Label>
                <Input
                  data-ocid="streak.study.input"
                  type="number"
                  min="0"
                  max="24"
                  step="0.5"
                  placeholder="e.g. 3"
                  value={study}
                  onChange={(e) => setStudy(e.target.value)}
                  className="bg-input border-border/50 focus:border-primary/60 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  className="text-xs font-medium"
                  style={{ color: DISTRACT_COLOR }}
                >
                  Distraction Hours
                </Label>
                <Input
                  data-ocid="streak.distraction.input"
                  type="number"
                  min="0"
                  max="24"
                  step="0.5"
                  placeholder="e.g. 1"
                  value={distraction}
                  onChange={(e) => setDistraction(e.target.value)}
                  className="bg-input border-border/50 text-sm"
                  style={
                    {
                      "--tw-ring-color": "oklch(0.55 0.19 25 / 0.5)",
                    } as CSSProperties
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground font-medium">
                  Other Hours
                </Label>
                <Input
                  data-ocid="streak.other.input"
                  type="number"
                  min="0"
                  max="24"
                  step="0.5"
                  placeholder="e.g. 0.5"
                  value={other}
                  onChange={(e) => setOther(e.target.value)}
                  className="bg-input border-border/50 text-sm"
                />
              </div>
              <Button
                data-ocid="streak.save.button"
                onClick={handleSave}
                className="w-full bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 font-medium text-sm"
                variant="outline"
              >
                Save Today's Log
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariant}>
          <Card className="border-border/50 bg-card card-glow h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">
                Today's Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center py-2">
              <DonutChart
                study={log[today]?.study || 0}
                distraction={log[today]?.distraction || 0}
                other={log[today]?.other || 0}
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Streak Counter */}
      <motion.div variants={itemVariant}>
        <Card
          data-ocid="streak.counter.panel"
          className="border-primary/20 bg-card card-glow overflow-hidden"
        >
          <CardContent className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                  Current Streak
                </p>
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-bold font-mono text-primary leading-none">
                    {streak}
                  </span>
                  <span className="text-muted-foreground text-sm mb-1">
                    consecutive days
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {streak === 0
                    ? "Log today to start your streak!"
                    : streak === 1
                      ? "Great start — keep it going!"
                      : `Amazing! ${streak} days straight 🔥`}
                </p>
              </div>
              <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Flame
                  className="w-9 h-9"
                  style={{
                    color: streak > 0 ? STUDY_COLOR : "oklch(0.35 0.01 240)",
                    filter:
                      streak > 0
                        ? "drop-shadow(0 0 12px oklch(0.74 0.14 188 / 0.6))"
                        : "none",
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Weekly View */}
      <motion.div variants={itemVariant}>
        <Card
          data-ocid="streak.weekly.panel"
          className="border-border/50 bg-card card-glow"
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">
              This Week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <WeeklyBars log={log} />
            <div className="flex gap-4 mt-4 justify-center text-xs">
              {[
                { color: STUDY_COLOR, label: "Study" },
                { color: DISTRACT_COLOR, label: "Distraction" },
                { color: OTHER_COLOR, label: "Other" },
              ].map(({ color, label }) => (
                <span key={label} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-sm"
                    style={{ background: color }}
                  />
                  <span className="text-muted-foreground">{label}</span>
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Yearly Heatmap */}
      <motion.div variants={itemVariant}>
        <Card
          data-ocid="streak.yearly.panel"
          className="border-border/50 bg-card card-glow"
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-sm font-semibold text-foreground">
                {new Date().getFullYear()} Yearly Overview
              </CardTitle>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span>Less</span>
                {[
                  "oklch(0.18 0.01 240)",
                  "oklch(0.45 0.1 188)",
                  "oklch(0.62 0.13 188)",
                  STUDY_COLOR,
                ].map((c) => (
                  <span
                    key={c}
                    className="w-3 h-3 rounded-sm"
                    style={{ background: c }}
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <YearlyHeatmap log={log} />
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
