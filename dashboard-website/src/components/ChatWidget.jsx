import React, { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Bot, Loader2 } from "lucide-react";
import { api } from "../utils/api";

const STORAGE_KEY = "pms_chat_conversation_id";

const WELCOME = {
  role: "assistant",
  content:
    "Hi! I'm your hotel assistant. Ask me about your rooms, bookings, guests, revenue or occupancy — for example: \"How many rooms are available?\" or \"What's this month's revenue?\"",
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(
    () => localStorage.getItem(STORAGE_KEY) || null
  );
  const [restored, setRestored] = useState(false);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to the newest message.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  // Restore a previous conversation the first time the panel is opened.
  useEffect(() => {
    if (!open || restored || !conversationId) return;
    setRestored(true);
    (async () => {
      try {
        const data = await api.get(`chat/conversations/${conversationId}/`);
        if (data?.messages?.length) {
          setMessages(
            data.messages.map((m) => ({ role: m.role, content: m.content }))
          );
        }
      } catch {
        // Stale/invalid id — start fresh.
        localStorage.removeItem(STORAGE_KEY);
        setConversationId(null);
      }
    })();
  }, [open, restored, conversationId]);

  // Focus input when opening.
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const sendMessage = async (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      const data = await api.post("chat/", {
        message: text,
        conversation_id: conversationId,
      });
      if (data?.conversation_id && data.conversation_id !== conversationId) {
        setConversationId(data.conversation_id);
        localStorage.setItem(STORAGE_KEY, String(data.conversation_id));
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data?.reply || "(no response)" },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err?.message ||
            "Sorry, I couldn't reach the assistant. Please try again.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Launcher button — sits above the home-page FAB (z-30) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#0052CC] text-white shadow-lg shadow-blue-900/25 flex items-center justify-center hover:bg-[#0047b3] transition-colors duration-200 active:scale-95 touch-manipulation right-4 sm:right-8 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(6rem+env(safe-area-inset-bottom,0px))]"
          aria-label="Open assistant"
        >
          <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.25} />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fade-slide-up fixed z-40 right-4 sm:right-8 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:bottom-8 w-[calc(100vw-2rem)] sm:w-[400px] max-w-[400px] h-[70vh] sm:h-[560px] max-h-[560px] flex flex-col bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#0052CC] text-white">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">Hotel Assistant</p>
                <p className="text-[11px] text-white/70 leading-tight">
                  Ask about your hotel data
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
              aria-label="Close assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3 py-4 space-y-3 bg-[#F8F9FB]"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm whitespace-pre-wrap break-words ${
                    m.role === "user"
                      ? "bg-[#0052CC] text-white rounded-br-md"
                      : m.error
                      ? "bg-red-50 text-red-700 border border-red-100 rounded-bl-md"
                      : "bg-white text-gray-800 border border-gray-100 rounded-bl-md"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 bg-white text-gray-500 border border-gray-100 rounded-2xl rounded-bl-md px-3.5 py-2.5 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Thinking…
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={sendMessage}
            className="flex items-center gap-2 p-3 border-t border-gray-100 bg-white"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question…"
              className="flex-1 rounded-xl border border-gray-200 bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/30 focus:border-[#0052CC]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-10 h-10 shrink-0 rounded-xl bg-[#0052CC] text-white flex items-center justify-center hover:bg-[#0047b3] transition-colors disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
              aria-label="Send"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
