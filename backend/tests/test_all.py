import pytest
import json
from unittest.mock import patch, AsyncMock
from django.test import RequestFactory
from mongoengine import ValidationError

from tasks.models import Task
from tasks.serializers import TaskSerializer
from tasks.views import TaskListCreateView, TaskDetailView
from tasks.consumers import TaskConsumer, broadcast_task_event


# ──────────────────────────────────────────
# Fixtures
# ──────────────────────────────────────────

@pytest.fixture(autouse=True)
def clean_tasks():
    Task.drop_collection()
    yield
    Task.drop_collection()


@pytest.fixture
def factory():
    return RequestFactory()


def make_task(**kwargs):
    defaults = dict(title='Test Task', task_type='daily')
    defaults.update(kwargs)
    t = Task(**defaults)
    t.save()
    return t


# ──────────────────────────────────────────
# Model Tests
# ──────────────────────────────────────────

class TestTaskModel:
    def test_create_daily_task(self):
        task = Task(title='Morning routine', task_type='daily')
        task.save()
        assert task.id is not None
        assert task.completed is False
        assert task.task_type == 'daily'

    def test_daily_clears_custom_days(self):
        task = Task(title='x', task_type='daily', custom_days=['Monday'])
        task.clean()
        assert task.custom_days == []

    def test_custom_task_valid_days(self):
        task = Task(title='x', task_type='custom', custom_days=['Monday', 'Friday'])
        task.clean()  # should not raise

    def test_custom_task_invalid_day(self):
        task = Task(title='x', task_type='custom', custom_days=['Funday'])
        with pytest.raises(ValidationError):
            task.clean()

    def test_to_dict(self):
        task = make_task(title='Buy groceries', description='milk, eggs')
        d = task.to_dict()
        assert d['title'] == 'Buy groceries'
        assert d['description'] == 'milk, eggs'
        assert 'id' in d
        assert 'created_at' in d


# ──────────────────────────────────────────
# API Tests
# ──────────────────────────────────────────

@pytest.mark.django_db
class TestTaskListCreateView:
    def _post(self, factory, data):
        import json
        request = factory.post(
            '/api/tasks/',
            data=json.dumps(data),
            content_type='application/json'
        )
        return TaskListCreateView.as_view()(request)

    def _get(self, factory, params=''):
        request = factory.get(f'/api/tasks/{params}')
        return TaskListCreateView.as_view()(request)

    def test_create_task(self, factory):
        resp = self._post(factory, {'title': 'Hello', 'task_type': 'daily'})
        assert resp.status_code == 201
        assert resp.data['title'] == 'Hello'

    def test_create_task_missing_title(self, factory):
        resp = self._post(factory, {'task_type': 'daily'})
        assert resp.status_code == 400

    def test_list_tasks(self, factory):
        make_task(title='A')
        make_task(title='B')
        resp = self._get(factory)
        assert resp.status_code == 200
        assert len(resp.data) == 2

    def test_filter_by_task_type(self, factory):
        make_task(title='daily', task_type='daily')
        make_task(title='custom', task_type='custom', custom_days=['Monday'])
        resp = self._get(factory, '?task_type=daily')
        assert resp.status_code == 200
        assert all(t['task_type'] == 'daily' for t in resp.data)

    def test_filter_by_day(self, factory):
        make_task(title='mon', task_type='custom', custom_days=['Monday'])
        make_task(title='tue', task_type='custom', custom_days=['Tuesday'])
        resp = self._get(factory, '?day=Monday')
        assert resp.status_code == 200
        assert len(resp.data) == 1
        assert resp.data[0]['title'] == 'mon'


@pytest.mark.django_db
class TestTaskDetailView:
    def _put(self, factory, pk, data):
        request = factory.put(
            f'/api/tasks/{pk}/',
            data=json.dumps(data),
            content_type='application/json'
        )
        return TaskDetailView.as_view()(request, pk=pk)

    def _delete(self, factory, pk):
        request = factory.delete(f'/api/tasks/{pk}/')
        return TaskDetailView.as_view()(request, pk=pk)

    def _get(self, factory, pk):
        request = factory.get(f'/api/tasks/{pk}/')
        return TaskDetailView.as_view()(request, pk=pk)

    def test_get_task(self, factory):
        task = make_task(title='Get me')
        resp = self._get(factory, str(task.id))
        assert resp.status_code == 200
        assert resp.data['title'] == 'Get me'

    def test_get_not_found(self, factory):
        resp = self._get(factory, '000000000000000000000000')
        assert resp.status_code == 404

    def test_update_task(self, factory):
        task = make_task(title='Old title')
        resp = self._put(factory, str(task.id), {'title': 'New title', 'task_type': 'daily'})
        assert resp.status_code == 200
        assert resp.data['title'] == 'New title'

    def test_toggle_completed(self, factory):
        task = make_task(title='Toggle me')
        resp = self._put(factory, str(task.id), {'completed': True, 'title': 'Toggle me', 'task_type': 'daily'})
        assert resp.status_code == 200
        assert resp.data['completed'] is True

    def test_delete_task(self, factory):
        task = make_task(title='Delete me')
        resp = self._delete(factory, str(task.id))
        assert resp.status_code == 204
        assert Task.objects.count() == 0

    def test_delete_not_found(self, factory):
        resp = self._delete(factory, '000000000000000000000000')
        assert resp.status_code == 404


# ──────────────────────────────────────────
# WebSocket Consumer Tests
# ──────────────────────────────────────────

@pytest.mark.asyncio
class TestTaskConsumer:
    async def test_connect_joins_group(self):
        from channels.testing import WebsocketCommunicator
        from channels.layers import get_channel_layer
        from config.settings_test import CHANNEL_LAYERS
        from channels.layers import channel_layers
        
        consumer = TaskConsumer()
        consumer.channel_layer = AsyncMock()
        consumer.channel_name = 'test.channel'
        consumer.accept = AsyncMock()

        await consumer.connect()
        consumer.channel_layer.group_add.assert_called_once_with('tasks', 'test.channel')
        consumer.accept.assert_called_once()

    async def test_disconnect_leaves_group(self):
        consumer = TaskConsumer()
        consumer.channel_layer = AsyncMock()
        consumer.channel_name = 'test.channel'

        await consumer.disconnect(1000)
        consumer.channel_layer.group_discard.assert_called_once_with('tasks', 'test.channel')

    async def test_task_event_sends_message(self):
        consumer = TaskConsumer()
        consumer.send = AsyncMock()

        await consumer.task_event({
            'event_type': 'task.created',
            'task': {'id': '123', 'title': 'Test'},
        })

        consumer.send.assert_called_once()
        sent = json.loads(consumer.send.call_args[1]['text_data'])
        assert sent['type'] == 'task.created'
        assert sent['task']['id'] == '123'


# ──────────────────────────────────────────
# Serializer Tests
# ──────────────────────────────────────────

class TestTaskSerializer:
    def test_valid_daily(self):
        s = TaskSerializer(data={'title': 'Morning', 'task_type': 'daily'})
        assert s.is_valid(), s.errors

    def test_valid_custom(self):
        s = TaskSerializer(data={'title': 'Gym', 'task_type': 'custom', 'custom_days': ['Monday']})
        assert s.is_valid(), s.errors

    def test_invalid_day(self):
        s = TaskSerializer(data={'title': 'x', 'task_type': 'custom', 'custom_days': ['Funday']})
        assert not s.is_valid()

    def test_invalid_task_type(self):
        s = TaskSerializer(data={'title': 'x', 'task_type': 'weekly'})
        assert not s.is_valid()
