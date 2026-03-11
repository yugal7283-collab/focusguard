# FocusGuard

## Current State
FocusGuard has a Dashboard (Pomodoro timer), Blocklist, Tasks, Stats, and Badges pages. Backend tracks focus sessions. No phone usage tracking exists.

## Requested Changes (Diff)

### Add
- New `Streak` page (`/streak`) with:
  - Manual daily log entry: users input hours spent in Study, Distraction, Other categories
  - Daily log stored in localStorage keyed by date (YYYY-MM-DD)
  - Today's usage summary: pie/donut chart showing Study vs Distraction vs Other hours
  - Weekly view: bar chart showing daily breakdowns for current week (Mon-Sun)
  - Yearly view: heatmap-style calendar grid (12 months) where each day cell is colored by total hours logged (intensity scale)
  - Current streak counter: consecutive days that have at least one hour logged
  - Category color coding: Study = primary/teal, Distraction = destructive/red, Other = muted/grey
- Nav link for Streak added to Layout.tsx and App.tsx routes

### Modify
- `Layout.tsx`: add Streak nav item with Flame icon
- `App.tsx`: add streakRoute and import Streak page

### Remove
- Nothing removed

## Implementation Plan
1. Create `src/frontend/src/pages/Streak.tsx` with:
   - localStorage-based daily log state (date -> {study, distraction, other})
   - Log entry form for today (number inputs for each category)
   - Summary donut chart (recharts or manual SVG) for today
   - Weekly bar chart
   - Yearly heatmap grid (365 cells)
   - Streak count computation
2. Update `Layout.tsx` to add Streak nav item
3. Update `App.tsx` to add route
