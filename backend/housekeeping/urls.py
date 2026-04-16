from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'tasks', views.TaskViewSet)
router.register(r'housekeeping-users', views.HousekeepingUserViewSet)

app_name = 'housekeeping'

urlpatterns = [
    path('', include(router.urls)),
] 