from django.core.management.base import BaseCommand
from django.utils import timezone
from bookings.models import Booking


class Command(BaseCommand):
    help = 'Automatically update booking statuses based on check-in/out dates and times'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be updated without making changes',
        )

    def handle(self, *args, **options):
        self.stdout.write(
            self.style.SUCCESS(f'Starting automatic booking status update at {timezone.now()}')
        )
        
        if options['dry_run']:
            self.stdout.write('DRY RUN MODE - No changes will be made')
        
        # Get all bookings that might need status updates
        bookings_to_check = Booking.objects.filter(
            status__in=['confirmed', 'checked_in']
        ).select_related('guest', 'room')
        
        updated_count = 0
        now = timezone.now()
        today = now.date()
        current_time = now.time()
        
        for booking in bookings_to_check:
            old_status = booking.status
            updated = False
            
            # Check for check-in status update
            if (booking.status == 'confirmed' and booking.check_in == today):
                checkin_time = (booking.check_in_time.time() if booking.check_in_time 
                                else timezone.datetime.strptime('15:00', '%H:%M').time())
                if current_time >= checkin_time:
                    if not options['dry_run']:
                        booking.status = 'checked_in'
                        booking.actual_check_in = now
                        booking.save(update_fields=['status', 'actual_check_in'])
                    updated = True
                    self.stdout.write(
                        f'{"[DRY RUN] " if options["dry_run"] else ""}Updated booking {booking.booking_reference} '
                        f'({booking.guest.first_name} {booking.guest.last_name}) from {old_status} to checked_in'
                    )
            
            # Check for check-out status update
            elif (booking.status == 'checked_in' and booking.check_out == today):
                checkout_time = (booking.check_out_time.time() if booking.check_out_time 
                                 else timezone.datetime.strptime('11:00', '%H:%M').time())
                if current_time >= checkout_time:
                    if not options['dry_run']:
                        booking.status = 'checked_out'
                        booking.actual_check_out = now
                        booking.save(update_fields=['status', 'actual_check_out'])
                    updated = True
                    self.stdout.write(
                        f'{"[DRY RUN] " if options["dry_run"] else ""}Updated booking {booking.booking_reference} '
                        f'({booking.guest.first_name} {booking.guest.last_name}) from {old_status} to checked_out'
                    )
            
            if updated:
                updated_count += 1
        
        if updated_count == 0:
            self.stdout.write('No bookings needed status updates')
        else:
            self.stdout.write(
                self.style.SUCCESS(
                    f'{"[DRY RUN] Would have updated" if options["dry_run"] else "Successfully updated"} '
                    f'{updated_count} booking(s)'
                )
            )
        
        self.stdout.write(
            self.style.SUCCESS(f'Automatic booking status update completed at {timezone.now()}')
        ) 