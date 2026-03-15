import Spinner from "./Spinner";

function fmt(val, dec = 1) {
  if (val == null) return "—";
  return Number(val).toFixed(dec);
}

function fmtPct(val) {
  if (val == null) return "—";
  return (Number(val) * 100).toFixed(1);
}

const COLS = [
  { key: "date", label: "Date" },
  { key: "matchup", label: "Matchup" },
  { key: "wl", label: "W/L" },
  { key: "min", label: "MIN", dec: 0 },
  { key: "pts", label: "PTS", dec: 0 },
  { key: "reb", label: "REB", dec: 0 },
  { key: "ast", label: "AST", dec: 0 },
  { key: "stl", label: "STL", dec: 0 },
  { key: "blk", label: "BLK", dec: 0 },
  { key: "tov", label: "TOV", dec: 0 },
  { key: "fg", label: "FG", compound: true },
  { key: "fg_pct", label: "FG%", pct: true },
  { key: "fg3", label: "3P", compound: true },
  { key: "fg3_pct", label: "3P%", pct: true },
  { key: "ft", label: "FT", compound: true },
  { key: "ft_pct", label: "FT%", pct: true },
  { key: "plus_minus", label: "+/-", dec: 0, signed: true },
  { key: "ts_pct", label: "TS%", advanced: true },
];

function getCellValue(game, col) {
  if (col.key === "fg") return `${game.fgm ?? 0}-${game.fga ?? 0}`;
  if (col.key === "fg3") return `${game.fg3m ?? 0}-${game.fg3a ?? 0}`;
  if (col.key === "ft") return `${game.ftm ?? 0}-${game.fta ?? 0}`;
  if (col.key === "ts_pct") return game.advanced?.TS_PCT;
  return game[col.key];
}

export default function GameLog({ games, loading, seasons, selectedSeason, onSeasonChange }) {
  return (
    <div>
      {/* Season selector */}
      {seasons?.length > 0 && (
        <div className="flex items-center gap-3 mb-4">
          <label className="text-sm text-slate-400">Season:</label>
          <select
            value={selectedSeason || ""}
            onChange={(e) => onSeasonChange(e.target.value || null)}
            className="bg-slate-800 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5
                       focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          >
            <option value="">Current</option>
            {seasons.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      )}

      {!loading && games && games.length === 0 && (
        <p className="text-slate-500 text-sm py-8 text-center">
          No games found for this season
        </p>
      )}

      {!loading && games && games.length > 0 && (
        <div className="overflow-x-auto table-scroll rounded-lg border border-slate-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800/80">
                {COLS.map((col) => (
                  <th
                    key={col.key}
                    className="px-3 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap text-right first:text-left"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {games.map((game, i) => (
                <tr
                  key={i}
                  className="border-t border-slate-800/50 hover:bg-slate-800/40 transition-colors"
                >
                  {COLS.map((col) => {
                    const raw = getCellValue(game, col);
                    let display;
                    let extraClass = "";

                    if (col.key === "date") {
                      display = raw || "—";
                    } else if (col.key === "matchup") {
                      display = raw || "—";
                    } else if (col.key === "wl") {
                      display = raw || "—";
                      extraClass = raw === "W" ? "text-emerald-400" : raw === "L" ? "text-rose-400" : "";
                    } else if (col.compound) {
                      display = raw;
                    } else if (col.pct) {
                      display = fmtPct(raw);
                    } else if (col.advanced) {
                      display = raw != null ? fmtPct(raw) : "—";
                    } else if (col.signed) {
                      const num = Number(raw);
                      display = num > 0 ? `+${num}` : `${num}`;
                      extraClass = num > 0 ? "text-emerald-400" : num < 0 ? "text-rose-400" : "";
                    } else if (col.dec === 0) {
                      display = raw != null ? Math.round(raw) : "—";
                    } else {
                      display = fmt(raw);
                    }

                    return (
                      <td
                        key={col.key}
                        className={`px-3 py-2 whitespace-nowrap text-right first:text-left text-slate-300 ${extraClass}`}
                      >
                        {display}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
