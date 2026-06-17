"""
URL configuration for core project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenVerifyView,
)
from users.views import current_user, CustomTokenObtainPairView
from rest_framework_simplejwt.views import TokenBlacklistView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView

urlpatterns = [
    # Admin
    path('admin/', admin.site.urls),

    # API Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    
    # JWT Authentication
    path('api/auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('api/auth/logout/', TokenBlacklistView.as_view(), name='token_blacklist'),
    path('api/auth/me/', current_user, name='current_user'),
    # Legacy aliases kept for backward compatibility
    path('api/auth/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair_legacy'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh_legacy'),
    path('api/auth/user/', current_user, name='current_user_legacy'),
    
    # API endpoints
    path('api/', include('tenants.urls')),
    path('api/', include('dashboardapi.urls')),
    path('api/', include('calendarapp.urls')),
    path('api/', include('rooms.urls')),
    path('api/', include('bookings.urls')),
    path('api/', include('guests.urls')),
    path('api/', include('services.urls')),
    path('api/', include('invoices.urls')),
    path('api/', include('housekeeping.urls')),
    path('api/', include('users.urls')),
    path('api/', include('chatbot.urls')),
    path('', include('analytics.urls')),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
