import pytest
from unittest.mock import MagicMock
from datetime import datetime, timezone, timedelta, date


def test_task_fields_exist():
    from tasks.models import Task
    for field in ['title','description','task_type','custom_days','completed',
                  'priority','duration_min','is_focus','streak','last_done_at','done_dates']:
        assert hasattr(Task, field), f"Missing field: {field}"

def test_choices_defined():
    from tasks.models import TASK_TYPES, PRIORITIES, DURATIONS
    assert set(TASK_TYPES) == {'daily','custom'}
    assert set(PRIORITIES) == {'high','medium','low'}
    assert set(DURATIONS)  == {15, 30, 60}

def test_is_due_today_daily():
    from tasks.models import Task
    t = Task.__new__(Task)
    t.task_type   = 'daily'
    t.custom_days = []
    assert t.is_due_today() is True

def test_is_due_today_custom_match():
    from tasks.models import Task
    t = Task.__new__(Task)
    t.task_type   = 'custom'
    t.custom_days = [date.today().strftime('%A')]
    assert t.is_due_today() is True

def test_is_due_today_custom_no_match():
    from tasks.models import Task
    all_days   = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
    today_name = date.today().strftime('%A')
    others     = [d for d in all_days if d != today_name]
    t = Task.__new__(Task)
    t.task_type   = 'custom'
    t.custom_days = others[:1]
    assert t.is_due_today() is False

def test_done_dates_last_7_empty():
    from tasks.models import Task
    t = Task.__new__(Task)
    t.done_dates = []
    assert t.done_dates_last_7() == set()

def test_done_dates_last_7_recent():
    from tasks.models import Task
    t = Task.__new__(Task)
    now = datetime.now(timezone.utc)
    t.done_dates = [now - timedelta(days=1), now - timedelta(days=3)]
    assert len(t.done_dates_last_7()) == 2

def test_done_dates_last_7_excludes_old():
    from tasks.models import Task
    t = Task.__new__(Task)
    t.done_dates = [datetime.now(timezone.utc) - timedelta(days=10)]
    assert len(t.done_dates_last_7()) == 0

def test_to_dict_has_all_keys():
    from tasks.models import Task
    t = Task.__new__(Task)
    t.id = MagicMock(); t.id.__str__ = lambda s: 'abc'
    t.title = 'Test'; t.description = ''; t.task_type = 'daily'
    t.custom_days = []; t.completed = False; t.created_at = None
    t.priority = 'medium'; t.duration_min = 30; t.is_focus = False
    t.streak = 0; t.last_done_at = None; t.done_dates = []
    d = t.to_dict()
    for key in ['id','title','priority','duration_min','is_focus','streak','done_dates','is_due_today']:
        assert key in d, f"Missing key: {key}"
