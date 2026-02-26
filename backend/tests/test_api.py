import pytest
from unittest.mock import patch


@pytest.fixture
def api_client():
    from rest_framework.test import APIClient
    return APIClient()


@pytest.fixture
def sample_task():
    from tasks.models import Task
    task = Task(title='Test Task', description='desc', task_type='custom', custom_days=['monday'])
    task.save()
    return task


@patch('tasks.views._broadcast')
def test_create_task(mock_broadcast, api_client):
    data = {'title': 'New Task', 'task_type': 'daily'}
    response = api_client.post('/api/tasks/', data, format='json')
    assert response.status_code == 201
    assert response.data['title'] == 'New Task'
    mock_broadcast.assert_called_once_with('created', response.wsgi_request._task if hasattr(response.wsgi_request, '_task') else mock_broadcast.call_args[0][1])


@patch('tasks.views._broadcast')
def test_create_task_validates_required_fields(mock_broadcast, api_client):
    response = api_client.post('/api/tasks/', {}, format='json')
    assert response.status_code == 400


@patch('tasks.views._broadcast')
def test_list_tasks(mock_broadcast, api_client, sample_task):
    response = api_client.get('/api/tasks/')
    assert response.status_code == 200
    assert len(response.data) >= 1


@patch('tasks.views._broadcast')
def test_filter_by_task_type(mock_broadcast, api_client, sample_task):
    response = api_client.get('/api/tasks/?task_type=custom')
    assert response.status_code == 200
    for t in response.data:
        assert t['task_type'] == 'custom'


@patch('tasks.views._broadcast')
def test_filter_by_completed(mock_broadcast, api_client, sample_task):
    response = api_client.get('/api/tasks/?completed=false')
    assert response.status_code == 200
    for t in response.data:
        assert t['completed'] is False


@patch('tasks.views._broadcast')
def test_update_task(mock_broadcast, api_client, sample_task):
    response = api_client.patch(
        f'/api/tasks/{sample_task.id}/',
        {'completed': True},
        format='json'
    )
    assert response.status_code == 200
    assert response.data['completed'] is True


@patch('tasks.views._broadcast')
def test_delete_task(mock_broadcast, api_client, sample_task):
    task_id = str(sample_task.id)
    response = api_client.delete(f'/api/tasks/{task_id}/')
    assert response.status_code == 204
    get_response = api_client.get(f'/api/tasks/{task_id}/')
    assert get_response.status_code == 404


def test_get_nonexistent_task(api_client):
    response = api_client.get('/api/tasks/000000000000000000000000/')
    assert response.status_code == 404
