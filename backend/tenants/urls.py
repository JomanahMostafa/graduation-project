from django.urls import path
from . import views

app_name = 'tenants'

urlpatterns = [
    path('plans/', views.PlanListView.as_view(), name='plan_list'),
    path('hotel/', views.TenantDetailView.as_view(), name='hotel_detail'),
    path('subscription/', views.SubscriptionDetailView.as_view(), name='subscription_detail'),
    path('register/', views.register_hotel, name='register_hotel'),
    path('webhooks/stripe/', views.stripe_webhook, name='stripe_webhook'),
    
    # Marketing Website API Endpoints
    path('marketing/home/', views.marketing_home, name='marketing_home'),
    path('marketing/services/', views.marketing_services, name='marketing_services'),
    path('marketing/contact/', views.marketing_contact, name='marketing_contact'),
    path('marketing/lead/', views.marketing_lead, name='marketing_lead'),
    path('marketing/packages/', views.PackageListView.as_view(), name='package_list'),

]
