"""
Celery tasks for the bookings app.

Scheduled tasks (via celery_app.py beat schedule):
  - auto_update_booking_statuses  every 30 minutes
  - send_booking_confirmation     triggered on booking creation
"""
import logging
from celery import shared_task
from django.utils import timezone
from django.db import transaction

logger = logging.getLogger(__name__)


@shared_task(name='bookings.tasks.auto_update_booking_statuses', bind=True, max_retries=3)
def auto_update_booking_statuses(self):
    """
    Auto-transition booking statuses based on current date/time.
    Runs every 30 minutes via Celery Beat.
    """
    from .models import Booking

    now = timezone.now()
    today = now.date()
    updated_checkins = 0
    updated_checkouts = 0

    try:
        with transaction.atomic():
            for booking in Booking.objects.filter(status='confirmed', check_in__lte=today):
                checkin_time = (
                    booking.check_in_time.time()
                    if booking.check_in_time
                    else timezone.datetime.strptime('15:00', '%H:%M').time()
                )
                if today > booking.check_in or now.time() >= checkin_time:
                    booking.status = 'checked_in'
                    booking.actual_check_in = now
                    booking.save(update_fields=['status', 'actual_check_in', 'updated_at'])
                    updated_checkins += 1

            for booking in Booking.objects.filter(status='checked_in', check_out__lte=today):
                checkout_time = (
                    booking.check_out_time.time()
                    if booking.check_out_time
                    else timezone.datetime.strptime('11:00', '%H:%M').time()
                )
                if today > booking.check_out or now.time() >= checkout_time:
                    booking.status = 'checked_out'
                    booking.actual_check_out = now
                    booking.save(update_fields=['status', 'actual_check_out', 'updated_at'])
                    _create_checkout_cleaning_task(booking)
                    updated_checkouts += 1

    except Exception as exc:
        logger.exception('auto_update_booking_statuses failed')
        raise self.retry(exc=exc, countdown=60)

    logger.info(
        'auto_update_booking_statuses: checked_in=%d checked_out=%d',
        updated_checkins, updated_checkouts,
    )
    return {'checkins': updated_checkins, 'checkouts': updated_checkouts}


def _create_checkout_cleaning_task(booking):
    """Create a high-priority cleaning task after guest checkout."""
    try:
        from housekeeping.models import Task
        Task.objects.create(
            tenant=booking.tenant,
            title=f"Post-checkout clean — Room {booking.room.number}",
            type='cleaning',
            priority='high',
            room=booking.room,
            booking=booking,
            due_date=timezone.now() + timezone.timedelta(hours=2),
            estimated_duration=60,
            description=f"Post-checkout cleaning for {booking.guest.full_name}",
        )
    except Exception:
        logger.exception(
            '_create_checkout_cleaning_task failed for booking %s', booking.pk
        )


@shared_task(name='bookings.tasks.send_booking_confirmation', bind=True, max_retries=3)
def send_booking_confirmation(self, booking_id):
    """Send booking confirmation email asynchronously."""
    from .models import Booking
    from django.core.mail import send_mail
    from django.conf import settings

    try:
        booking = Booking.objects.select_related('guest', 'room').get(pk=booking_id)
    except Booking.DoesNotExist:
        logger.warning('send_booking_confirmation: booking %s not found', booking_id)
        return

    try:
        guest_email = booking.guest.email
        if not guest_email:
            return
        send_mail(
            subject=f'Booking Confirmed — {booking.booking_reference}',
            message=(
                f"Dear {booking.guest.full_name},\n\n"
                f"Your booking has been confirmed.\n"
                f"Reference: {booking.booking_reference}\n"
                f"Room: {booking.room.number}\n"
                f"Check-in: {booking.check_in}\n"
                f"Check-out: {booking.check_out}\n\n"
                f"Thank you for choosing us!"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[guest_email],
            fail_silently=False,
        )
        logger.info('Confirmation sent for booking %s', booking.booking_reference)
    except Exception as exc:
        logger.exception('send_booking_confirmation failed for booking %s', booking_id)
        raise self.retry(exc=exc, countdown=120)
