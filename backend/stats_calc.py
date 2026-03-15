"""
Advanced basketball statistics calculations.
All formulas follow standard NBA/basketball-reference definitions.
"""


def calculate_advanced_stats(stats: dict) -> dict:
    """
    Calculate advanced stats from box score data.
    Works for both season totals and single-game lines.
    Returns None for any stat that cannot be computed (division by zero).
    """
    pts = _n(stats, "PTS")
    fga = _n(stats, "FGA")
    fgm = _n(stats, "FGM")
    fg3m = _n(stats, "FG3M")
    fg3a = _n(stats, "FG3A")
    fta = _n(stats, "FTA")
    ftm = _n(stats, "FTM")
    ast = _n(stats, "AST")
    tov = _n(stats, "TOV")

    result = {}

    # True Shooting %  =  PTS / (2 * TSA)
    # where TSA = FGA + 0.44 * FTA
    tsa = fga + 0.44 * fta
    result["TS_PCT"] = _safe_div(pts, 2 * tsa)

    # Effective FG%  =  (FGM + 0.5 * FG3M) / FGA
    result["EFG_PCT"] = _safe_div(fgm + 0.5 * fg3m, fga)

    # Free-Throw Rate  =  FTA / FGA
    result["FT_RATE"] = _safe_div(fta, fga)

    # 3-Point Attempt Rate  =  FG3A / FGA
    result["FG3A_RATE"] = _safe_div(fg3a, fga)

    # Turnover %  =  TOV / (FGA + 0.44 * FTA + TOV)
    tov_poss = fga + 0.44 * fta + tov
    result["TOV_PCT"] = _safe_div(tov, tov_poss)

    # Assist Ratio  =  AST / (FGA + 0.44 * FTA + AST + TOV)
    ast_poss = fga + 0.44 * fta + ast + tov
    result["AST_RATIO"] = _safe_div(ast, ast_poss)

    # Points Per Shot  =  PTS / FGA
    result["PTS_PER_SHOT"] = _safe_div(pts, fga)

    # 2-Point %  =  (FGM - FG3M) / (FGA - FG3A)
    fg2m = fgm - fg3m
    fg2a = fga - fg3a
    result["FG2_PCT"] = _safe_div(fg2m, fg2a)

    return result


def per_game_averages(stats: dict, gp: int) -> dict:
    """Compute per-game averages from season totals."""
    if gp <= 0:
        return {}
    fields = [
        "PTS", "REB", "AST", "STL", "BLK", "TOV",
        "OREB", "DREB", "FGM", "FGA", "FG3M", "FG3A",
        "FTM", "FTA", "PF",
    ]
    result = {}
    for f in fields:
        val = _n(stats, f)
        result[f] = round(val / gp, 1)

    # Minutes can be float or string "MM:SS"
    raw_min = stats.get("MIN", 0)
    if isinstance(raw_min, str) and ":" in raw_min:
        parts = raw_min.split(":")
        mins = int(parts[0]) + int(parts[1]) / 60
    else:
        mins = float(raw_min or 0)
    result["MIN"] = round(mins / gp, 1)

    return result


# ── helpers ──────────────────────────────────────────

def _n(d: dict, key: str) -> float:
    """Extract a numeric value, treating None as 0."""
    v = d.get(key, 0)
    if v is None:
        return 0.0
    if isinstance(v, str):
        try:
            return float(v)
        except ValueError:
            return 0.0
    return float(v)


def _safe_div(num: float, den: float, decimals: int = 3) -> float | None:
    """Divide, returning None when denominator is zero."""
    if den == 0:
        return None
    return round(num / den, decimals)
