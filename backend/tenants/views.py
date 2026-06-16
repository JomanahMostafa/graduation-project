import logging
from django.utils.text import slugify
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
import os
import json
from .models import Plan, Tenant, Subscription, ContactMessage, Lead, Package
from .serializers import (
    PlanSerializer, TenantSerializer, TenantRegistrationSerializer,
    SubscriptionSerializer, ContactMessageSerializer, LeadSerializer,
    PackageSerializer,
)

logger = logging.getLogger(__name__)


class PlanListView(generics.ListAPIView):
    """Public list of available subscription plans."""
    queryset = Plan.objects.filter(is_active=True)
    serializer_class = PlanSerializer
    permission_classes = [AllowAny]


class PackageListView(generics.ListAPIView):
    """Public list of available subscription packages."""
    queryset = Package.objects.filter(is_active=True)
    serializer_class = PackageSerializer
    permission_classes = [AllowAny]
    pagination_class = None


class TenantDetailView(generics.RetrieveUpdateAPIView):
    """Retrieve or update the current user's hotel profile."""
    serializer_class = TenantSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.tenant


class SubscriptionDetailView(generics.RetrieveAPIView):
    """Current subscription details."""
    serializer_class = SubscriptionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.tenant.subscription


@api_view(['POST'])
@permission_classes([AllowAny])
def register_hotel(request):
    """
    Hotel owner sign-up endpoint.
    Creates Tenant + Subscription + owner CustomUser in one transaction.
    """
    serializer = TenantRegistrationSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    from django.db import transaction
    from users.models import CustomUser

    try:
        with transaction.atomic():
            # 1. Create tenant
            slug_base = slugify(data['hotel_name'])
            slug = slug_base
            counter = 1
            while Tenant.objects.filter(slug=slug).exists():
                slug = f"{slug_base}-{counter}"
                counter += 1

            tenant = Tenant.objects.create(
                name=data['hotel_name'],
                slug=slug,
                email=data['hotel_email'],
                phone=data.get('hotel_phone', ''),
                city=data.get('hotel_city', ''),
                country=data.get('hotel_country', ''),
            )

            # 2. Attach subscription
            plan = Plan.objects.filter(name=data['plan_name'], is_active=True).first()
            if not plan:
                plan = Plan.objects.filter(is_active=True).first()

            if plan:
                Subscription.objects.create(tenant=tenant, plan=plan)

            # 3. Create owner user
            owner = CustomUser.objects.create_user(
                username=data['owner_email'],
                email=data['owner_email'],
                first_name=data['owner_first_name'],
                last_name=data['owner_last_name'],
                password=data['owner_password'],
                tenant=tenant,
                is_owner=True,
                role='owner',
            )

            return Response(
                {'message': 'Hotel registered successfully', 'tenant_id': str(tenant.id)},
                status=status.HTTP_201_CREATED,
            )
    except Exception:
        logger.exception('register_hotel failed')
        return Response(
            {'error': 'Registration failed. Please try again.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def stripe_webhook(request):
    """Handle Stripe payment event webhooks."""
    import stripe
    stripe.api_key = settings.STRIPE_SECRET_KEY
    payload = request.body
    sig_header = request.META.get('HTTP_STRIPE_SIGNATURE', '')
    webhook_secret = settings.STRIPE_WEBHOOK_SECRET

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, webhook_secret)
    except (ValueError, stripe.error.SignatureVerificationError) as exc:
        logger.warning('Invalid Stripe webhook: %s', exc)
        return HttpResponse(status=400)

    from .stripe_utils import handle_subscription_updated, handle_subscription_deleted

    if event['type'] == 'customer.subscription.updated':
        handle_subscription_updated(event['data']['object'])
    elif event['type'] == 'customer.subscription.deleted':
        handle_subscription_deleted(event['data']['object'])
    else:
        logger.debug('Unhandled Stripe event type: %s', event['type'])

    return HttpResponse(status=200)


@api_view(['GET'])
@permission_classes([AllowAny])
def marketing_home(request):
    """Serve home page data based on locale (en/ar)"""
    locale = request.query_params.get('locale', 'en')
    if locale == 'ar':
        file_path = os.path.join(settings.BASE_DIR, 'tenants', 'data', 'home_data_ar.json')
    else:
        file_path = os.path.join(settings.BASE_DIR, 'tenants', 'data', 'home_data.json')
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return Response(data)
    except Exception as e:
        logger.exception('marketing_home failed')
        return Response({'error': f'Failed to load data: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def marketing_services(request):
    """Serve You-Inn PMS marketing services/features list"""
    file_path = os.path.join(settings.BASE_DIR, 'tenants', 'data', 'services_data.json')
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return Response(data)
    except Exception as e:
        logger.exception('marketing_services failed')
        return Response({'error': f'Failed to load data: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def marketing_contact(request):
    """Receive and save contact form message"""
    serializer = ContactMessageSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        msg = serializer.save()
        return Response({
            'message': 'Message received. We\'ll get back to you within 24 hours.',
            'id': msg.id
        }, status=status.HTTP_201_CREATED)
    except Exception as e:
        logger.exception('marketing_contact failed')
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def marketing_lead(request):
    """Receive and save lead/demo request"""
    # Accept fields with camelCase from frontend, map to snake_case for DB if needed, or handle directly
    data = {
        'full_name': request.data.get('fullName'),
        'email': request.data.get('email'),
        'hotel_name': request.data.get('hotelName'),
        'hotel_size': request.data.get('hotelSize'),
        'country': request.data.get('country'),
        'message': request.data.get('message', '')
    }
    serializer = LeadSerializer(data=data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    try:
        lead = serializer.save()
        return Response({
            'message': 'Demo request received.',
            'id': lead.id
        }, status=status.HTTP_201_CREATED)
    except Exception as e:
        logger.exception('marketing_lead failed')
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

