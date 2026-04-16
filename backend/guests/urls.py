from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'guests', views.GuestViewSet)

app_name = 'guests'

urlpatterns = [
    path('', include(router.urls)),
] 