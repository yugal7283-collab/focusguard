interface TimerRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  children: React.ReactNode;
  isActive: boolean;
  mode: "work" | "short" | "long";
}

const MODE_COLORS = {
  work: "oklch(0.74 0.14 188)",
  short: "oklch(0.65 0.16 152)",
  long: "oklch(0.70 0.14 220)",
};

export function TimerRing({
  progress,
  size = 280,
  strokeWidth = 8,
  children,
  isActive,
  mode,
}: TimerRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const color = MODE_COLORS[mode];

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {isActive && (
        <div
          className="absolute inset-0 rounded-full opacity-20 blur-xl"
          style={{ background: color, transform: "scale(0.85)" }}
        />
      )}

      <svg
        width={size}
        height={size}
        aria-label="Timer progress ring"
        role="img"
        className="absolute top-0 left-0 -rotate-90"
        style={{
          filter: isActive ? `drop-shadow(0 0 12px ${color}50)` : "none",
        }}
      >
        <title>Timer progress ring</title>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="oklch(0.22 0.015 240)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>

      <div className="relative z-10 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
