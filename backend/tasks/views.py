from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from datetime import date, datetime, timezone, timedelta
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiExample
from .models import Task
from .serializers import TaskSerializer


# ── Helpers ────────────────────────────────────────────────────────────

def broadcast(event_type, task_data):
    layer = get_channel_layer()
    if layer:
        async_to_sync(layer.group_send)(
            'tasks',
            {'type': 'task_event', 'data': {'type': event_type, 'task': task_data}}
        )


PRIORITY_ORDER = {'high': 0, 'medium': 1, 'low': 2}


def sort_tasks(tasks):
    return sorted(tasks, key=lambda t: (
        not t.get('is_focus', False),
        PRIORITY_ORDER.get(t.get('priority', 'medium'), 1),
        t.get('duration_min', 30),
    ))


# ── CRUD ───────────────────────────────────────────────────────────────

class TaskListCreateView(APIView):

    @extend_schema(
        summary='ดึง tasks ทั้งหมด',
        parameters=[
            OpenApiParameter('task_type', str, description='กรอง: daily หรือ custom', required=False)
        ],
        responses={200: TaskSerializer(many=True)},
    )
    def get(self, request):
        qs = Task.objects.all()
        task_type = request.query_params.get('task_type')
        if task_type in ('daily', 'custom'):
            qs = qs.filter(task_type=task_type)
        return Response(sort_tasks([t.to_dict() for t in qs]))

    @extend_schema(
        summary='สร้าง task ใหม่',
        request=TaskSerializer,
        responses={201: TaskSerializer},
        examples=[
            OpenApiExample('Daily task', value={
                'title': 'ออกกำลังกาย', 'task_type': 'daily',
                'priority': 'high', 'duration_min': 30
            }),
            OpenApiExample('Custom task', value={
                'title': 'ประชุมทีม', 'task_type': 'custom',
                'custom_days': ['Monday', 'Wednesday'],
                'priority': 'medium', 'duration_min': 60
            }),
        ]
    )
    def post(self, request):
        ser = TaskSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
        task = Task(**ser.validated_data)
        task.save()
        data = task.to_dict()
        broadcast('task_created', data)
        return Response(data, status=status.HTTP_201_CREATED)


class TaskDetailView(APIView):

    def get_object(self, pk):
        try:
            return Task.objects.get(id=pk)
        except Exception:
            return None

    @extend_schema(
        summary='แก้ไข task',
        request=TaskSerializer,
        responses={200: TaskSerializer, 404: None},
    )
    def patch(self, request, pk):
        task = self.get_object(pk)
        if not task:
            return Response({'error': 'Not found'}, status=404)
        ser = TaskSerializer(data=request.data, partial=True)
        if not ser.is_valid():
            return Response(ser.errors, status=400)
        for k, v in ser.validated_data.items():
            setattr(task, k, v)
        task.save()
        data = task.to_dict()
        broadcast('task_updated', data)
        return Response(data)

    @extend_schema(
        summary='ลบ task',
        responses={204: None, 404: None},
    )
    def delete(self, request, pk):
        task = self.get_object(pk)
        if not task:
            return Response({'error': 'Not found'}, status=404)
        data = task.to_dict()
        task.delete()
        broadcast('task_deleted', data)
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Complete ───────────────────────────────────────────────────────────

class TaskCompleteView(APIView):

    @extend_schema(
        summary='Mark เสร็จ / ยกเลิก (streak คำนวณอัตโนมัติ)',
        request={'application/json': {'type': 'object', 'properties': {
            'undo': {'type': 'boolean', 'description': 'true = ยกเลิกการทำ'}
        }}},
        responses={200: TaskSerializer, 404: None},
    )
    def patch(self, request, pk):
        try:
            task = Task.objects.get(id=pk)
        except Exception:
            return Response({'error': 'Not found'}, status=404)
        if request.data.get('undo'):
            task.uncomplete_today()
        else:
            task.complete_today()
        data = task.to_dict()
        broadcast('task_updated', data)
        return Response(data)


