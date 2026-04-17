"""
Celery tasks for the housekeeping app.

Scheduled tasks (via celery_app.py beat schedule):
  - flag_overdue_tasks  every hour
"""
import logging
from celery import shared_task
from django.utils import timezone

logger = logging.getLogger(__name__)


@shared_task(name='housekeeping.tasks.flag_overdue_tasks', bind=True, max_retries=3)
def flag_overdue_tasks(self):
    """
    Flag housekeeping tasks whose due_date has passed and are still pending/assigned.
    Runs every hour via Celery Beat.
    """
    from .models import Task

    now = timezone.now()
    overdue_statuses = ('pending', 'assigned', 'in_progress')

    try:
        updated = Task.objects.filter(
            status__in=overdue_statuses,
            due_date__lt=now,
        ).update(priority='urgent')
    except Exception as exc:
        logger.exception('flag_overdue_tasks failed')
        raise self.retry(exc=exc, countdown=120)

    logger.info('flag_overdue_tasks: %d tasks escalated to urgent priority', updated)
    return {'escalated': updated}
