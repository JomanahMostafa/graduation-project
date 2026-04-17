"""Shared utility helpers."""
import uuid
from django.utils import timezone


def generate_short_id(prefix: str, length: int = 4) -> str:
    """Generate a YYYYMMDD-padded sequential-style code, e.g. BKG-20240101-0001."""
    today = timezone.now().strftime('%Y%m%d')
    suffix = str(uuid.uuid4().int)[:length].upper()
    return f"{prefix}-{today}-{suffix}"
