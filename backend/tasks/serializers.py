from rest_framework import serializers

WEEKDAYS   = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
PRIORITIES = ['high','medium','low']
DURATIONS  = [15, 30, 60]


class TaskSerializer(serializers.Serializer):
    id          = serializers.CharField(read_only=True)
    title       = serializers.CharField(max_length=200)
    description = serializers.CharField(required=False, default='', allow_blank=True)
    task_type   = serializers.ChoiceField(choices=['daily','custom'])
    custom_days = serializers.ListField(
        child=serializers.ChoiceField(choices=WEEKDAYS),
        required=False, default=list
    )
    completed    = serializers.BooleanField(required=False, default=False)
    created_at   = serializers.DateTimeField(read_only=True)
    priority     = serializers.ChoiceField(choices=PRIORITIES, required=False, default='medium')
    duration_min = serializers.ChoiceField(choices=DURATIONS,  required=False, default=30)
    is_focus     = serializers.BooleanField(required=False, default=False)
    streak       = serializers.IntegerField(read_only=True)
    last_done_at = serializers.DateTimeField(read_only=True, required=False, allow_null=True)

    def validate(self, data):
        if data.get('task_type') == 'custom' and not data.get('custom_days'):
            raise serializers.ValidationError('custom_days required for custom task_type')
        return data
