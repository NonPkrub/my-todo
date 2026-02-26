import pytest
import json
from unittest.mock import MagicMock, AsyncMock
from tasks.consumers import TaskConsumer


@pytest.mark.asyncio
async def test_connect():
    c = TaskConsumer()
    c.channel_name  = 'test'
    c.channel_layer = MagicMock()
    c.channel_layer.group_add = AsyncMock()
    c.accept = AsyncMock()
    await c.connect()
    c.accept.assert_called_once()

@pytest.mark.asyncio
async def test_disconnect():
    c = TaskConsumer()
    c.channel_name  = 'test'
    c.channel_layer = MagicMock()
    c.channel_layer.group_discard = AsyncMock()
    await c.disconnect(1000)
    c.channel_layer.group_discard.assert_called_once()

@pytest.mark.asyncio
async def test_task_event():
    c = TaskConsumer()
    c.send = AsyncMock()
    event = {'data': {'type':'task_created','task':{'id':'1'}}}
    await c.task_event(event)
    c.send.assert_called_once_with(text_data=json.dumps(event['data']))
