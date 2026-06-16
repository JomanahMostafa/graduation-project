"""
Tenants module: Plan, Tenant, Subscription models.
Every hotel that subscribes to SSAS PMS is a Tenant.
"""
import uuid
from django.db import models


class Plan(models.Model):
    PLAN_TYPES = [
        ('basic', 'Basic'),
        ('pro', 'Professional'),
        ('enterprise', 'Enterprise'),
    ]

    name = models.CharField(max_length=50, choices=PLAN_TYPES, unique=True)
    display_name = models.CharField(max_length=100)
    monthly_price = models.DecimalField(max_digits=10, decimal_places=2)
    annual_price = models.DecimalField(max_digits=10, decimal_places=2)
    max_rooms = models.IntegerField(default=50)        # -1 = unlimited
    max_staff = models.IntegerField(default=10)        # -1 = unlimited
    stripe_monthly_price_id = models.CharField(max_length=100, blank=True)
    stripe_annual_price_id = models.CharField(max_length=100, blank=True)
    features = models.JSONField(default=dict)           # Feature flags
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.display_name

    class Meta:
        ordering = ['monthly_price']


class Tenant(models.Model):
    CURRENCY_CHOICES = [
        ('USD', 'US Dollar'),
        ('EUR', 'Euro'),
        ('EGP', 'Egyptian Pound'),
        ('GBP', 'British Pound'),
        ('SAR', 'Saudi Riyal'),
        ('AED', 'UAE Dirham'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)                  # Hotel name
    slug = models.SlugField(unique=True)                     # URL-safe identifier
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True)
    logo = models.ImageField(upload_to='hotel_logos/', blank=True, null=True)
    description = models.TextField(blank=True)

    # Hotel-specific operational settings
    check_in_time = models.TimeField(default='14:00')
    check_out_time = models.TimeField(default='12:00')
    currency = models.CharField(max_length=3, choices=CURRENCY_CHOICES, default='USD')
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    cancellation_policy = models.TextField(blank=True)

    # Stripe billing
    stripe_customer_id = models.CharField(max_length=100, blank=True)

    is_active = models.BooleanField(default=True)
    is_setup_complete = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['name']


class Subscription(models.Model):
    STATUS_CHOICES = [
        ('trialing', 'Trialing'),
        ('active', 'Active'),
        ('past_due', 'Past Due'),
        ('canceled', 'Canceled'),
        ('unpaid', 'Unpaid'),
    ]
    BILLING_PERIOD_CHOICES = [
        ('monthly', 'Monthly'),
        ('annual', 'Annual'),
    ]

    tenant = models.OneToOneField(
        Tenant, on_delete=models.CASCADE, related_name='subscription'
    )
    plan = models.ForeignKey(Plan, on_delete=models.PROTECT)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='trialing')
    billing_period = models.CharField(
        max_length=10, choices=BILLING_PERIOD_CHOICES, default='monthly'
    )

    stripe_subscription_id = models.CharField(max_length=100, blank=True)
    stripe_payment_method_id = models.CharField(max_length=100, blank=True)

    trial_start = models.DateTimeField(auto_now_add=True)
    trial_end = models.DateTimeField(null=True, blank=True)
    current_period_start = models.DateTimeField(null=True, blank=True)
    current_period_end = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.tenant.name} — {self.plan.display_name} ({self.status})"

    @property
    def is_active(self):
        return self.status in ('trialing', 'active')

    class Meta:
        ordering = ['-created_at']


class ContactMessage(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Message from {self.name} - {self.subject}"

    class Meta:
        ordering = ['-created_at']


class Lead(models.Model):
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    hotel_name = models.CharField(max_length=200)
    hotel_size = models.CharField(max_length=50)
    country = models.CharField(max_length=100)
    message = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Lead from {self.full_name} ({self.hotel_name})"

    class Meta:
        ordering = ['-created_at']


class Package(models.Model):
    name = models.CharField(max_length=100)
    name_ar = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True, default='')
    description_ar = models.TextField(blank=True, default='')
    min_rooms = models.IntegerField(default=0)
    max_rooms = models.IntegerField(default=30)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    price_annual = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    features_en = models.JSONField(default=list, blank=True)
    features_ar = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)
    is_highlight = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.min_rooms}-{self.max_rooms} rooms: ${self.price}/mo)"

    class Meta:
        ordering = ['price']

