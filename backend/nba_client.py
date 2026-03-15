"""
Wrapper around nba_api with in-memory caching.
All NBA.com requests go through this module.
"""

import time
from datetime import datetime
from functools import lru_cache

from nba_api.stats.static import players as static_players
from nba_api.stats.endpoints import (
    commonplayerinfo,
    playercareerstats,
    playergamelog,
)

from stats_calc import calculate_advanced_stats, per_game_averages

# Minimum delay between NBA API calls to avoid rate-limiting
_REQUEST_DELAY = 0.6
_last_request_time = 0.0

NBA_CDN = "https://cdn.nba.com"


def _throttle():
    """Ensure we don't hammer the NBA API."""
    global _last_request_time
    elapsed = time.time() - _last_request_time
    if elapsed < _REQUEST_DELAY:
        time.sleep(_REQUEST_DELAY - elapsed)
    _last_request_time = time.time()


def current_season() -> str:
    now = datetime.now()
    year = now.year
    if now.month >= 10:
        return f"{year}-{str(year + 1)[-2:]}"
    return f"{year - 1}-{str(year)[-2:]}"


class NBAClient:
    def __init__(self):
        self._all_players = static_players.get_players()

    # ── Search ───────────────────────────────────────

    def search_players(self, query: str, limit: int = 15) -> list[dict]:
        q = query.lower().strip()
        results = []
        for p in self._all_players:
            if q in p["full_name"].lower():
                results.append({
                    "id": p["id"],
                    "name": p["full_name"],
                    "is_active": p["is_active"],
                })
        results.sort(key=lambda x: (not x["is_active"], x["name"]))
        return results[:limit]

    # ── Player Info ──────────────────────────────────

    def get_player_info(self, player_id: int) -> dict:
        _throttle()
        info = commonplayerinfo.CommonPlayerInfo(
            player_id=player_id, timeout=10
        )
        data = info.get_normalized_dict()
        p = data["CommonPlayerInfo"][0]
        return {
            "id": p["PERSON_ID"],
            "first_name": p["FIRST_NAME"],
            "last_name": p["LAST_NAME"],
            "name": p["DISPLAY_FIRST_LAST"],
            "team": p["TEAM_NAME"],
            "team_abbreviation": p["TEAM_ABBREVIATION"],
            "team_id": p["TEAM_ID"],
            "jersey": p["JERSEY"],
            "position": p["POSITION"],
            "height": p["HEIGHT"],
            "weight": p["WEIGHT"],
            "birth_date": p["BIRTHDATE"],
            "country": p["COUNTRY"],
            "school": p["SCHOOL"],
            "draft_year": p["DRAFT_YEAR"],
            "draft_round": p["DRAFT_ROUND"],
            "draft_number": p["DRAFT_NUMBER"],
            "experience": p["SEASON_EXP"],
            "from_year": p["FROM_YEAR"],
            "to_year": p["TO_YEAR"],
            "headshot_url": (
                f"{NBA_CDN}/headshots/nba/latest/1040x760/{player_id}.png"
            ),
        }

    # ── Career Stats ─────────────────────────────────

    def get_career_stats(self, player_id: int) -> dict:
        _throttle()
        career = playercareerstats.PlayerCareerStats(
            player_id=player_id, timeout=10
        )
        data = career.get_normalized_dict()

        seasons_raw = data["SeasonTotalsRegularSeason"]
        career_raw = data["CareerTotalsRegularSeason"]

        seasons = []
        for s in seasons_raw:
            gp = s.get("GP", 0) or 0
            advanced = calculate_advanced_stats(s)
            avg = per_game_averages(s, gp) if gp > 0 else {}
            seasons.append({
                "season": s.get("SEASON_ID"),
                "team": s.get("TEAM_ABBREVIATION"),
                "age": s.get("PLAYER_AGE"),
                "gp": gp,
                "gs": s.get("GS", 0),
                "totals": {
                    k: s.get(k)
                    for k in [
                        "MIN", "FGM", "FGA", "FG_PCT", "FG3M", "FG3A",
                        "FG3_PCT", "FTM", "FTA", "FT_PCT", "OREB", "DREB",
                        "REB", "AST", "STL", "BLK", "TOV", "PF", "PTS",
                    ]
                },
                "per_game": avg,
                "advanced": advanced,
            })

        career_totals = {}
        if career_raw:
            c = career_raw[0]
            gp = c.get("GP", 0) or 0
            career_totals = {
                "gp": gp,
                "gs": c.get("GS", 0),
                "totals": {
                    k: c.get(k)
                    for k in [
                        "MIN", "FGM", "FGA", "FG_PCT", "FG3M", "FG3A",
                        "FG3_PCT", "FTM", "FTA", "FT_PCT", "OREB", "DREB",
                        "REB", "AST", "STL", "BLK", "TOV", "PF", "PTS",
                    ]
                },
                "per_game": per_game_averages(c, gp) if gp > 0 else {},
                "advanced": calculate_advanced_stats(c),
            }

        # Playoff stats
        playoffs_raw = data.get("SeasonTotalsPostSeason", [])
        playoffs = []
        for s in playoffs_raw:
            gp = s.get("GP", 0) or 0
            advanced = calculate_advanced_stats(s)
            avg = per_game_averages(s, gp) if gp > 0 else {}
            playoffs.append({
                "season": s.get("SEASON_ID"),
                "team": s.get("TEAM_ABBREVIATION"),
                "gp": gp,
                "per_game": avg,
                "advanced": advanced,
            })

        return {
            "seasons": seasons,
            "career": career_totals,
            "playoffs": playoffs,
        }

    # ── Game Log ─────────────────────────────────────

    def get_game_log(self, player_id: int, season: str | None = None) -> list[dict]:
        season = season or current_season()
        _throttle()
        log = playergamelog.PlayerGameLog(
            player_id=player_id, season=season, timeout=10
        )
        data = log.get_normalized_dict()
        games = data["PlayerGameLog"]

        result = []
        for g in games:
            advanced = calculate_advanced_stats(g)
            result.append({
                "date": g.get("GAME_DATE"),
                "matchup": g.get("MATCHUP"),
                "wl": g.get("WL"),
                "min": g.get("MIN"),
                "pts": g.get("PTS"),
                "reb": g.get("REB"),
                "ast": g.get("AST"),
                "stl": g.get("STL"),
                "blk": g.get("BLK"),
                "tov": g.get("TOV"),
                "fgm": g.get("FGM"),
                "fga": g.get("FGA"),
                "fg_pct": g.get("FG_PCT"),
                "fg3m": g.get("FG3M"),
                "fg3a": g.get("FG3A"),
                "fg3_pct": g.get("FG3_PCT"),
                "ftm": g.get("FTM"),
                "fta": g.get("FTA"),
                "ft_pct": g.get("FT_PCT"),
                "plus_minus": g.get("PLUS_MINUS"),
                "advanced": advanced,
            })

        return result
