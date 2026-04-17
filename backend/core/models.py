"""
Abstract base models for multi-tenant data isolation.
Every model that stores hotel data must inherit from TenantAwareModel.
"""
import uuid
from django.db import models


class TenantAwareManager(models.Manager):
    """Custom manager that filters by tenant automatically."""

    def for_tenant(self, tenant):
        return self.get_queryset().filter(tenant=tenant)


class TenantAwareModel(models.Model):
    """
    Abstract base model that every multi-tenant model must inherit from.

    Adds:
      - tenant  : ForeignKey to tenants.Tenant (hotel isolation)
      - created_at / updated_at : automatic timestamps

    Usage:
        class MyModel(TenantAwareModel):
            ...
    """
    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='%(app_label)s_%(class)s_set',
        null=True,      # nullable so existing rows survive migration
        blank=True,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = TenantAwareManager()

    class Meta:
        abstract = True
