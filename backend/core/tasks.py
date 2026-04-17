"""Periodic maintenance tasks for the core app."""
import logging
from celery import shared_task

logger = logging.getLogger(__name__)


@shared_task(name='core.tasks.daily_cleanup')
def daily_cleanup():
    """
    Nightly maintenance: clear expired blacklisted JWT tokens.
    Runs daily at midnight via Celery Beat.
    """
    try:
        from rest_framework_simplejwt.token_blacklist.models import OutstandingToken
        from django.utils import timezone

        deleted_count, _ = OutstandingToken.objects.filter(
            expires_at__lt=timezone.now()
        ).delete()

        logger.info('daily_cleanup: removed %d expired JWT tokens', deleted_count)
        return {'deleted_tokens': deleted_count}
    except Exception:
        logger.exception('daily_cleanup task failed')
        raise
