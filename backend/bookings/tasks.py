from django.utils import timezone
from .models import Booking
import logging

logger = logging.getLogger(__name__)

# Optional Celery task - only if Celery is installed
try:
    from celery import shared_task
    
    @shared_task
    def auto_update_booking_statuses():
        """
        Celery task to automatically update booking statuses.
        This can be called periodically via cron or celery beat.
        """
        try:
            updated_count = Booking.auto_update_all_statuses()
            logger.info(f'Auto-updated {updated_count} booking statuses at {timezone.now()}')
            return {
                'success': True,
                'updated_count': updated_count,
                'timestamp': timezone.now().isoformat()
            }
        except Exception as e:
            logger.error(f'Error in auto_update_booking_statuses: {str(e)}')
            return {
                'success': False,
                'error': str(e),
                'timestamp': timezone.now().isoformat()
            }
except ImportError:
    # Celery not installed, skip the task decorator
    def auto_update_booking_statuses():
        return update_booking_statuses_sync()

def update_booking_statuses_sync():
    """
    Synchronous version for direct calling without Celery
    """
    try:
        updated_count = Booking.auto_update_all_statuses()
        print(f'Auto-updated {updated_count} booking statuses at {timezone.now()}')
        return updated_count
    except Exception as e:
        print(f'Error updating booking statuses: {str(e)}')
        return 0 