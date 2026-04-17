"""
Multi-tenant middleware: attaches request.tenant on every request.
The tenant is resolved lazily from the authenticated user's profile.
"""
import logging
from django.utils.functional import SimpleLazyObject

logger = logging.getLogger(__name__)


def _get_tenant(request):
    """Resolve the tenant from the authenticated user."""
    if not hasattr(request, '_cached_tenant'):
        user = request.user
        if user and user.is_authenticated and hasattr(user, 'tenant') and user.tenant_id:
            request._cached_tenant = user.tenant
        else:
            request._cached_tenant = None
    return request._cached_tenant


class TenantMiddleware:
    """
    Attaches request.tenant to every request via lazy evaluation.
    All tenant-aware model querysets should filter by request.tenant.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        request.tenant = SimpleLazyObject(lambda: _get_tenant(request))
        response = self.get_response(request)
        return response
