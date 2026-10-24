import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Point } from "@/lib/acoustic-data";

const axis = {
  stroke: "var(--border)",
  tick: { fill: "var(--muted-foreground)", fontSize: 9 },
  tickLine: false,
};

const tooltipStyle = {
  contentStyle: {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: 0,
    fontSize: 11,
    color: "var(--foreground)",
  },
  labelStyle: { color: "var(--muted-foreground)", fontSize: 10 },
  cursor: { stroke: "var(--border)" },
};

export function WaveformChart({ data, playing = false }: { data: Point[]; playing?: boolean }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
        <XAxis dataKey="t" {...axis} interval="preserveStartEnd" />
        <YAxis {...axis} width={34} domain={[-1.2, 1.2]} />
        <Tooltip {...tooltipStyle} />
        <Area
          type="monotone"
          dataKey="v"
          stroke="var(--chart-1)"
          strokeWidth={0.8}
          fill="var(--chart-1)"
          fillOpacity={playing ? 0.32 : 0.18}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function LineFeatureChart({
  data,
  color = "var(--chart-1)",
  fill = false,
  unit,
}: {
  data: Point[];
  color?: string;
  fill?: boolean;
  unit?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      {fill ? (
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="var(--border)" strokeOpacity={0.4} vertical={false} />
          <XAxis dataKey="t" {...axis} interval="preserveStartEnd" />
          <YAxis {...axis} width={34} unit={unit} />
          <Tooltip {...tooltipStyle} />
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.2}
            fill={color}
            fillOpacity={0.16}
            isAnimationActive={false}
          />
        </AreaChart>
      ) : (
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="var(--border)" strokeOpacity={0.4} vertical={false} />
          <XAxis dataKey="t" {...axis} interval="preserveStartEnd" />
          <YAxis {...axis} width={34} unit={unit} domain={["dataMin - 8", "dataMax + 8"]} />
          <Tooltip {...tooltipStyle} />
          <Line
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.3}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      )}
    </ResponsiveContainer>
  );
}

export function BarFeatureChart({
  data,
  color = "var(--chart-1)",
}: {
  data: { name?: string; key?: string; t?: number | string; v: number }[];
  color?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
        <CartesianGrid stroke="var(--border)" strokeOpacity={0.4} vertical={false} />
        <XAxis dataKey={data[0]?.name ? "name" : data[0]?.key ? "key" : "t"} {...axis} />
        <YAxis {...axis} width={34} />
        <Tooltip {...tooltipStyle} />
        <Bar dataKey="v" fill={color} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Heatmap({
  matrix,
  xLabel,
  yLabel,
  tint = "ink",
}: {
  matrix: number[][];
  xLabel: string;
  yLabel: string;
  tint?: "ink" | "olive";
}) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;
  const base = tint === "olive" ? "var(--bronze)" : "var(--chart-1)";
  return (
    <div className="flex h-full w-full gap-2">
      <span className="label-xs flex w-4 shrink-0 items-center justify-center [writing-mode:vertical-rl] [transform:rotate(180deg)]">
        {yLabel}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          className="grid min-h-0 flex-1 overflow-hidden rounded-md border border-border"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          }}
        >
          {matrix.flatMap((row, r) =>
            row.map((v, c) => (
              <div
                key={`${r}-${c}`}
                style={{ background: base, opacity: 0.08 + v * 0.85 }}
                title={`${v.toFixed(2)}`}
              />
            )),
          )}
        </div>
        <span className="label-xs mt-1 text-center">{xLabel}</span>
      </div>
    </div>
  );
}

export function SimilarityRadar({
  data,
}: {
  data: { axis: string; original: number; clone: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--border)" />
        <PolarAngleAxis dataKey="axis" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          name="Original"
          dataKey="original"
          stroke="var(--chart-1)"
          fill="var(--chart-1)"
          fillOpacity={0.12}
          strokeWidth={1.2}
        />
        <Radar
          name="Clone"
          dataKey="clone"
          stroke="var(--bronze)"
          fill="var(--bronze)"
          fillOpacity={0.14}
          strokeWidth={1.2}
        />
        <Tooltip {...tooltipStyle} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function CircularMatch({ value }: { value: number }) {
  const r = 62;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative grid size-[168px] place-items-center">
      <svg viewBox="0 0 160 160" className="size-full -rotate-90">
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--accent)" strokeWidth="6" />
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="6"
          strokeDasharray={circ}
          strokeDashoffset={circ - (circ * value) / 100}
          style={{ transition: "stroke-dashoffset 1.4s ease-out" }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-3xl font-semibold tabular-nums">{value.toFixed(0)}</div>
        <div className="label-xs mt-1">of 100</div>
      </div>
    </div>
  );
}
