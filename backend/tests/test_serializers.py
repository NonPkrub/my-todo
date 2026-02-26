import pytest
from tasks.serializers import TaskSerializer

def test_valid_daily():
    ser = TaskSerializer(data={'title':'Test','task_type':'daily'})
    assert ser.is_valid(), ser.errors

def test_valid_custom():
    ser = TaskSerializer(data={'title':'Test','task_type':'custom','custom_days':['Monday']})
    assert ser.is_valid(), ser.errors

def test_invalid_custom_no_days():
    ser = TaskSerializer(data={'title':'Test','task_type':'custom','custom_days':[]})
    assert not ser.is_valid()

def test_missing_title():
    ser = TaskSerializer(data={'task_type':'daily'})
    assert not ser.is_valid()

def test_invalid_task_type():
    ser = TaskSerializer(data={'title':'Test','task_type':'weekly'})
    assert not ser.is_valid()

def test_priority_default():
    ser = TaskSerializer(data={'title':'Test','task_type':'daily'})
    assert ser.is_valid()
    assert ser.validated_data['priority'] == 'medium'

def test_priority_high():
    ser = TaskSerializer(data={'title':'Test','task_type':'daily','priority':'high'})
    assert ser.is_valid()

def test_invalid_priority():
    ser = TaskSerializer(data={'title':'Test','task_type':'daily','priority':'urgent'})
    assert not ser.is_valid()

def test_duration_default():
    ser = TaskSerializer(data={'title':'Test','task_type':'daily'})
    assert ser.is_valid()
    assert ser.validated_data['duration_min'] == 30

def test_duration_15():
    ser = TaskSerializer(data={'title':'Test','task_type':'daily','duration_min':15})
    assert ser.is_valid()

def test_invalid_duration():
    ser = TaskSerializer(data={'title':'Test','task_type':'daily','duration_min':45})
    assert not ser.is_valid()
