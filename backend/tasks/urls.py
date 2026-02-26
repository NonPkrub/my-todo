from django.urls import path
from .views import (
    TaskListCreateView, TaskDetailView,
    TaskCompleteView, TaskFocusView,
    TodayView, WeeklyInsightView,
)

urlpatterns = [
    path('tasks/',                   TaskListCreateView.as_view()),
    path('tasks/today/',             TodayView.as_view()),
    path('tasks/<str:pk>/',          TaskDetailView.as_view()),
    path('tasks/<str:pk>/complete/', TaskCompleteView.as_view()),
    path('tasks/<str:pk>/focus/',    TaskFocusView.as_view()),
    path('insights/weekly/',         WeeklyInsightView.as_view()),
]
