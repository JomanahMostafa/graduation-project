from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from core.models import TenantAwareModel


class Room(TenantAwareModel):
    """Hotel room model"""
    
    ROOM_TYPES = [
        ('single', 'Single Room'),
        ('double', 'Double Room'),
        ('triple', 'Triple Room'),
        ('suite', 'Suite'),
        ('family', 'Family Room'),
        ('deluxe', 'Deluxe Room'),
        ('presidential', 'Presidential Suite'),
    ]
    
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('occupied', 'Occupied'),
        ('cleaning', 'Under Cleaning'),
        ('maintenance', 'Under Maintenance'),
        ('out_of_order', 'Out of Order'),
    ]
    
    number = models.CharField(max_length=10, unique=True, help_text="Room number")
    type = models.CharField(max_length=20, choices=ROOM_TYPES, default='single')
    floor = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(50)],
        help_text="Floor number"
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Price per night in USD"
    )
    capacity = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        help_text="Maximum number of guests"
    )
    amenities = models.TextField(
        blank=True,
        help_text="Room amenities (JSON format or comma-separated)"
    )
    image = models.ImageField(
        upload_to='rooms/', 
        blank=True, 
        null=True,
        help_text="Room image"
    )
    description = models.TextField(blank=True, help_text="Room description")
    size_sqm = models.PositiveIntegerField(
        blank=True, 
        null=True,
        help_text="Room size in square meters"
    )
    has_balcony = models.BooleanField(default=False)
    has_sea_view = models.BooleanField(default=False)
    wifi_available = models.BooleanField(default=True)
    ac_available = models.BooleanField(default=True)
    # created_at / updated_at inherited from TenantAwareModel

    def __str__(self):
        return f"Room {self.number} ({self.get_type_display()})"
    
    @property
    def is_available(self):
        return self.status == 'available'
    
    @property
    def amenities_list(self):
        """Return amenities as a list"""
        if self.amenities:
            return [amenity.strip() for amenity in self.amenities.split(',')]
        return []
    
    class Meta:
        db_table = 'rooms_room'
        verbose_name = 'Room'
        verbose_name_plural = 'Rooms'
        ordering = ['number']
        indexes = [
            models.Index(fields=['tenant', 'status'], name='rooms_tenant_status_idx'),
        ]
