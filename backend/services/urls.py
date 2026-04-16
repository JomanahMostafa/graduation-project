from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'services', views.ServiceViewSet)
router.register(r'service-items', views.ServiceItemViewSet)
router.register(r'booking-services', views.BookingServiceViewSet)

app_name = 'services'

urlpatterns = [
    path('', include(router.urls)),
] 