"""
Stripe webhook handler and subscription utilities.
All Stripe API calls must happen here — never in views directly.
"""
import logging
import stripe
from django.conf import settings

logger = logging.getLogger(__name__)

stripe.api_key = settings.STRIPE_SECRET_KEY


def create_stripe_customer(tenant):
    """Create a Stripe customer for a new tenant."""
    try:
        customer = stripe.Customer.create(
            email=tenant.email,
            name=tenant.name,
            metadata={'tenant_id': str(tenant.id), 'slug': tenant.slug},
        )
        tenant.stripe_customer_id = customer.id
        tenant.save(update_fields=['stripe_customer_id'])
        return customer
    except stripe.error.StripeError:
        logger.exception('Failed to create Stripe customer for tenant %s', tenant.id)
        raise


def handle_subscription_updated(data):
    """Update local Subscription when Stripe fires customer.subscription.updated."""
    from .models import Subscription

    stripe_sub_id = data['id']
    try:
        sub = Subscription.objects.get(stripe_subscription_id=stripe_sub_id)
        sub.status = data['status']
        sub.save(update_fields=['status', 'updated_at'])
    except Subscription.DoesNotExist:
        logger.warning('Received webhook for unknown subscription %s', stripe_sub_id)


def handle_subscription_deleted(data):
    """Cancel local Subscription when Stripe fires customer.subscription.deleted."""
    from .models import Subscription

    stripe_sub_id = data['id']
    try:
        sub = Subscription.objects.get(stripe_subscription_id=stripe_sub_id)
        sub.status = 'canceled'
        sub.save(update_fields=['status', 'updated_at'])
    except Subscription.DoesNotExist:
        logger.warning('Received webhook for unknown subscription %s', stripe_sub_id)
