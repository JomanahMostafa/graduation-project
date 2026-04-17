from django.urls import path
from . import views

app_name = 'tenants'

urlpatterns = [
    path('plans/', views.PlanListView.as_view(), name='plan_list'),
    path('hotel/', views.TenantDetailView.as_view(), name='hotel_detail'),
    path('subscription/', views.SubscriptionDetailView.as_view(), name='subscription_detail'),
    path('register/', views.register_hotel, name='register_hotel'),
    path('webhooks/stripe/', views.stripe_webhook, name='stripe_webhook'),
]
