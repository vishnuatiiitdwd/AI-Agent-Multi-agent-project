#!/bin/bash
# Start backend and Next.js frontend

echo "🚀 Starting LangGraph Agent System (Next.js Edition)..."

# Get the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
cd "$SCRIPT_DIR"

# Start backend in the background
cd backend
./env/bin/python3 main.py &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"

# Start frontend in the background
cd ../frontend-next
PATH=$PATH:/usr/local/bin npm run dev &
FRONTEND_PID=$!
echo "✅ Frontend (Next.js) started (PID: $FRONTEND_PID)"

# Wait for systems to be ready
echo "⏳ Initializing neural nodes..."
sleep 8

# Open frontend in the default browser
echo "🌐 Opening Dashboard..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    open "http://localhost:3000"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    xdg-open "http://localhost:3000"
else
    echo "Please open http://localhost:3000 manually."
fi

echo ""
echo "--------------------------------------------------"
echo "System is running!"
echo "Backend:  http://localhost:8000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop the entire system"
echo "--------------------------------------------------"

# Trap Ctrl+C to stop both processes
trap "kill $BACKEND_PID $FRONTEND_PID; echo -e '\n🛑 System stopped.'; exit" INT

# Wait for backend process to finish (which should be running continuously)
wait $BACKEND_PID
