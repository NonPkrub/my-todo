#!/bin/bash
echo ">> Stopping Django backend..."
pkill -f "manage.py runserver" 2>/dev/null && echo "  ✓ Django stopped" || echo "  - Django not running"
echo ">> Stopping Docker services..."
docker-compose stop
echo "  ✓ MongoDB & Redis stopped"
echo ">> All services down."
