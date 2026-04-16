from django.urls import path
from . import views

app_name = 'dashboardapi'

urlpatterns = [
    path('dashboard/', views.dashboard_stats, name='dashboard_stats'),
] 