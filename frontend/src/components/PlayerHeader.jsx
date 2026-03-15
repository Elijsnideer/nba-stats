import { useState } from "react";

function StatBox({ label, value, sub }) {
  return (
    <div className="bg-slate-800/60 rounded-lg px-4 py-3 text-center min-w-[90px]">
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
        {label}
      </div>
      {sub && <div className="text-[10px] text-slate-500 mt-0.5">{sub}</div>}
    </div>
  );
}

function fmt(val, decimals = 1) {
  if (val == null) return "—";
  return Number(val).toFixed(decimals);
}

function fmtPct(val) {
  if (val == null) return "—";
  return (Number(val) * 100).toFixed(1) + "%";
}

export default function PlayerHeader({ info, career }) {
  const [imgError, setImgError] = useState(false);
  const pg = career?.per_game || {};
  const adv = career?.advanced || {};

  const birthYear = info.birth_date
    ? new Date(info.birth_date).getFullYear()
    : null;
  const age = birthYear ? new Date().getFullYear() - birthYear : null;

  const draftInfo =
    info.draft_year && info.draft_year !== "Undrafted"
      ? `${info.draft_year} R${info.draft_round} Pick ${info.draft_number}`
      : "Undrafted";

  return (
    <div className="bg-gradient-to-r from-slate-800/80 to-slate-900/40 rounded-xl border border-slate-800 overflow-hidden">
      <div className="flex flex-col sm:flex-row gap-6 p-6">
        {/* Headshot */}
        <div className="flex-shrink-0 self-center sm:self-start">
          {!imgError ? (
            <img
              src={info.headshot_url}
              alt={info.name}
              className="w-32 h-24 sm:w-40 sm:h-30 object-cover rounded-lg bg-slate-700"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-32 h-24 sm:w-40 sm:h-30 rounded-lg bg-slate-700 flex items-center justify-center text-4xl">
              🏀
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              {info.name}
            </h2>
            {info.jersey && (
              <span className="text-lg font-mono text-slate-500">#{info.jersey}</span>
            )}
          </div>

          <div className="flex items-center gap-2 mt-1 text-sm text-slate-400 flex-wrap">
            {info.team && (
              <span className="font-medium text-slate-300">{info.team}</span>
            )}
            {info.position && (
              <>
                <span className="text-slate-600">·</span>
                <span>{info.position}</span>
              </>
            )}
            {info.height && (
              <>
                <span className="text-slate-600">·</span>
                <span>{info.height}</span>
              </>
            )}
            {info.weight && (
              <>
                <span className="text-slate-600">·</span>
                <span>{info.weight} lbs</span>
              </>
            )}
            {age && (
              <>
                <span className="text-slate-600">·</span>
                <span>Age {age}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 mt-2 text-xs text-slate-500 flex-wrap">
            {info.school && <span>{info.school}</span>}
            {info.country && info.country !== "USA" && (
              <span>{info.country}</span>
            )}
            <span>{draftInfo}</span>
            {info.experience != null && (
              <span>{info.experience} yr{info.experience !== 1 ? "s" : ""} exp</span>
            )}
          </div>
        </div>
      </div>

      {/* Career stat boxes */}
      {career?.gp > 0 && (
        <div className="px-6 pb-5 flex flex-wrap gap-3">
          <StatBox label="PPG" value={fmt(pg.PTS)} />
          <StatBox label="RPG" value={fmt(pg.REB)} />
          <StatBox label="APG" value={fmt(pg.AST)} />
          <StatBox label="SPG" value={fmt(pg.STL)} />
          <StatBox label="BPG" value={fmt(pg.BLK)} />
          <StatBox label="FG%" value={fmtPct(career.totals?.FG_PCT)} />
          <StatBox label="3P%" value={fmtPct(career.totals?.FG3_PCT)} />
          <StatBox label="FT%" value={fmtPct(career.totals?.FT_PCT)} />
          <StatBox label="TS%" value={fmtPct(adv.TS_PCT)} />
          <StatBox
            label="Games"
            value={career.gp?.toLocaleString()}
            sub={`${career.gs || 0} starts`}
          />
        </div>
      )}
    </div>
  );
}
