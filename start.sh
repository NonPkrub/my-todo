#!/bin/bash
set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}"
echo "  ┌─────────────────────────────────┐"
echo "  │   Productive Todo  生産性タスク  │"
echo "  └─────────────────────────────────┘"
echo -e "${NC}"

# Check Docker
if ! command -v docker &>/dev/null; then
  echo -e "${RED}✗ Docker not found. Please install Docker.${NC}"
  exit 1
fi

# Check Node
if ! command -v node &>/dev/null; then
  echo -e "${RED}✗ Node.js not found. Please install Node.js 18+.${NC}"
  exit 1
fi

# Check Python
if ! command -v python3 &>/dev/null; then
  echo -e "${RED}✗ Python 3 not found. Please install Python 3.10+.${NC}"
  exit 1
fi

echo -e "${YELLOW}>> Starting MongoDB & Redis...${NC}"
docker-compose up -d
sleep 2

# Backend venv
if [ ! -d "backend/venv" ]; then
  echo -e "${YELLOW}>> Creating Python venv...${NC}"
  cd backend && python3 -m venv venv && cd ..
fi

echo -e "${YELLOW}>> Installing backend deps...${NC}"
cd backend && ./venv/bin/pip install -r requirements.txt -q && cd ..

# Frontend
echo -e "${YELLOW}>> Installing frontend deps...${NC}"
cd frontend && npm install --silent && cd ..

mkdir -p logs

echo -e "${YELLOW}>> Starting Django on :8000...${NC}"
cd backend && ./venv/bin/python manage.py runserver 0.0.0.0:8000 > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..

sleep 2
if kill -0 $BACKEND_PID 2>/dev/null; then
  echo -e "${GREEN}✓ Backend running (PID $BACKEND_PID)${NC}"
else
  echo -e "${RED}✗ Backend failed to start. Check logs/backend.log${NC}"
  exit 1
fi

echo -e "${GREEN}✓ Frontend starting on :3000...${NC}"
echo ""
echo -e "${CYAN}  App:       http://localhost:3000${NC}"
echo -e "${CYAN}  API:       http://localhost:8000/api/tasks/${NC}"
echo -e "${CYAN}  WebSocket: ws://localhost:8000/ws/tasks/${NC}"
echo ""
echo -e "  Press ${YELLOW}Ctrl+C${NC} to stop frontend. Backend PID: $BACKEND_PID"
echo ""

cd frontend && npm run dev
