from django.urls import path
from . import views

app_name = 'calendarapp'

urlpatterns = [
    path('calendar/feed/', views.calendar_feed, name='calendar_feed'),
    path('calendar/timeline/', views.room_timeline, name='room_timeline'),
] 