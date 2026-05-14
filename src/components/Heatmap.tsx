import { format } from "date-fns";
import type { DayBucket } from "@/lib/prayers";

const CELL = 12;
const GAP = 2;
const WEEKS = 53;
const DAYS = 7;

function colorFor(count: number): string {
  if (count === 0) return "fill-gray-200 dark:fill-gray-700";
  if (count <= 2) return "fill-emerald-200 dark:fill-emerald-800";
  if (count <= 4) return "fill-emerald-400 dark:fill-emerald-600";
  return "fill-emerald-600 dark:fill-emerald-400";
}

export function Heatmap({ buckets }: { buckets: DayBucket[] }) {
  if (buckets.length === 0) return null;

  const first = buckets[0].date;
  const startDow = first.getDay();

  const width = WEEKS * (CELL + GAP);
  const height = DAYS * (CELL + GAP) + 16;

  const monthLabels: Array<{ x: number; label: string }> = [];
  let lastMonth = -1;
  buckets.forEach((b, idx) => {
    const slotIndex = idx + startDow;
    const week = Math.floor(slotIndex / DAYS);
    const month = b.date.getMonth();
    if (month !== lastMonth) {
      monthLabels.push({ x: week * (CELL + GAP), label: format(b.date, "MMM") });
      lastMonth = month;
    }
  });

  return (
    <div className="overflow-x-auto">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Prayer heatmap"
      >
        {monthLabels.map((m, i) => (
          <text
            key={i}
            x={m.x}
            y={10}
            className="fill-gray-500 text-[10px] dark:fill-gray-400"
          >
            {m.label}
          </text>
        ))}
        <g transform="translate(0, 14)">
          {buckets.map((b, idx) => {
            const slotIndex = idx + startDow;
            const week = Math.floor(slotIndex / DAYS);
            const day = slotIndex % DAYS;
            const x = week * (CELL + GAP);
            const y = day * (CELL + GAP);
            return (
              <rect
                key={b.date.toISOString()}
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                rx={2}
                ry={2}
                className={colorFor(b.doneCount)}
              >
                <title>{`${format(b.date, "yyyy-MM-dd")} · ${b.doneCount} prayers`}</title>
              </rect>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

export function HeatmapLegend() {
  const steps = [
    { label: "0", className: "bg-gray-200 dark:bg-gray-700" },
    { label: "1–2", className: "bg-emerald-200 dark:bg-emerald-800" },
    { label: "3–4", className: "bg-emerald-400 dark:bg-emerald-600" },
    { label: "5", className: "bg-emerald-600 dark:bg-emerald-400" },
  ];
  return (
    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
      <span>Less</span>
      {steps.map((s) => (
        <span key={s.label} className="flex items-center gap-1">
          <span className={`inline-block h-3 w-3 rounded-sm ${s.className}`} />
          {s.label}
        </span>
      ))}
      <span>More</span>
    </div>
  );
}
