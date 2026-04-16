from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RevenueAnalyticsViewSet

router = DefaultRouter()
router.register(r'revenue', RevenueAnalyticsViewSet, basename='revenue-analytics')

urlpatterns = [
    path('api/', include(router.urls)),
]
