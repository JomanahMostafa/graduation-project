from django.db import models
from django.core.validators import EmailValidator
from core.models import TenantAwareModel


class Guest(TenantAwareModel):
    """Hotel guest model"""
    
    TITLE_CHOICES = [
        ('mr', 'Mr.'),
        ('mrs', 'Mrs.'),
        ('ms', 'Ms.'),
        ('dr', 'Dr.'),
        ('prof', 'Prof.'),
    ]
    
    title = models.CharField(max_length=10, choices=TITLE_CHOICES, blank=True)
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    email = models.EmailField(
        validators=[EmailValidator()],
        unique=True,
        blank=True,
        null=True,
        help_text="Guest email address"
    )
    phone = models.CharField(
        max_length=20, 
        unique=True,
        help_text="Contact phone number"
    )
    nationality = models.CharField(max_length=50, blank=True, null=True, help_text="Guest nationality")
    passport_id = models.CharField(
        max_length=50, 
        unique=True,
        help_text="Passport or ID number"
    )
    date_of_birth = models.DateField(blank=True, null=True)
    address = models.TextField(blank=True, null=True, help_text="Guest address")
    city = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, help_text="Guest country")
    postal_code = models.CharField(max_length=20, blank=True, null=True)
    notes = models.TextField(blank=True, help_text="Additional notes about guest")
    emergency_contact_name = models.CharField(max_length=100, blank=True)
    emergency_contact_phone = models.CharField(max_length=20, blank=True)
    preferences = models.TextField(
        blank=True,
        help_text="Guest preferences (JSON format)"
    )
    is_vip = models.BooleanField(default=False, help_text="VIP guest status")
    is_blacklisted = models.BooleanField(default=False, help_text="Blacklisted guest")
    # created_at / updated_at inherited from TenantAwareModel

    def __str__(self):
        return f"{self.first_name} {self.last_name}"
    
    @property
    def full_name(self):
        """Return guest's full name with title"""
        title = f"{self.get_title_display()} " if self.title else ""
        return f"{title}{self.first_name} {self.last_name}".strip()
    
    @property
    def display_name(self):
        """Return display name for guest"""
        return f"{self.first_name} {self.last_name}"
    
    class Meta:
        db_table = 'guests_guest'
        verbose_name = 'Guest'
        verbose_name_plural = 'Guests'
        ordering = ['last_name', 'first_name']
        indexes = [
            models.Index(fields=['tenant', 'is_vip'], name='guests_tenant_vip_idx'),
            models.Index(fields=['tenant', 'is_blacklisted'], name='guests_tenant_blacklist_idx'),
        ]
