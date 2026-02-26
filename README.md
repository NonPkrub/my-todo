# Productive Todo 生産性タスク

A production-ready fullstack todo app with Japanese minimalist aesthetic — built with React + Django + MongoDB + Redis + WebSockets.

## Tech Stack

**Frontend:** React (Vite), TailwindCSS, Axios, WebSocket  
**Backend:** Django, Django REST Framework, MongoEngine, Django Channels, Redis

---

## Quick Start

### 1. Start Infrastructure
```bash
docker-compose up -d
```

### 2. Backend
```powershell
# Windows
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py runserver
```
```bash
# Mac / Linux
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py runserver
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:3000

---

## Running Tests

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm run test
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks/` | List tasks (filter: `?task_type=daily|custom`) |
| POST | `/api/tasks/` | Create task |
| PATCH | `/api/tasks/:id/` | Update task |
| DELETE | `/api/tasks/:id/` | Delete task |

### WebSocket
Connect to `ws://localhost:8000/ws/tasks/` to receive real-time events:
- `task_created` — new task added
- `task_updated` — task modified
- `task_deleted` — task removed

---

## Task Schema

```json
{
  "title": "Morning meditation",
  "description": "10 minutes",
  "task_type": "daily | custom",
  "custom_days": ["Monday", "Wednesday"],
  "completed": false
}
```

## Project Structure

```
productive-todo/
├── frontend/
│   ├── src/
│   │   ├── components/     # TaskItem, TaskModal, FilterBar
│   │   ├── hooks/          # useTasks, useWebSocket
│   │   ├── tests/          # Vitest + RTL tests
│   │   ├── api.js
│   │   └── App.jsx
│   ├── package.json
│   └── vitest.config.js
├── backend/
│   ├── config/             # Django settings, urls, asgi
│   ├── tasks/              # Models, views, serializers, consumers
│   ├── tests/              # pytest tests
│   ├── manage.py
│   ├── pytest.ini
│   └── requirements.txt
├── docker-compose.yml
└── .env
```
