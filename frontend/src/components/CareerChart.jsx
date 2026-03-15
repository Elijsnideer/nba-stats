import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const METRICS = [
  { key: "PTS", label: "PPG", color: "#F59E0B", default: true },
  { key: "REB", label: "RPG", color: "#10B981", default: true },
  { key: "AST", label: "APG", color: "#3B82F6", default: true },
  { key: "STL", label: "SPG", color: "#8B5CF6", default: false },
  { key: "BLK", label: "BPG", color: "#EF4444", default: false },
  { key: "TOV", label: "TPG", color: "#6B7280", default: false },
];

const ADV_METRICS = [
  { key: "TS_PCT", label: "TS%", color: "#F59E0B", pct: true, default: true },
  { key: "EFG_PCT", label: "eFG%", color: "#10B981", pct: true, default: true },
  { key: "FG3A_RATE", label: "3PAr", color: "#3B82F6", pct: true, default: false },
  { key: "FT_RATE", label: "FTr", color: "#8B5CF6", pct: true, default: false },
  { key: "TOV_PCT", label: "TOV%", color: "#EF4444", pct: true, default: false },
  { key: "AST_RATIO", label: "AST%", color: "#EC4899", pct: true, default: false },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-slate-400 mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {entry.value != null ? (entry.value).toFixed(1) : "—"}
        </p>
      ))}
    </div>
  );
}

export default function CareerChart({ seasons }) {
  const [chartType, setChartType] = useState("counting");
  const [enabled, setEnabled] = useState(() => {
    const initial = {};
    [...METRICS, ...ADV_METRICS].forEach((m) => {
      initial[m.key] = m.default;
    });
    return initial;
  });

  if (!seasons?.length) {
    return <p className="text-slate-500 text-sm py-8 text-center">No data available</p>;
  }

  const isCounting = chartType === "counting";
  const activeMetrics = isCounting ? METRICS : ADV_METRICS;

  // Build chart data
  const data = seasons.map((s) => {
    const point = { season: s.season };
    if (isCounting) {
      METRICS.forEach((m) => {
        point[m.key] = s.per_game?.[m.key] ?? null;
      });
    } else {
      ADV_METRICS.forEach((m) => {
        const val = s.advanced?.[m.key];
        point[m.key] = val != null ? val * 100 : null;
      });
    }
    return point;
  });

  function toggle(key) {
    setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex bg-slate-800 rounded-lg p-0.5">
          <button
            onClick={() => setChartType("counting")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              isCounting ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Counting Stats
          </button>
          <button
            onClick={() => setChartType("advanced")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              !isCounting ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Advanced
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeMetrics.map((m) => (
            <button
              key={m.key}
              onClick={() => toggle(m.key)}
              className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-all ${
                enabled[m.key]
                  ? "border-transparent text-white"
                  : "border-slate-700 text-slate-500 hover:text-slate-300"
              }`}
              style={enabled[m.key] ? { backgroundColor: m.color + "33", color: m.color } : {}}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="bg-slate-800/40 rounded-lg border border-slate-800 p-4">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="season"
              tick={{ fill: "#94A3B8", fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              height={60}
              interval={Math.max(0, Math.floor(data.length / 12))}
            />
            <YAxis
              tick={{ fill: "#94A3B8", fontSize: 11 }}
              domain={isCounting ? [0, "auto"] : [0, "auto"]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
            />
            {activeMetrics
              .filter((m) => enabled[m.key])
              .map((m) => (
                <Line
                  key={m.key}
                  type="monotone"
                  dataKey={m.key}
                  name={m.label}
                  stroke={m.color}
                  strokeWidth={2}
                  dot={{ r: 3, fill: m.color }}
                  activeDot={{ r: 5 }}
                  connectNulls
                />
              ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
