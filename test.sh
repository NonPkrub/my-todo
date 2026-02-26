#!/bin/bash
set -e
CYAN='\033[0;36m'
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${CYAN}>> Running Backend Tests (pytest)...${NC}"
cd backend
if [ -d "venv" ]; then
  ./venv/bin/pytest -v
else
  pytest -v
fi
cd ..

echo ""
echo -e "${CYAN}>> Running Frontend Tests (vitest)...${NC}"
cd frontend && npm run test
cd ..

echo ""
echo -e "${GREEN}✓ All tests complete!${NC}"
