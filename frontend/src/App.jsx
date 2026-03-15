import { useState, useEffect, useCallback } from "react";
import SearchBar from "./components/SearchBar";
import PlayerHeader from "./components/PlayerHeader";
import SeasonTable from "./components/SeasonTable";
import AdvancedStats from "./components/AdvancedStats";
import GameLog from "./components/GameLog";
import CareerChart from "./components/CareerChart";
import Spinner from "./components/Spinner";

const TABS = [
  { id: "season", label: "Season Stats" },
  { id: "advanced", label: "Advanced" },
  { id: "gamelog", label: "Game Log" },
  { id: "charts", label: "Charts" },
];

export default function App() {
  const [playerId, setPlayerId] = useState(null);
  const [playerInfo, setPlayerInfo] = useState(null);
  const [careerStats, setCareerStats] = useState(null);
  const [gameLog, setGameLog] = useState(null);
  const [activeTab, setActiveTab] = useState("season");
  const [loading, setLoading] = useState({});
  const [error, setError] = useState(null);
  const [gameLogSeason, setGameLogSeason] = useState(null);

  const selectPlayer = useCallback((id) => {
    setPlayerId(id);
    setPlayerInfo(null);
    setCareerStats(null);
    setGameLog(null);
    setActiveTab("season");
    setError(null);
    setGameLogSeason(null);
  }, []);

  // Fetch player info + career stats when player is selected
  useEffect(() => {
    if (!playerId) return;
    let cancelled = false;

    async function fetchData() {
      setLoading((l) => ({ ...l, info: true, career: true }));
      try {
        const [infoRes, careerRes] = await Promise.all([
          fetch(`/api/players/${playerId}`),
          fetch(`/api/players/${playerId}/career`),
        ]);
        if (cancelled) return;
        if (!infoRes.ok || !careerRes.ok) {
          throw new Error("Failed to fetch player data");
        }
        const info = await infoRes.json();
        const career = await careerRes.json();
        if (cancelled) return;
        setPlayerInfo(info);
        setCareerStats(career);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading((l) => ({ ...l, info: false, career: false }));
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, [playerId]);

  // Fetch game log when tab is activated or season changes
  useEffect(() => {
    if (!playerId || activeTab !== "gamelog") return;
    let cancelled = false;

    async function fetchGameLog() {
      setLoading((l) => ({ ...l, gamelog: true }));
      try {
        const seasonParam = gameLogSeason ? `?season=${gameLogSeason}` : "";
        const res = await fetch(`/api/players/${playerId}/gamelog${seasonParam}`);
        if (cancelled) return;
        if (!res.ok) throw new Error("Failed to fetch game log");
        const data = await res.json();
        if (!cancelled) setGameLog(data);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading((l) => ({ ...l, gamelog: false }));
      }
    }
    fetchGameLog();
    return () => { cancelled = true; };
  }, [playerId, activeTab, gameLogSeason]);

  const seasons = careerStats?.seasons || [];
  const availableSeasons = seasons.map((s) => s.season).reverse();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <h1 className="text-xl font-bold tracking-tight whitespace-nowrap">
            <span className="text-amber-500">NBA</span> Stats
          </h1>
          <SearchBar onSelect={selectPlayer} />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {error && (
          <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {!playerId && !error && (
          <div className="flex flex-col items-center justify-center py-32 text-slate-500">
            <div className="text-6xl mb-6">🏀</div>
            <p className="text-xl font-medium">Search for a player to get started</p>
            <p className="text-sm mt-2 text-slate-600">
              Career stats, advanced metrics, game logs, and historical charts
            </p>
          </div>
        )}

        {playerId && (loading.info || loading.career) && !playerInfo && (
          <div className="flex justify-center py-32">
            <Spinner />
          </div>
        )}

        {playerInfo && careerStats && (
          <div className="animate-fade-in space-y-6">
            <PlayerHeader info={playerInfo} career={careerStats.career} />

            {/* Tabs */}
            <div className="border-b border-slate-800">
              <nav className="flex gap-1 -mb-px">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors ${
                      activeTab === tab.id
                        ? "bg-slate-800/80 text-white border-b-2 border-amber-500"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab content */}
            <div>
              {activeTab === "season" && (
                <SeasonTable seasons={seasons} career={careerStats.career} />
              )}
              {activeTab === "advanced" && (
                <AdvancedStats seasons={seasons} career={careerStats.career} />
              )}
              {activeTab === "gamelog" && (
                <GameLog
                  games={gameLog}
                  loading={loading.gamelog}
                  seasons={availableSeasons}
                  selectedSeason={gameLogSeason}
                  onSeasonChange={setGameLogSeason}
                />
              )}
              {activeTab === "charts" && (
                <CareerChart seasons={seasons} />
              )}
            </div>

            {/* Playoff stats section */}
            {careerStats.playoffs?.length > 0 && activeTab === "season" && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-slate-300 mb-3">Playoff Stats</h3>
                <SeasonTable seasons={careerStats.playoffs} />
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-slate-700 py-4 border-t border-slate-900">
        Data from NBA.com — Advanced stats calculated locally
      </footer>
    </div>
  );
}
