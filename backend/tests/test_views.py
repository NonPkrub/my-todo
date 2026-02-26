import pytest
import json
from unittest.mock import MagicMock, patch
from django.test import RequestFactory
from tasks.views import (
    TaskListCreateView, TaskDetailView,
    TaskCompleteView, TaskFocusView,
    TodayView, WeeklyInsightView,
)


@pytest.fixture
def factory():
    return RequestFactory()


def mock_task(overrides={}):
    base = {
        'id':'abc','title':'Test','description':'','task_type':'daily',
        'custom_days':[],'completed':False,'created_at':None,
        'priority':'medium','duration_min':30,'is_focus':False,
        'streak':0,'last_done_at':None,'is_due_today':True,'done_dates':[],
    }
    base.update(overrides)
    t = MagicMock()
    for k, v in base.items(): setattr(t, k, v)
    t.to_dict.return_value = dict(base)
    t.is_due_today.return_value = base['is_due_today']
    t.done_dates_last_7.return_value = set()
    return t


# ── List / Create ──────────────────────────────────────────────────────

@patch('tasks.views.broadcast')
@patch('tasks.views.Task')
def test_list(MockTask, _, factory):
    MockTask.objects.all.return_value = [mock_task()]
    assert TaskListCreateView.as_view()(factory.get('/api/tasks/')).status_code == 200

@patch('tasks.views.broadcast')
@patch('tasks.views.Task')
def test_create(MockTask, _, factory):
    t = mock_task(); MockTask.return_value = t
    body = json.dumps({'title':'T','task_type':'daily'})
    assert TaskListCreateView.as_view()(factory.post('/api/tasks/',body,content_type='application/json')).status_code == 201

@patch('tasks.views.broadcast')
@patch('tasks.views.Task')
def test_create_invalid(MockTask, _, factory):
    body = json.dumps({'task_type':'daily'})
    assert TaskListCreateView.as_view()(factory.post('/api/tasks/',body,content_type='application/json')).status_code == 400

# ── Detail ─────────────────────────────────────────────────────────────

@patch('tasks.views.broadcast')
@patch('tasks.views.Task')
def test_patch(MockTask, _, factory):
    MockTask.objects.get.return_value = mock_task()
    body = json.dumps({'completed':True})
    assert TaskDetailView.as_view()(factory.patch('/api/tasks/abc/',body,content_type='application/json'),pk='abc').status_code == 200

@patch('tasks.views.broadcast')
@patch('tasks.views.Task')
def test_delete(MockTask, _, factory):
    MockTask.objects.get.return_value = mock_task()
    assert TaskDetailView.as_view()(factory.delete('/api/tasks/abc/'),pk='abc').status_code == 204

@patch('tasks.views.Task')
def test_delete_not_found(MockTask, factory):
    MockTask.objects.get.side_effect = Exception()
    assert TaskDetailView.as_view()(factory.delete('/api/tasks/xxx/'),pk='xxx').status_code == 404

# ── Complete ───────────────────────────────────────────────────────────

@patch('tasks.views.broadcast')
@patch('tasks.views.Task')
def test_complete(MockTask, _, factory):
    t = mock_task(); MockTask.objects.get.return_value = t
    assert TaskCompleteView.as_view()(factory.patch('/api/tasks/abc/complete/'),pk='abc').status_code == 200
    t.complete_today.assert_called_once()

@patch('tasks.views.broadcast')
@patch('tasks.views.Task')
def test_uncomplete(MockTask, _, factory):
    t = mock_task({'completed':True}); MockTask.objects.get.return_value = t
    body = json.dumps({'undo':True})
    assert TaskCompleteView.as_view()(factory.patch('/api/tasks/abc/complete/',body,content_type='application/json'),pk='abc').status_code == 200
    t.uncomplete_today.assert_called_once()

# ── Focus ──────────────────────────────────────────────────────────────

@patch('tasks.views.broadcast')
@patch('tasks.views.Task')
def test_focus_on(MockTask, _, factory):
    t = mock_task({'is_focus':False}); MockTask.objects.get.return_value = t
    MockTask.objects.filter.return_value.count.return_value = 1
    assert TaskFocusView.as_view()(factory.patch('/api/tasks/abc/focus/'),pk='abc').status_code == 200

@patch('tasks.views.broadcast')
@patch('tasks.views.Task')
def test_focus_max(MockTask, _, factory):
    t = mock_task({'is_focus':False}); MockTask.objects.get.return_value = t
    MockTask.objects.filter.return_value.count.return_value = 3
    assert TaskFocusView.as_view()(factory.patch('/api/tasks/abc/focus/'),pk='abc').status_code == 400

# ── Today ──────────────────────────────────────────────────────────────

@patch('tasks.views.Task')
def test_today(MockTask, factory):
    MockTask.objects.all.return_value = [mock_task({'is_focus':True}), mock_task()]
    res = TodayView.as_view()(factory.get('/api/tasks/today/'))
    assert res.status_code == 200
    for key in ['focus','routines','suggested','date']:
        assert key in res.data

# ── Weekly Insight ─────────────────────────────────────────────────────

@patch('tasks.views.Task')
def test_weekly(MockTask, factory):
    MockTask.objects.all.return_value = [mock_task({'streak':5})]
    res = WeeklyInsightView.as_view()(factory.get('/api/insights/weekly/'))
    assert res.status_code == 200
    for key in ['week','tasks','daily_rate','weekly_pct','best_streak']:
        assert key in res.data
    assert len(res.data['week']) == 7

@patch('tasks.views.Task')
def test_weekly_empty(MockTask, factory):
    MockTask.objects.all.return_value = []
    res = WeeklyInsightView.as_view()(factory.get('/api/insights/weekly/'))
    assert res.data['weekly_pct'] == 0
    assert res.data['best_streak'] == 0
