function fmt(val, dec = 1) {
  if (val == null) return "—";
  return Number(val).toFixed(dec);
}

function fmtPct(val) {
  if (val == null) return "—";
  return "." + (Number(val) * 1000).toFixed(0).padStart(3, "0");
}

const COLS = [
  { key: "season", label: "Season", sticky: true },
  { key: "team", label: "Team" },
  { key: "age", label: "Age", dec: 0 },
  { key: "gp", label: "GP", dec: 0 },
  { key: "gs", label: "GS", dec: 0 },
  { key: "pg_MIN", label: "MPG" },
  { key: "pg_PTS", label: "PPG" },
  { key: "pg_REB", label: "RPG" },
  { key: "pg_AST", label: "APG" },
  { key: "pg_STL", label: "SPG" },
  { key: "pg_BLK", label: "BPG" },
  { key: "pg_TOV", label: "TPG" },
  { key: "pg_FGM", label: "FGM" },
  { key: "pg_FGA", label: "FGA" },
  { key: "t_FG_PCT", label: "FG%", pct: true },
  { key: "pg_FG3M", label: "3PM" },
  { key: "pg_FG3A", label: "3PA" },
  { key: "t_FG3_PCT", label: "3P%", pct: true },
  { key: "pg_FTM", label: "FTM" },
  { key: "pg_FTA", label: "FTA" },
  { key: "t_FT_PCT", label: "FT%", pct: true },
];

function getCellValue(row, col) {
  if (col.key === "season") return row.season;
  if (col.key === "team") return row.team;
  if (col.key === "age") return row.age;
  if (col.key === "gp") return row.gp;
  if (col.key === "gs") return row.gs;
  if (col.key.startsWith("pg_")) {
    const field = col.key.replace("pg_", "");
    return row.per_game?.[field];
  }
  if (col.key.startsWith("t_")) {
    const field = col.key.replace("t_", "");
    return row.totals?.[field];
  }
  return null;
}

export default function SeasonTable({ seasons, career }) {
  if (!seasons?.length) {
    return <p className="text-slate-500 text-sm py-8 text-center">No season data available</p>;
  }

  return (
    <div className="overflow-x-auto table-scroll rounded-lg border border-slate-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-800/80">
            {COLS.map((col) => (
              <th
                key={col.key}
                className={`px-3 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap text-right
                  ${col.sticky ? "sticky left-0 bg-slate-800 text-left z-10" : ""}
                `}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {seasons.map((row, i) => (
            <tr
              key={`${row.season}-${row.team}-${i}`}
              className="border-t border-slate-800/50 hover:bg-slate-800/40 transition-colors"
            >
              {COLS.map((col) => {
                const val = getCellValue(row, col);
                let display;
                if (col.key === "season" || col.key === "team") {
                  display = val || "—";
                } else if (col.pct) {
                  display = fmtPct(val);
                } else if (col.dec === 0) {
                  display = val != null ? Math.round(val) : "—";
                } else {
                  display = fmt(val);
                }

                return (
                  <td
                    key={col.key}
                    className={`px-3 py-2 whitespace-nowrap text-right
                      ${col.sticky ? "sticky left-0 bg-slate-900 text-left font-medium text-amber-400/90 z-10" : "text-slate-300"}
                    `}
                  >
                    {display}
                  </td>
                );
              })}
            </tr>
          ))}

          {/* Career totals row */}
          {career?.gp > 0 && (
            <tr className="border-t-2 border-slate-700 bg-slate-800/60 font-semibold">
              {COLS.map((col) => {
                let display;
                if (col.key === "season") display = "Career";
                else if (col.key === "team") display = "";
                else if (col.key === "age") display = "";
                else if (col.key === "gp") display = career.gp;
                else if (col.key === "gs") display = career.gs || 0;
                else {
                  const val = getCellValue(
                    { ...career, season: "", team: "", age: "" },
                    col
                  );
                  if (col.pct) display = fmtPct(val);
                  else if (col.dec === 0) display = val != null ? Math.round(val) : "—";
                  else display = fmt(val);
                }

                return (
                  <td
                    key={col.key}
                    className={`px-3 py-2.5 whitespace-nowrap text-right
                      ${col.sticky ? "sticky left-0 bg-slate-800 text-left text-white z-10" : "text-white"}
                    `}
                  >
                    {display}
                  </td>
                );
              })}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
