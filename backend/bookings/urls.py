from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'bookings', views.BookingViewSet)

app_name = 'bookings'

urlpatterns = [
    path('', include(router.urls)),
    # Public booking creation endpoint
    path('public/bookings/', views.public_create_booking, name='public_create_booking'),
] 