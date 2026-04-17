"""Custom DRF permission classes for multi-tenant RBAC."""
import logging
from rest_framework.permissions import BasePermission

logger = logging.getLogger(__name__)


class IsOwner(BasePermission):
    """Hotel owner — full access to all resources within owned tenant."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_owner
        )


class IsOwnerOrReadOnly(BasePermission):
    """Allow any authenticated user to read; only owners can write."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True
        return request.user.is_owner


class HasModulePermission(BasePermission):
    """
    Checks the user's permissions JSONField for a specific module.action key.

    Views using this permission must declare:
        required_permission = 'bookings.create'
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_owner:
            return True

        required = getattr(view, 'required_permission', None)
        if not required:
            return True  # no restriction declared on the view

        try:
            module, action = required.split('.', 1)
        except ValueError:
            logger.warning("required_permission '%s' is not in 'module.action' format", required)
            return False

        perms = request.user.permissions or {}
        module_perms = perms.get(module, {})
        return module_perms.get(action, False)


class IsSameTenant(BasePermission):
    """Ensure the object belongs to the requesting user's tenant."""

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        tenant = getattr(request, 'tenant', None)
        if tenant is None:
            return False
        obj_tenant = getattr(obj, 'tenant', None)
        return obj_tenant is not None and obj_tenant == tenant
