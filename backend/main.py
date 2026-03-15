"""
NBA Stats API — FastAPI backend.
Run with: uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from nba_client import NBAClient, current_season

app = FastAPI(title="NBA Stats API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = NBAClient()


@app.get("/api/players/search")
def search_players(q: str = Query(..., min_length=1)):
    return client.search_players(q)


@app.get("/api/players/{player_id}")
def get_player_info(player_id: int):
    try:
        return client.get_player_info(player_id)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"NBA API error: {e}")


@app.get("/api/players/{player_id}/career")
def get_career_stats(player_id: int):
    try:
        return client.get_career_stats(player_id)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"NBA API error: {e}")


@app.get("/api/players/{player_id}/gamelog")
def get_game_log(player_id: int, season: str | None = None):
    try:
        return client.get_game_log(player_id, season)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"NBA API error: {e}")


@app.get("/api/seasons/current")
def get_current_season():
    return {"season": current_season()}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
