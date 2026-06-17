"""
Models for the AI assistant chat feature.

Conversations and messages are persisted per tenant + user so the dashboard
can restore past chats. ChatConversation inherits tenant isolation from
TenantAwareModel; ChatMessage is scoped through its conversation.
"""
from django.conf import settings
from django.db import models

from core.models import TenantAwareModel


class ChatConversation(TenantAwareModel):
    """A single chat thread between a dashboard user and the AI assistant."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='chat_conversations',
    )
    title = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return self.title or f'Conversation {self.pk}'


class ChatMessage(models.Model):
    """One message in a conversation (from the user, the assistant, or a tool)."""

    ROLE_CHOICES = [
        ('user', 'User'),
        ('assistant', 'Assistant'),
        ('system', 'System'),
        ('tool', 'Tool'),
    ]

    conversation = models.ForeignKey(
        ChatConversation,
        on_delete=models.CASCADE,
        related_name='messages',
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    content = models.TextField(blank=True)
    # Optional metadata: tool calls requested / tool results, for debugging & display.
    tool_payload = models.JSONField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f'{self.role}: {self.content[:50]}'
