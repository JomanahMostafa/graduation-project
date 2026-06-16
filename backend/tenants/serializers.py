from rest_framework import serializers
from .models import Plan, Tenant, Subscription, ContactMessage, Lead, Package



class PlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plan
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = '__all__'
        read_only_fields = ('id', 'slug', 'stripe_customer_id', 'created_at', 'updated_at')


class TenantRegistrationSerializer(serializers.Serializer):
    """Used during hotel owner sign-up."""
    hotel_name = serializers.CharField(max_length=200)
    hotel_email = serializers.EmailField()
    hotel_phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    hotel_city = serializers.CharField(max_length=100, required=False, allow_blank=True)
    hotel_country = serializers.CharField(max_length=100, required=False, allow_blank=True)
    plan_name = serializers.ChoiceField(choices=['basic', 'pro', 'enterprise'], default='basic')
    # Owner user details
    owner_first_name = serializers.CharField(max_length=50)
    owner_last_name = serializers.CharField(max_length=50)
    owner_email = serializers.EmailField()
    owner_password = serializers.CharField(min_length=8, write_only=True)


class SubscriptionSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source='plan.display_name', read_only=True)
    tenant_name = serializers.CharField(source='tenant.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    is_active = serializers.ReadOnlyField()

    class Meta:
        model = Subscription
        fields = '__all__'
        read_only_fields = (
            'id', 'tenant', 'stripe_subscription_id', 'stripe_payment_method_id',
            'trial_start', 'created_at', 'updated_at',
        )


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = '__all__'


class LeadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = '__all__'


class PackageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Package
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


