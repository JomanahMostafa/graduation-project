import logging
from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone
from datetime import timedelta, time as dt_time
from django.contrib.auth import get_user_model
from decimal import Decimal
import uuid
from core.models import TenantAwareModel

logger = logging.getLogger(__name__)


def generate_booking_reference():
    """Format: BKG-YYYYMMDD-XXXX (random 4-char suffix)."""
    today = timezone.now().strftime('%Y%m%d')
    suffix = uuid.uuid4().hex[:4].upper()
    return f"BKG-{today}-{suffix}"


class Booking(TenantAwareModel):
    """Hotel booking model"""
    
    SOURCE_CHOICES = [
        ('website', 'Hotel Website'),
        ('booking_com', 'Booking.com'),
        ('expedia', 'Expedia'),
        ('agoda', 'Agoda'),
        ('airbnb', 'Airbnb'),
        ('phone', 'Phone Booking'),
        ('walk_in', 'Walk-in'),
        ('corporate', 'Corporate'),
        ('travel_agent', 'Travel Agent'),
        ('pms', 'PMS System'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending Confirmation'),
        ('confirmed', 'Confirmed'),
        ('checked_in', 'Checked In'),
        ('checked_out', 'Checked Out'),
        ('cancelled', 'Cancelled'),
        ('no_show', 'No Show'),
    ]
    
    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Payment Pending'),
        ('partial', 'Partially Paid'),
        ('paid', 'Fully Paid'),
        ('refunded', 'Refunded'),
        ('failed', 'Payment Failed'),
    ]
    
    # Relationships
    room = models.ForeignKey('rooms.Room', on_delete=models.CASCADE, related_name='bookings')
    guest = models.ForeignKey('guests.Guest', on_delete=models.CASCADE, related_name='bookings')
    created_by = models.ForeignKey(
        'users.CustomUser',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_bookings',
        help_text="Staff member who created the booking"
    )
    
    # Booking details
    booking_reference = models.CharField(
        max_length=20, 
        unique=True,
        help_text="Unique booking reference number"
    )
    check_in = models.DateField(help_text="Check-in date")
    check_out = models.DateField(help_text="Check-out date")
    num_adults = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
        help_text="Number of adult guests"
    )
    num_children = models.PositiveIntegerField(
        default=0,
        help_text="Number of children"
    )
    
    # Pricing
    room_rate = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Room rate per night at time of booking"
    )
    total_room_cost = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Total cost for room (nights * rate)"
    )
    service_charges = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=0,
        help_text="Total service charges"
    )
    tax_amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=0,
        help_text="Tax amount"
    )
    discount_amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=0,
        help_text="Discount amount"
    )
    total_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Final total price"
    )
    
    # Status and source
    source = models.CharField(max_length=20, choices=SOURCE_CHOICES, default='website')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')
    
    # Additional information
    special_requests = models.TextField(blank=True, help_text="Guest special requests")
    notes = models.TextField(blank=True, help_text="Internal booking notes")
    
    # Timestamps
    # Scheduled times (intended check-in/out window)
    check_in_time = models.DateTimeField(blank=True, null=True)
    check_out_time = models.DateTimeField(blank=True, null=True)
    # Actual times (when guest actually checked in/out)
    actual_check_in = models.DateTimeField(blank=True, null=True)
    actual_check_out = models.DateTimeField(blank=True, null=True)
    cancelled_at = models.DateTimeField(blank=True, null=True)
    # created_at / updated_at inherited from TenantAwareModel

    def save(self, *args, **kwargs):
        """Override save to generate booking reference and calculate totals"""
        if not self.booking_reference:
                self.booking_reference = generate_booking_reference()
        
        # Calculate nights and total room cost
        if self.check_in and self.check_out:
            if (self.room_rate is None or self.room_rate == 0) and self.room:
                self.room_rate = self.room.price
            nights = (self.check_out - self.check_in).days
            # Default to at least 1 night for pricing if checked in/out same day
            nights = max(1, nights)
            self.total_room_cost = nights * (self.room_rate or Decimal("0.00"))
        
        # Calculate service charges from invoice items and services
        self.service_charges = self.calculate_total_service_charges()
        
        # Calculate total price
        self.total_price = (
            self.total_room_cost + 
            self.service_charges + 
            self.tax_amount - 
            self.discount_amount
        )
        
        super().save(*args, **kwargs)
    
    def calculate_total_service_charges(self):
        """Calculate total service charges from invoice items and services"""
        total = Decimal('0.00')
        
        # Only calculate if booking has been saved (has a primary key)
        if not self.pk:
            return total
        
        # Add invoice items
        if hasattr(self, 'invoice_items'):
            total += sum(
                item.total_price for item in self.invoice_items.all()
            )
        
        # Add booking services
        if hasattr(self, 'booking_services'):
            total += sum(
                service.total_price for service in self.booking_services.all()
            )
        
        # Add legacy service items for backward compatibility
        if hasattr(self, 'service_items'):
            total += sum(
                item.total_price for item in self.service_items.all()
            )
        
        return total
    
    def generate_booking_reference(self):
        """Delegate to module-level function; kept for backward compat."""
        return generate_booking_reference()

    @property
    def nights(self):
        """Calculate number of nights"""
        if self.check_in and self.check_out:
            return (self.check_out - self.check_in).days
        return 0
    
    @property
    def is_current(self):
        """Check if booking is currently active"""
        today = timezone.now().date()
        return (
            self.status == 'checked_in' and
            self.check_in <= today <= self.check_out
        )
    
    @property
    def can_check_in(self):
        """Check if guest can check in"""
        now = timezone.now()
        today = now.date()
        scheduled_time = self.check_in_time.time() if self.check_in_time else dt_time(15, 0)
        # Allow check-in any day between check_in and check_out (inclusive of check_in,
        # and up to but not beyond check_out day). On the exact check-in day, enforce
        # scheduled check-in time; after that day, allow any time.
        within_stay = (self.check_in <= today <= self.check_out)
        time_ok = (today > self.check_in) or (now.time() >= scheduled_time)
        return (
            self.status == 'confirmed'
            and within_stay
            and time_ok
            and self.payment_status in ['paid', 'partial']
        )
    
    @property
    def can_check_out(self):
        """Check if guest can check out"""
        now = timezone.now()
        today = now.date()
        scheduled_time = self.check_out_time.time() if self.check_out_time else dt_time(11, 0)
        return (
            self.status == 'checked_in'
            and today == self.check_out
            and now.time() >= scheduled_time
        )
    
    def __str__(self):
        return f"Booking {self.booking_reference} - {self.guest.display_name} - Room {self.room.number}"
    
    class Meta:
        db_table = 'bookings_booking'
        verbose_name = 'Booking'
        verbose_name_plural = 'Bookings'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['tenant', 'status'], name='bookings_tenant_status_idx'),
            models.Index(fields=['tenant', 'check_in'], name='bookings_tenant_checkin_idx'),
            models.Index(fields=['tenant', 'room'], name='bookings_tenant_room_idx'),
        ]
        
        # Ensure no overlapping bookings for the same room
        constraints = [
            models.CheckConstraint(
                check=models.Q(check_out__gt=models.F('check_in')),
                name='check_out_after_check_in'
            )
        ]

    def auto_update_status(self):
        """Auto-update booking status based on current date/time"""
        now = timezone.now()
        today = now.date()
        current_time = now.time()
        
        # If booking is confirmed and check-in date has arrived
        if (self.status == 'confirmed' and self.check_in <= today <= self.check_out):
            # Past the check-in day or at/after scheduled time on the check-in day
            checkin_time = (self.check_in_time.time() if self.check_in_time else timezone.datetime.strptime('15:00', '%H:%M').time())
            if (today > self.check_in) or (today == self.check_in and current_time >= checkin_time):
                self.status = 'checked_in'
                self.actual_check_in = now
                self.save(update_fields=['status', 'actual_check_in'])
                return True
        
        # If booking is checked in and it's the check-out day
        if (self.status == 'checked_in' and self.check_out == today):
            # Check if it's past check-out time (default 11 AM if not specified)
            checkout_time = (self.check_out_time.time() if self.check_out_time else timezone.datetime.strptime('11:00', '%H:%M').time())
            if current_time >= checkout_time:
                self.status = 'checked_out'
                self.actual_check_out = now
                self.save(update_fields=['status', 'actual_check_out'])
                return True
        
        return False
    
    @classmethod
    def auto_update_all_statuses(cls):
        """Update all booking statuses automatically"""
        updated_count = 0
        # Get bookings that might need status updates
        bookings_to_check = cls.objects.filter(
            status__in=['confirmed', 'checked_in']
        )
        
        for booking in bookings_to_check:
            if booking.auto_update_status():
                updated_count += 1
        
        return updated_count
