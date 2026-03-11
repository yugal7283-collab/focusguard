import { Link, useLocation } from "@tanstack/react-router";
import {
  BarChart3,
  Flame,
  LayoutDashboard,
  ListTodo,
  ShieldBan,
  Trophy,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const navItems = [
  { to: "/", label: "Focus", icon: LayoutDashboard },
  { to: "/blocklist", label: "Blocklist", icon: ShieldBan },
  { to: "/tasks", label: "Tasks", icon: ListTodo },
  { to: "/stats", label: "Stats", icon: BarChart3 },
  { to: "/badges", label: "Badges", icon: Trophy },
  { to: "/streak", label: "Streak", icon: Flame },
];

interface LayoutProps {
  children: React.ReactNode;
  isFocusActive: boolean;
}

export function Layout({ children, isFocusActive }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col grain-overlay">
      {/* Focus Mode Banner */}
      <AnimatePresence>
        {isFocusActive && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="focus-banner overflow-hidden"
          >
            <div className="flex items-center justify-center gap-2 py-2 text-sm">
              <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse-ring" />
              <span className="text-primary font-semibold tracking-widest uppercase text-xs">
                Focus Mode Active — Stay on target
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-md bg-primary/20 border border-primary/30 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <span className="font-mono text-sm font-bold tracking-tight text-foreground">
              FocusGuard
            </span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Main navigation">
            {navItems.map(({ to, label, icon: Icon }) => {
              const isActive = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  data-ocid={`nav.${label.toLowerCase()}.link`}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    isActive
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 relative z-10">
        <div className="max-w-5xl mx-auto px-4 py-8">{children}</div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/30 py-4 relative z-10">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}.{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              className="hover:text-primary transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Built with ♥ using caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
