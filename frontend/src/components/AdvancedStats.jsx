function fmtPct(val) {
  if (val == null) return "—";
  return (Number(val) * 100).toFixed(1) + "%";
}

function fmt3(val) {
  if (val == null) return "—";
  return "." + (Number(val) * 1000).toFixed(0).padStart(3, "0");
}

function fmtDec(val, dec = 2) {
  if (val == null) return "—";
  return Number(val).toFixed(dec);
}

const ADV_COLS = [
  { key: "season", label: "Season", sticky: true },
  { key: "team", label: "Team" },
  { key: "gp", label: "GP" },
  { key: "TS_PCT", label: "TS%", format: fmtPct, desc: "True Shooting %" },
  { key: "EFG_PCT", label: "eFG%", format: fmtPct, desc: "Effective FG %" },
  { key: "FG2_PCT", label: "2P%", format: fmt3, desc: "2-Point FG %" },
  { key: "FG_PCT", label: "FG%", format: fmt3, desc: "Field Goal %", fromTotals: true },
  { key: "FG3_PCT", label: "3P%", format: fmt3, desc: "3-Point FG %", fromTotals: true },
  { key: "FT_PCT", label: "FT%", format: fmt3, desc: "Free Throw %", fromTotals: true },
  { key: "FT_RATE", label: "FTr", format: fmtDec, desc: "FT Rate (FTA/FGA)" },
  { key: "FG3A_RATE", label: "3PAr", format: fmtDec, desc: "3PA Rate (3PA/FGA)" },
  { key: "TOV_PCT", label: "TOV%", format: fmtPct, desc: "Turnover %" },
  { key: "AST_RATIO", label: "AST%", format: fmtPct, desc: "Assist Ratio" },
  { key: "PTS_PER_SHOT", label: "PPS", format: fmtDec, desc: "Points Per Shot" },
];

function getVal(row, col) {
  if (col.key === "season") return row.season;
  if (col.key === "team") return row.team;
  if (col.key === "gp") return row.gp;
  if (col.fromTotals) return row.totals?.[col.key];
  return row.advanced?.[col.key];
}

export default function AdvancedStats({ seasons, career }) {
  if (!seasons?.length) {
    return <p className="text-slate-500 text-sm py-8 text-center">No data available</p>;
  }

  return (
    <div>
      {/* Formula reference */}
      <div className="mb-4 bg-slate-800/40 rounded-lg border border-slate-800 p-4">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Stat Definitions
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-xs text-slate-500">
          <div><span className="text-slate-400">TS%</span> = PTS / (2 × (FGA + 0.44 × FTA))</div>
          <div><span className="text-slate-400">eFG%</span> = (FGM + 0.5 × 3PM) / FGA</div>
          <div><span className="text-slate-400">FTr</span> = FTA / FGA</div>
          <div><span className="text-slate-400">3PAr</span> = 3PA / FGA</div>
          <div><span className="text-slate-400">TOV%</span> = TOV / (FGA + 0.44 × FTA + TOV)</div>
          <div><span className="text-slate-400">AST%</span> = AST / (FGA + 0.44 × FTA + AST + TOV)</div>
          <div><span className="text-slate-400">PPS</span> = PTS / FGA</div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto table-scroll rounded-lg border border-slate-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-800/80">
              {ADV_COLS.map((col) => (
                <th
                  key={col.key}
                  title={col.desc}
                  className={`px-3 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap text-right cursor-help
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
                {ADV_COLS.map((col) => {
                  const val = getVal(row, col);
                  let display;
                  if (col.key === "season" || col.key === "team") {
                    display = val || "—";
                  } else if (col.key === "gp") {
                    display = val ?? "—";
                  } else if (col.format) {
                    display = col.format(val);
                  } else {
                    display = val ?? "—";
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

            {/* Career row */}
            {career?.gp > 0 && (
              <tr className="border-t-2 border-slate-700 bg-slate-800/60 font-semibold">
                {ADV_COLS.map((col) => {
                  let display;
                  if (col.key === "season") display = "Career";
                  else if (col.key === "team") display = "";
                  else if (col.key === "gp") display = career.gp;
                  else {
                    const val = getVal({ ...career, season: "", team: "" }, col);
                    display = col.format ? col.format(val) : (val ?? "—");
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
    </div>
  );
}
