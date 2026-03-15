#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "$0")" && pwd)"
VENV="$DIR/backend/venv"

echo "🏀 NBA Stats — Starting..."

# Setup Python venv if needed
if [ ! -d "$VENV" ]; then
  echo "📦 Creating Python virtual environment..."
  python3 -m venv "$VENV"
fi

source "$VENV/bin/activate"

# Check Python deps
if ! python -c "import fastapi, nba_api" 2>/dev/null; then
  echo "📦 Installing Python dependencies..."
  pip install -r "$DIR/backend/requirements.txt"
fi

# Check Node deps
if [ ! -d "$DIR/frontend/node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  (cd "$DIR/frontend" && npm install)
fi

# Start backend
echo "🔧 Starting backend on :8000..."
(cd "$DIR/backend" && python -m uvicorn main:app --reload --port 8000) &
BACKEND_PID=$!

# Start frontend
echo "🖥️  Starting frontend on :5173..."
(cd "$DIR/frontend" && npm run dev) &
FRONTEND_PID=$!

# Cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM

echo ""
echo "✅ Open http://localhost:5173 in your browser"
echo "   Press Ctrl+C to stop"
echo ""

wait
