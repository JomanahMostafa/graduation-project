from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    """
    Custom user model with role-based access and multi-tenant support.
    Extends AbstractUser (keeps username, first_name, last_name, date_joined etc.)
    and adds the fields required by the SSAS PMS specification.
    """

    ROLE_CHOICES = [
        ('owner', 'Hotel Owner'),
        ('manager', 'Manager'),
        ('receptionist', 'Receptionist'),
        ('housekeeping', 'Housekeeping Staff'),
        ('admin', 'Administrator'),
    ]

    # ── Core identity ──────────────────────────────────────────────────────────
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='receptionist')
    phone = models.CharField(max_length=20, blank=True, null=True)

    # ── Multi-tenancy ──────────────────────────────────────────────────────────
    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='users',
        db_index=True,
    )

    # ── Ownership & permissions ────────────────────────────────────────────────
    is_owner = models.BooleanField(
        default=False,
        help_text='Designates this user as the hotel owner with full access.',
    )
    permissions = models.JSONField(
        default=dict,
        blank=True,
        help_text=(
            'Granular per-module permissions, e.g. '
            '{"bookings": {"create": true, "cancel": false}, "invoices": {"view": true}}'
        ),
    )

    # ── Timestamps ────────────────────────────────────────────────────────────
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.role})"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    class Meta:
        db_table = 'users_customuser'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        indexes = [
            models.Index(fields=['tenant', 'role'], name='users_tenant_role_idx'),
        ]
