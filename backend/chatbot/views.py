"""
API views for the AI assistant.

- POST /api/chat/                      -> send a message, get the assistant's reply
- GET  /api/chat/conversations/        -> list this user's conversations
- GET  /api/chat/conversations/{id}/   -> one conversation with its messages
"""
import logging

from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .groq_client import GroqNotConfigured, run_chat
from .models import ChatConversation, ChatMessage
from .serializers import (
    ChatConversationListSerializer,
    ChatConversationSerializer,
)

logger = logging.getLogger(__name__)

# How many prior messages to replay to the model (keeps token usage bounded).
HISTORY_LIMIT = 20


def build_system_prompt(tenant):
    """System prompt that grounds the assistant in this hotel and forces tool use."""
    hotel_name = getattr(tenant, 'name', None) or 'this hotel'
    currency = getattr(tenant, 'currency', None) or ''
    today = timezone.now().strftime('%Y-%m-%d')
    return (
        f"You are the AI assistant for '{hotel_name}', a hotel management dashboard. "
        f"Today's date is {today}. "
        f"You help the owner and staff understand their hotel's data: rooms, bookings, "
        f"guests, revenue, occupancy and housekeeping.\n\n"
        f"RULES:\n"
        f"- For ANY question about numbers, data, status or reports, you MUST call the "
        f"appropriate tool to get live data. Never guess or invent figures.\n"
        f"- All data belongs to '{hotel_name}' only.\n"
        f"- Reply in the SAME language the user writes in (English or Arabic).\n"
        f"- Be concise and clear. Use short lists or tables when helpful.\n"
        + (f"- Amounts are in {currency} unless stated otherwise.\n" if currency else "")
        + f"- If a tool returns an error or no data, say so plainly instead of making things up."
    )


class ChatView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        message_text = (request.data.get('message') or '').strip()
        if not message_text:
            return Response(
                {'error': 'message is required'}, status=status.HTTP_400_BAD_REQUEST
            )

        tenant = getattr(request, 'tenant', None)
        conversation_id = request.data.get('conversation_id')

        # Load-or-create a conversation scoped to this tenant + user.
        conversation = None
        if conversation_id:
            conversation = ChatConversation.objects.filter(
                pk=conversation_id, user=request.user, tenant=tenant
            ).first()
        if conversation is None:
            conversation = ChatConversation.objects.create(
                user=request.user,
                tenant=tenant,
                title=message_text[:60],
            )

        # Persist the user's message.
        ChatMessage.objects.create(
            conversation=conversation, role='user', content=message_text
        )

        # Assemble the prompt: system + recent history (oldest -> newest).
        history = list(
            conversation.messages.filter(role__in=['user', 'assistant']).order_by(
                '-created_at'
            )[:HISTORY_LIMIT]
        )
        history.reverse()
        groq_messages = [{'role': 'system', 'content': build_system_prompt(tenant)}]
        groq_messages += [{'role': m.role, 'content': m.content} for m in history]

        try:
            reply_text, tool_trace = run_chat(tenant, groq_messages)
        except GroqNotConfigured as exc:
            return Response(
                {'error': str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        except Exception as exc:  # noqa: BLE001
            logger.exception('Chatbot completion failed')
            return Response(
                {'error': f'Assistant is unavailable right now: {exc}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        assistant_msg = ChatMessage.objects.create(
            conversation=conversation,
            role='assistant',
            content=reply_text,
            tool_payload={'tools': tool_trace} if tool_trace else None,
        )
        # Touch updated_at so the conversation sorts to the top.
        conversation.save(update_fields=['updated_at'])

        return Response(
            {
                'conversation_id': conversation.id,
                'reply': reply_text,
                'message_id': assistant_msg.id,
            },
            status=status.HTTP_200_OK,
        )


class ConversationViewSet(
    mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet
):
    """Read-only access to the current user's conversations (tenant-scoped)."""

    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        tenant = getattr(self.request, 'tenant', None)
        return ChatConversation.objects.filter(
            user=self.request.user, tenant=tenant
        ).prefetch_related('messages')

    def get_serializer_class(self):
        if self.action == 'list':
            return ChatConversationListSerializer
        return ChatConversationSerializer
