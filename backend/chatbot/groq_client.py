"""
Groq client + tool-calling loop for the AI assistant.

``run_chat`` sends the conversation to Groq with the available tool schemas. When
the model asks to call a tool, we execute it (scoped to the tenant), feed the
result back, and loop until the model produces a final text answer.
"""
import json
import logging

from django.conf import settings

from .tools import TOOL_REGISTRY, TOOL_SCHEMAS

logger = logging.getLogger(__name__)

MAX_TOOL_ITERATIONS = 5


class GroqNotConfigured(Exception):
    """Raised when GROQ_API_KEY is missing."""


def run_chat(tenant, messages):
    """
    Run a full chat completion with tool calling.

    Args:
        tenant: the request tenant; passed to every tool so data stays isolated.
        messages: list of {role, content, ...} dicts (system prompt + history + new user msg).

    Returns:
        (reply_text, tool_trace) where tool_trace is a list describing any tools that ran.
    """
    if not settings.GROQ_API_KEY:
        raise GroqNotConfigured(
            'GROQ_API_KEY is not set. Add it to your environment / .env file.'
        )

    # Imported here so the app loads even if the package isn't installed yet.
    from groq import Groq

    client = Groq(api_key=settings.GROQ_API_KEY)
    # Work on a copy; we append assistant/tool messages as the loop runs.
    convo = list(messages)
    tool_trace = []

    for _ in range(MAX_TOOL_ITERATIONS):
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=convo,
            tools=TOOL_SCHEMAS,
            tool_choice='auto',
            temperature=0.3,
        )
        message = response.choices[0].message
        tool_calls = getattr(message, 'tool_calls', None)

        if not tool_calls:
            return (message.content or '', tool_trace)

        # Record the assistant turn that requested the tool calls.
        convo.append({
            'role': 'assistant',
            'content': message.content or '',
            'tool_calls': [
                {
                    'id': tc.id,
                    'type': 'function',
                    'function': {'name': tc.function.name, 'arguments': tc.function.arguments},
                }
                for tc in tool_calls
            ],
        })

        # Execute each requested tool and append its result.
        for tc in tool_calls:
            name = tc.function.name
            try:
                args = json.loads(tc.function.arguments or '{}')
            except json.JSONDecodeError:
                args = {}

            func = TOOL_REGISTRY.get(name)
            if func is None:
                result = {'error': f'Unknown tool: {name}'}
            else:
                try:
                    result = func(tenant, **args)
                except Exception as exc:  # noqa: BLE001 - surface to the model, don't crash
                    logger.exception('Chatbot tool %s failed', name)
                    result = {'error': f'Tool execution failed: {exc}'}

            tool_trace.append({'tool': name, 'arguments': args})
            convo.append({
                'role': 'tool',
                'tool_call_id': tc.id,
                'name': name,
                'content': json.dumps(result, default=str),
            })

    # Ran out of iterations — make one final call without tools to force an answer.
    final = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=convo,
        temperature=0.3,
    )
    return (final.choices[0].message.content or '', tool_trace)
