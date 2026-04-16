from rest_framework import serializers
from .models import Task, HousekeepingUser
from users.serializers import UserSerializer
from rooms.serializers import RoomListSerializer


class HousekeepingUserSerializer(serializers.ModelSerializer):
    """Serializer for housekeeping user objects"""
    user_details = UserSerializer(source='user', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    current_tasks_count = serializers.ReadOnlyField()
    is_available_for_tasks = serializers.ReadOnlyField()
    whatsapp_link = serializers.ReadOnlyField()
    
    class Meta:
        model = HousekeepingUser
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class HousekeepingUserListSerializer(serializers.ModelSerializer):
    """Simplified serializer for housekeeping user listings"""
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    current_tasks_count = serializers.ReadOnlyField()
    is_available_for_tasks = serializers.ReadOnlyField()
    
    class Meta:
        model = HousekeepingUser
        fields = (
            'id', 'user_name', 'user_email', 'employee_id', 'phone',
            'status', 'status_display', 'max_concurrent_tasks',
            'current_tasks_count', 'is_available_for_tasks',
            'shift_start', 'shift_end', 'is_active'
        )


class HousekeepingUserCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating housekeeping users"""
    
    class Meta:
        model = HousekeepingUser
        fields = (
            'user', 'phone', 'employee_id', 'status', 'max_concurrent_tasks',
            'shift_start', 'shift_end', 'specializations', 'notes', 'hire_date'
        )


class TaskSerializer(serializers.ModelSerializer):
    """Serializer for task objects"""
    room_details = RoomListSerializer(source='room', read_only=True)
    assigned_to_details = HousekeepingUserSerializer(source='assigned_to', read_only=True)
    created_by_details = UserSerializer(source='created_by', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    is_overdue = serializers.ReadOnlyField()
    time_remaining = serializers.ReadOnlyField()
    duration_text = serializers.ReadOnlyField()
    
    class Meta:
        model = Task
        fields = '__all__'
        read_only_fields = ('id', 'actual_duration', 'created_at', 'updated_at')


class TaskListSerializer(serializers.ModelSerializer):
    """Simplified serializer for task listings"""
    room_number = serializers.CharField(source='room.number', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.user.get_full_name', read_only=True)
    assigned_to_employee_id = serializers.CharField(source='assigned_to.employee_id', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    is_overdue = serializers.ReadOnlyField()
    duration_text = serializers.ReadOnlyField()
    
    class Meta:
        model = Task
        fields = (
            'id', 'title', 'room_number', 'type', 'type_display',
            'priority', 'priority_display', 'status', 'status_display',
            'assigned_to_name', 'assigned_to_employee_id', 'due_date', 
            'estimated_duration', 'duration_text', 'is_overdue', 'created_at'
        )


class TaskCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating tasks"""
    
    class Meta:
        model = Task
        fields = (
            'title', 'type', 'priority', 'room', 'booking', 'assigned_to',
            'description', 'notes', 'due_date', 'estimated_duration',
            'quality_check_required', 'supplies_needed'
        )
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class TaskUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating tasks"""
    
    class Meta:
        model = Task
        fields = (
            'title', 'type', 'priority', 'assigned_to', 'description',
            'notes', 'due_date', 'estimated_duration', 'status',
            'quality_check_required', 'quality_checked_by',
            'quality_check_passed', 'quality_notes', 'supplies_needed',
            'supplies_used', 'before_image', 'after_image'
        )


class TaskStatusUpdateSerializer(serializers.Serializer):
    """Serializer for updating task status"""
    status = serializers.ChoiceField(choices=Task.STATUS_CHOICES)
    notes = serializers.CharField(required=False)
    
    def validate_status(self, value):
        task = self.context['task']
        current_status = task.status
        
        # Define valid status transitions
        valid_transitions = {
            'pending': ['assigned', 'cancelled'],
            'assigned': ['in_progress', 'on_hold', 'cancelled'],
            'in_progress': ['completed', 'on_hold', 'failed'],
            'on_hold': ['assigned', 'in_progress', 'cancelled'],
            'completed': [],  # Cannot change from completed
            'cancelled': ['pending'],  # Can restart cancelled tasks
            'failed': ['pending', 'assigned']
        }
        
        if value not in valid_transitions.get(current_status, []):
            raise serializers.ValidationError(f"Cannot change status from {current_status} to {value}")
        
        return value 