# ── Focus ──────────────────────────────────────────────────────────────

class TaskFocusView(APIView):

    @extend_schema(
        summary='Toggle โฟกัส (สูงสุด 3 รายการต่อวัน)',
        responses={200: TaskSerializer, 400: None, 404: None},
    )
    def patch(self, request, pk):
        try:
            task = Task.objects.get(id=pk)
        except Exception:
            return Response({'error': 'Not found'}, status=404)
        if not task.is_focus and Task.objects.filter(is_focus=True).count() >= 3:
            return Response({'error': 'สามารถโฟกัสได้สูงสุด 3 รายการต่อวัน'}, status=400)
        task.is_focus = not task.is_focus
        task.save()
        data = task.to_dict()
        broadcast('task_updated', data)
        return Response(data)


# ── Today ──────────────────────────────────────────────────────────────

class TodayView(APIView):

    @extend_schema(
        summary='งานวันนี้ — focus + routines + suggested',
        responses={200: {
            'type': 'object',
            'properties': {
                'focus':     {'type': 'array'},
                'routines':  {'type': 'array'},
                'suggested': {'type': 'array', 'description': 'auto-suggest ถ้ายังไม่ได้ pin'},
                'date':      {'type': 'string', 'example': '2026-02-20'},
            }
        }},
    )
    def get(self, request):
        all_tasks   = Task.objects.all()
        today_tasks = [t for t in all_tasks if t.is_due_today()]
        focus       = [t.to_dict() for t in today_tasks if t.is_focus]
        routines    = sort_tasks([t.to_dict() for t in today_tasks if not t.is_focus])
        suggested   = [] if focus else sort_tasks([t.to_dict() for t in today_tasks])[:3]
        return Response({
            'focus':     focus,
            'routines':  routines,
            'suggested': suggested,
            'date':      date.today().isoformat(),
        })


# ── Weekly Insight ─────────────────────────────────────────────────────

class WeeklyInsightView(APIView):

    @extend_schema(
        summary='สถิติ 7 วันย้อนหลัง — dot calendar data',
        responses={200: {
            'type': 'object',
            'properties': {
                'week':        {'type': 'array', 'items': {'type': 'string'}, 'example': ['2026-02-14','2026-02-20']},
                'tasks':       {'type': 'array', 'description': 'per-task streak + done_days'},
                'daily_rate':  {'type': 'object', 'description': '% completion ต่อวัน'},
                'weekly_pct':  {'type': 'integer', 'example': 71},
                'best_streak': {'type': 'integer', 'example': 7},
                'total_done':  {'type': 'integer'},
            }
        }},
    )
    def get(self, request):
        today     = date.today()
        week      = [(today - timedelta(days=i)).isoformat() for i in range(6, -1, -1)]
        all_tasks = list(Task.objects.all())

        tasks_data = []
        for t in all_tasks:
            done7 = t.done_dates_last_7()
            tasks_data.append({
                'id':        str(t.id),
                'title':     t.title,
                'priority':  t.priority,
                'streak':    t.streak,
                'done_days': [d for d in week if d in done7],
            })

        daily_rate = {}
        for day in week:
            if not all_tasks:
                daily_rate[day] = 0
                continue
            done_count = sum(1 for t in all_tasks if day in t.done_dates_last_7())
            daily_rate[day] = round(done_count / len(all_tasks) * 100)

        total_possible = len(all_tasks) * 7
        total_done     = sum(len(t.done_dates_last_7()) for t in all_tasks)
        weekly_pct     = round(total_done / total_possible * 100) if total_possible else 0
        best_streak    = max((t.streak for t in all_tasks), default=0)

        return Response({
            'week':        week,
            'tasks':       tasks_data,
            'daily_rate':  daily_rate,
            'weekly_pct':  weekly_pct,
            'best_streak': best_streak,
            'total_done':  total_done,
        })
