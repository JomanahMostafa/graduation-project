from django.shortcuts import render
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q, Count
from django.utils import timezone
from .models import Task, HousekeepingUser
from .serializers import (
    TaskSerializer, TaskListSerializer, 
    TaskCreateSerializer, TaskUpdateSerializer,
    TaskStatusUpdateSerializer,
    HousekeepingUserSerializer, HousekeepingUserListSerializer,
    HousekeepingUserCreateSerializer
)


class HousekeepingUserViewSet(viewsets.ModelViewSet):
    """ViewSet for managing housekeeping users"""
    queryset = HousekeepingUser.objects.all().select_related('user')
    permission_classes = []
    
    def get_serializer_class(self):
        if self.action == 'list':
            return HousekeepingUserListSerializer
        elif self.action == 'create':
            return HousekeepingUserCreateSerializer
        return HousekeepingUserSerializer
    
    def get_queryset(self):
        queryset = self.queryset
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by active status
        is_active = self.request.query_params.get('is_active', None)
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        
        # Filter available for tasks
        if self.request.query_params.get('available', None) == 'true':
            queryset = queryset.filter(
                is_active=True,
                status='available'
            )
        
        # Search by name or employee ID
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(user__first_name__icontains=search) |
                Q(user__last_name__icontains=search) |
                Q(employee_id__icontains=search)
            )
        
        return queryset.order_by('user__first_name', 'user__last_name')
    
    @action(detail=False, methods=['get'])
    def available_for_assignment(self, request):
        """Get housekeeping users available for task assignment"""
        available_users = self.get_queryset().filter(
            is_active=True,
            status='available'
        )
        
        # Further filter by those who can take more tasks
        available_list = []
        for user in available_users:
            if user.is_available_for_tasks:
                serializer = HousekeepingUserListSerializer(user)
                available_list.append(serializer.data)
        
        return Response(available_list)
    
    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update housekeeping user status"""
        housekeeping_user = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in dict(HousekeepingUser.STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        housekeeping_user.status = new_status
        housekeeping_user.save()
        
        serializer = self.get_serializer(housekeeping_user)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def tasks(self, request, pk=None):
        """Get tasks assigned to this housekeeping user"""
        housekeeping_user = self.get_object()
        tasks = Task.objects.filter(assigned_to=housekeeping_user).order_by('due_date')
        
        # Optional status filtering
        status_filter = request.query_params.get('status', None)
        if status_filter:
            tasks = tasks.filter(status=status_filter)
        
        from .serializers import TaskListSerializer
        serializer = TaskListSerializer(tasks, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def whatsapp_link(self, request, pk=None):
        """Get WhatsApp link for this housekeeping user"""
        housekeeping_user = self.get_object()
        return Response({
            'whatsapp_link': housekeeping_user.whatsapp_link,
            'phone': housekeeping_user.phone,
            'name': housekeeping_user.user.get_full_name()
        })


class TaskViewSet(viewsets.ModelViewSet):
    """ViewSet for managing housekeeping tasks"""
    queryset = Task.objects.all().select_related('room', 'assigned_to', 'created_by', 'booking')
    permission_classes = []
    
    def get_serializer_class(self):
        if self.action == 'list':
            return TaskListSerializer
        elif self.action == 'create':
            return TaskCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return TaskUpdateSerializer
        return TaskSerializer
    
    def get_queryset(self):
        queryset = self.queryset
        user = self.request.user
        
        # Role-based filtering for authenticated housekeeping users only
        if user.is_authenticated and hasattr(user, 'housekeeping_profile'):
            # Housekeeping staff can only see their assigned tasks and unassigned tasks
            queryset = queryset.filter(
                Q(assigned_to=user.housekeeping_profile) | Q(assigned_to__isnull=True)
            )
        elif user.is_authenticated and hasattr(user, 'role') and user.role == 'receptionist':
            # Receptionists can see all tasks but with limited permissions
            pass
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by type
        task_type = self.request.query_params.get('type', None)
        if task_type:
            queryset = queryset.filter(type=task_type)
        
        # Filter by priority
        priority = self.request.query_params.get('priority', None)
        if priority:
            queryset = queryset.filter(priority=priority)
        
        # Filter by room
        room_id = self.request.query_params.get('room', None)
        if room_id:
            queryset = queryset.filter(room_id=room_id)
        
        # Filter by assigned user
        assigned_to = self.request.query_params.get('assigned_to', None)
        if assigned_to:
            queryset = queryset.filter(assigned_to_id=assigned_to)
        
        # Filter by date range
        due_date_from = self.request.query_params.get('due_date_from', None)
        due_date_to = self.request.query_params.get('due_date_to', None)
        if due_date_from:
            queryset = queryset.filter(due_date__gte=due_date_from)
        if due_date_to:
            queryset = queryset.filter(due_date__lte=due_date_to)
        
        # Filter overdue tasks
        if self.request.query_params.get('overdue', None) == 'true':
            now = timezone.now()
            queryset = queryset.filter(
                due_date__lt=now,
                status__in=['pending', 'assigned', 'in_progress']
            )
        
        # Filter my tasks (assigned to current user)
        if self.request.query_params.get('my_tasks', None) == 'true':
            if hasattr(user, 'housekeeping_profile'):
                queryset = queryset.filter(assigned_to=user.housekeeping_profile)
        
        # Filter unassigned tasks
        if self.request.query_params.get('unassigned', None) == 'true':
            queryset = queryset.filter(assigned_to__isnull=True)
        
        return queryset.order_by('due_date', '-priority')
    
    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        """Start a task"""
        task = self.get_object()
        
        if task.status not in ['pending', 'assigned']:
            return Response(
                {'error': 'Task cannot be started from current status'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        task.start_task(request.user)
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Complete a task"""
        task = self.get_object()
        
        if task.status != 'in_progress':
            return Response(
                {'error': 'Task must be in progress to complete'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        notes = request.data.get('notes')
        task.complete_task(notes)
        
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        """Assign task to a housekeeping user"""
        task = self.get_object()
        assigned_to_id = request.data.get('assigned_to')
        
        if not assigned_to_id:
            return Response(
                {'error': 'assigned_to is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            housekeeping_user = HousekeepingUser.objects.get(
                id=assigned_to_id,
                is_active=True
            )
            
            if not housekeeping_user.is_available_for_tasks:
                return Response(
                    {'error': 'Housekeeping user is not available for more tasks'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            task.assigned_to = housekeeping_user
            task.status = 'assigned'
            task.save()
        except HousekeepingUser.DoesNotExist:
            return Response(
                {'error': 'Housekeeping user not found or not active'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update task status with validation"""
        task = self.get_object()
        serializer = TaskStatusUpdateSerializer(
            data=request.data,
            context={'task': task}
        )
        
        if serializer.is_valid():
            new_status = serializer.validated_data['status']
            notes = serializer.validated_data.get('notes', '')
            
            # Handle specific status transitions
            if new_status == 'in_progress' and task.status == 'assigned':
                task.start_task(request.user)
            elif new_status == 'completed' and task.status == 'in_progress':
                task.complete_task(notes)
            else:
                task.status = new_status
                if notes:
                    task.notes = notes
                task.save()
            
            task_serializer = self.get_serializer(task)
            return Response(task_serializer.data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def my_tasks(self, request):
        """Get tasks assigned to current user (housekeeping users only)"""
        user = request.user
        if not hasattr(user, 'housekeeping_profile'):
            return Response(
                {'error': 'Only housekeeping users can access this endpoint'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        tasks = self.get_queryset().filter(
            assigned_to=user.housekeeping_profile,
            status__in=['assigned', 'in_progress']
        ).order_by('due_date')
        
        serializer = self.get_serializer(tasks, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get housekeeping statistics"""
        user = request.user
        queryset = self.get_queryset()
        
        # Basic counts
        total_tasks = queryset.count()
        pending_tasks = queryset.filter(status='pending').count()
        assigned_tasks = queryset.filter(status='assigned').count()
        in_progress_tasks = queryset.filter(status='in_progress').count()
        completed_tasks = queryset.filter(status='completed').count()
        
        # Overdue tasks
        now = timezone.now()
        overdue_tasks = queryset.filter(
            due_date__lt=now,
            status__in=['pending', 'assigned', 'in_progress']
        ).count()
        
        # My tasks (for housekeeping users)
        my_tasks = 0
        if hasattr(user, 'housekeeping_profile'):
            my_tasks = queryset.filter(
                assigned_to=user.housekeeping_profile,
                status__in=['assigned', 'in_progress']
            ).count()
        
        # Task type breakdown
        type_breakdown = queryset.values('type').annotate(
            count=Count('id')
        ).order_by('-count')
        
        # Room status impact
        cleaning_rooms = queryset.filter(
            type='cleaning',
            status__in=['pending', 'assigned', 'in_progress']
        ).values_list('room_id', flat=True)
        
        return Response({
            'total_tasks': total_tasks,
            'pending_tasks': pending_tasks,
            'assigned_tasks': assigned_tasks,
            'in_progress_tasks': in_progress_tasks,
            'completed_tasks': completed_tasks,
            'overdue_tasks': overdue_tasks,
            'my_tasks': my_tasks,
            'type_breakdown': list(type_breakdown),
            'rooms_under_cleaning': len(set(cleaning_rooms))
        })
    
    @action(detail=False, methods=['get'])
    def housekeeping_dashboard(self, request):
        """Special dashboard for housekeeping users showing only their tasks"""
        user = request.user
        if not hasattr(user, 'housekeeping_profile'):
            return Response(
                {'error': 'Only housekeeping users can access this dashboard'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        housekeeping_user = user.housekeeping_profile
        
        # Get tasks assigned to this housekeeping user
        my_tasks = Task.objects.filter(assigned_to=housekeeping_user).order_by('due_date')
        
        # Categorize tasks
        pending_tasks = my_tasks.filter(status='pending')
        assigned_tasks = my_tasks.filter(status='assigned')
        in_progress_tasks = my_tasks.filter(status='in_progress')
        completed_today = my_tasks.filter(
            status='completed',
            completed_at__date=timezone.now().date()
        )
        
        # Overdue tasks
        now = timezone.now()
        overdue_tasks = my_tasks.filter(
            due_date__lt=now,
            status__in=['assigned', 'in_progress']
        )
        
        return Response({
            'housekeeping_user': HousekeepingUserSerializer(housekeeping_user).data,
            'task_counts': {
                'total': my_tasks.count(),
                'pending': pending_tasks.count(),
                'assigned': assigned_tasks.count(),
                'in_progress': in_progress_tasks.count(),
                'completed_today': completed_today.count(),
                'overdue': overdue_tasks.count()
            },
            'pending_tasks': TaskListSerializer(pending_tasks, many=True).data,
            'assigned_tasks': TaskListSerializer(assigned_tasks, many=True).data,
            'in_progress_tasks': TaskListSerializer(in_progress_tasks, many=True).data,
            'overdue_tasks': TaskListSerializer(overdue_tasks, many=True).data,
            'completed_today': TaskListSerializer(completed_today, many=True).data
        })
    
    @action(detail=False, methods=['post'])
    def bulk_assign(self, request):
        """Bulk assign tasks to a housekeeping user"""
        task_ids = request.data.get('task_ids', [])
        assigned_to_id = request.data.get('assigned_to')
        
        if not task_ids or not assigned_to_id:
            return Response(
                {'error': 'task_ids and assigned_to are required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            housekeeping_user = HousekeepingUser.objects.get(
                id=assigned_to_id,
                is_active=True
            )
        except HousekeepingUser.DoesNotExist:
            return Response(
                {'error': 'Housekeeping user not found or not active'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        tasks = Task.objects.filter(
            id__in=task_ids,
            status__in=['pending', 'assigned']
        )
        
        updated_count = tasks.update(
            assigned_to=housekeeping_user,
            status='assigned'
        )
        
        return Response({
            'message': f'{updated_count} tasks assigned successfully',
            'assigned_count': updated_count
        })
