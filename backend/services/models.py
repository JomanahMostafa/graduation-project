from django.db import models
from django.core.validators import MinValueValidator


class Service(models.Model):
    """Hotel service model - menu-style service items"""
    
    SERVICE_TYPES = [
        ('one_time', 'One-time Service'),
        ('recurring', 'Recurring Service'),
        ('daily', 'Daily Service'),
        ('hourly', 'Hourly Service'),
    ]
    
    CATEGORY_CHOICES = [
        ('room_service', 'Room Service'),
        ('laundry', 'Laundry'),
        ('spa', 'Spa & Wellness'),
        ('transport', 'Transportation'),
        ('dining', 'Dining'),
        ('business', 'Business Services'),
        ('entertainment', 'Entertainment'),
        ('other', 'Other'),
    ]
    
    name = models.CharField(max_length=100, help_text="Service name")
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    type = models.CharField(max_length=20, choices=SERVICE_TYPES, default='one_time')
    price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Service price"
    )
    description = models.TextField(blank=True, help_text="Service description")
    is_active = models.BooleanField(default=True, help_text="Service availability")
    is_taxable = models.BooleanField(default=True, help_text="Subject to tax on checkout")
    duration_minutes = models.PositiveIntegerField(
        blank=True, 
        null=True,
        help_text="Service duration in minutes"
    )
    max_quantity = models.PositiveIntegerField(
        blank=True, 
        null=True,
        help_text="Maximum quantity per booking"
    )
    requires_booking = models.BooleanField(
        default=False,
        help_text="Service requires advance booking"
    )
    available_24h = models.BooleanField(
        default=False,
        help_text="Available 24 hours"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.name} (${self.price})"
    
    class Meta:
        db_table = 'services_service'
        verbose_name = 'Service'
        verbose_name_plural = 'Services'
        ordering = ['category', 'name']


class BookingService(models.Model):
    """Service items added to specific bookings"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='booking_services')
    booking = models.ForeignKey('bookings.Booking', on_delete=models.CASCADE, related_name='booking_services')
    quantity = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
        help_text="Quantity of service"
    )
    unit_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Price per unit at time of booking"
    )
    total_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Total price (quantity * unit_price)"
    )
    tax_amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=0,
        help_text="Tax amount calculated on checkout"
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    scheduled_datetime = models.DateTimeField(
        blank=True, 
        null=True,
        help_text="Scheduled service time"
    )
    completed_datetime = models.DateTimeField(
        blank=True, 
        null=True,
        help_text="Service completion time"
    )
    notes = models.TextField(blank=True, help_text="Service notes")
    assigned_to = models.ForeignKey(
        'users.CustomUser',
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='assigned_services',
        help_text="Staff member assigned to service"
    )
    added_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def save(self, *args, **kwargs):
        """Override save to calculate total_price"""
        self.total_price = self.quantity * self.unit_price
        super().save(*args, **kwargs)
    
    def calculate_tax(self, tax_rate):
        """Calculate tax amount based on tax rate"""
        if self.service.is_taxable:
            self.tax_amount = (self.total_price * tax_rate) / 100
        else:
            self.tax_amount = 0
        self.save()
    
    def __str__(self):
        return f"{self.service.name} x{self.quantity} for {self.booking}"
    
    class Meta:
        db_table = 'services_bookingservice'
        verbose_name = 'Booking Service'
        verbose_name_plural = 'Booking Services'
        ordering = ['-added_at']


# Keep the old ServiceItem model for backward compatibility if needed
class ServiceItem(models.Model):
    """Service item attached to a booking - DEPRECATED, use BookingService instead"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='service_items')
    booking = models.ForeignKey('bookings.Booking', on_delete=models.CASCADE, related_name='service_items')
    quantity = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
        help_text="Quantity of service"
    )
    unit_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Price per unit at time of booking"
    )
    total_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Total price (quantity * unit_price)"
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    scheduled_datetime = models.DateTimeField(
        blank=True, 
        null=True,
        help_text="Scheduled service time"
    )
    completed_datetime = models.DateTimeField(
        blank=True, 
        null=True,
        help_text="Service completion time"
    )
    notes = models.TextField(blank=True, help_text="Service notes")
    assigned_to = models.ForeignKey(
        'users.CustomUser',
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='assigned_services_old',
        help_text="Staff member assigned to service"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def save(self, *args, **kwargs):
        """Override save to calculate total_price"""
        self.total_price = self.quantity * self.unit_price
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.service.name} x{self.quantity} for {self.booking}"
    
    class Meta:
        db_table = 'services_serviceitem'
        verbose_name = 'Service Item'
        verbose_name_plural = 'Service Items'
        ordering = ['-created_at']
