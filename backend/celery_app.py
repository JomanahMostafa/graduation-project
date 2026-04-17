"""
Celery application configuration for the PMS project.

Beat schedule:
  - auto_update_booking_statuses  every 30 minutes
  - flag_overdue_tasks            every 1 hour
  - daily_cleanup                 every day at midnight
"""
import os
from celery import Celery
from celery.schedules import crontab

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings.development')

app = Celery('pms')

# Read config from Django settings, CELERY_ namespace
app.config_from_object('django.conf:settings', namespace='CELERY')

# Auto-discover tasks from all installed apps
app.autodiscover_tasks()

app.conf.beat_schedule = {
    'auto-update-booking-statuses': {
        'task': 'bookings.tasks.auto_update_booking_statuses',
        'schedule': crontab(minute='*/30'),
    },
    'flag-overdue-housekeeping-tasks': {
        'task': 'housekeeping.tasks.flag_overdue_tasks',
        'schedule': crontab(minute=0),
    },
    'daily-cleanup': {
        'task': 'core.tasks.daily_cleanup',
        'schedule': crontab(hour=0, minute=0),
    },
}
app.conf.timezone = 'UTC'
