.PHONY: help install dev stop test test-fe test-be build clean logs

help:
	@echo ""
	@echo "  Productive Todo — Command Reference"
	@echo "  ──────────────────────────────────"
	@echo "  make install     Install all dependencies (frontend + backend)"
	@echo "  make dev         Start everything (MongoDB, Redis, backend, frontend)"
	@echo "  make stop        Stop all background services"
	@echo "  make test        Run all tests (frontend + backend)"
	@echo "  make test-fe     Run frontend tests only"
	@echo "  make test-be     Run backend tests only"
	@echo "  make build       Build frontend for production"
	@echo "  make clean       Remove node_modules, venv, __pycache__"
	@echo "  make logs        Tail backend log"
	@echo ""

install:
	@echo ">> Installing frontend dependencies..."
	cd frontend && npm install
	@echo ">> Creating Python virtual environment..."
	cd backend && python3 -m venv venv
	@echo ">> Installing backend dependencies..."
	cd backend && ./venv/bin/pip install -r requirements.txt
	@echo ">> Done! Run 'make dev' to start."

dev:
	@echo ">> Starting MongoDB & Redis via Docker..."
	docker-compose up -d
	@echo ">> Waiting for services..."
	sleep 2
	@echo ">> Starting Django backend..."
	cd backend && ./venv/bin/python manage.py runserver 0.0.0.0:8000 > ../logs/backend.log 2>&1 &
	@echo ">> Starting React frontend..."
	cd frontend && npm run dev

stop:
	@echo ">> Stopping Django..."
	-pkill -f "manage.py runserver" 2>/dev/null || true
	@echo ">> Stopping Docker services..."
	docker-compose stop
	@echo ">> All services stopped."

test: test-be test-fe
	@echo ">> All tests complete."

test-fe:
	@echo ">> Running frontend tests..."
	cd frontend && npm run test

test-be:
	@echo ">> Running backend tests..."
	cd backend && ./venv/bin/pytest -v

build:
	@echo ">> Building frontend for production..."
	cd frontend && npm run build
	@echo ">> Build complete: frontend/dist/"

clean:
	@echo ">> Cleaning..."
	rm -rf frontend/node_modules frontend/dist
	rm -rf backend/venv backend/__pycache__
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -name "*.pyc" -delete 2>/dev/null || true
	@echo ">> Clean done."

logs:
	tail -f logs/backend.log
