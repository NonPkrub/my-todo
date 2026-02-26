from mongoengine import Document, StringField, BooleanField, DateTimeField, ListField, IntField
from datetime import datetime, timezone, date, timedelta

TASK_TYPES = ('daily', 'custom')
WEEKDAYS   = ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')
PRIORITIES = ('high', 'medium', 'low')
DURATIONS  = (15, 30, 60)


class Task(Document):
    # ── Core ──────────────────────────────────────────────────────────
    title       = StringField(required=True, max_length=200)
    description = StringField(default='')
    task_type   = StringField(required=True, choices=TASK_TYPES, default='daily')
    custom_days = ListField(StringField(choices=WEEKDAYS), default=list)
    completed   = BooleanField(default=False)
    created_at  = DateTimeField(default=lambda: datetime.now(timezone.utc))

    # ── Productivity ──────────────────────────────────────────────────
    priority     = StringField(choices=PRIORITIES, default='medium')
    duration_min = IntField(default=30)
    is_focus     = BooleanField(default=False)
    streak       = IntField(default=0)
    last_done_at = DateTimeField(null=True)

    # ── History (last 30 days) ─────────────────────────────────────────
    done_dates = ListField(DateTimeField(), default=list)

    meta = {'collection': 'tasks', 'ordering': ['-is_focus', 'priority', '-created_at']}

    # ── Methods ───────────────────────────────────────────────────────

    @staticmethod
    def _to_aware(dt):
        """Convert naive datetime to UTC-aware — handles MongoDB naive datetimes."""
        if dt is None:
            return None
        if hasattr(dt, 'tzinfo') and dt.tzinfo is not None:
            return dt
        return dt.replace(tzinfo=timezone.utc)

    def complete_today(self):
        now   = datetime.now(timezone.utc)
        today = now.date()

        if self.last_done_at:
            last_aware = self._to_aware(self.last_done_at)
            last = last_aware.date()
            if last == today:
                return
            elif last == today - timedelta(days=1):
                self.streak += 1
            else:
                self.streak = 1
        else:
            self.streak = 1

        self.completed    = True
        self.last_done_at = now
        self.done_dates.append(now)
        if len(self.done_dates) > 30:
            self.done_dates = self.done_dates[-30:]
        self.save()

    def uncomplete_today(self):
        today = datetime.now(timezone.utc).date()
        self.done_dates = [
            d for d in self.done_dates
            if self._to_aware(d).date() != today
        ]
        self.completed    = False
        self.last_done_at = self.done_dates[-1] if self.done_dates else None
        self.streak       = max(0, self.streak - 1)
        self.save()

    def is_due_today(self):
        if self.task_type == 'daily':
            return True
        return date.today().strftime('%A') in (self.custom_days or [])

    def done_dates_last_7(self):
        cutoff = datetime.now(timezone.utc) - timedelta(days=7)
        return {
            self._to_aware(d).date().isoformat()
            for d in self.done_dates
            if self._to_aware(d) >= cutoff
        }

    def to_dict(self):
        return {
            'id':           str(self.id),
            'title':        self.title,
            'description':  self.description,
            'task_type':    self.task_type,
            'custom_days':  self.custom_days,
            'completed':    self.is_completed_today(),
            'created_at':   self.created_at.isoformat() if self.created_at else None,
            'priority':     self.priority,
            'duration_min': self.duration_min,
            'is_focus':     self.is_focus,
            'streak':       self.streak,
            'last_done_at': self._to_aware(self.last_done_at).isoformat() if self.last_done_at else None,
            'is_due_today': self.is_due_today(),
            'done_dates':   sorted(self.done_dates_last_7()),
        }

    def is_completed_today(self):
        if not self.last_done_at:
            return False
        return self._to_aware(self.last_done_at).date() == date.today()