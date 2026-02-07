"use client";

import { useEffect, useState, useRef, use } from "react";
import Link from "next/link";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  inputTokens: number;
  outputTokens: number;
  costCents: number;
  createdAt: string;
}

interface Companion {
  id: string;
  name: string;
  tagline: string;
  avatarUrl: string;
  category: string;
}

interface ConversationData {
  id: string;
  title: string | null;
  companion: Companion;
  messages: Message[];
}

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [conversation, setConversation] = useState<ConversationData | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch(`/api/conversations/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.conversation) {
          setConversation(data.conversation);
          setMessages(data.conversation.messages);
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMessage = input.trim();
    setInput("");
    setError("");
    setSending(true);

    // Optimistic: add user message immediately
    const tempUserMsg: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: userMessage,
      inputTokens: 0,
      outputTokens: 0,
      costCents: 0,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: id, message: userMessage }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to send message");
        // Remove optimistic message on error
        setMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id));
        setInput(userMessage);
        return;
      }

      // Add the assistant response
      const assistantMsg: Message = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        content: data.message,
        inputTokens: data.usage.inputTokens,
        outputTokens: data.usage.outputTokens,
        costCents: data.usage.costCents,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setError("Network error. Please try again.");
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id));
      setInput(userMessage);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        Loading conversation...
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted mb-4">Conversation not found.</p>
          <Link href="/companions" className="text-primary hover:underline">
            Browse companions
          </Link>
        </div>
      </div>
    );
  }

  const companion = conversation.companion;

  return (
    <div className="h-screen flex flex-col">
      {/* Chat Header */}
      <header className="border-b border-border px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <Link
            href="/conversations"
            className="text-muted hover:text-foreground transition-colors mr-1"
          >
            &larr;
          </Link>
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
            {companion.name[0]}
          </div>
          <div>
            <div className="font-semibold text-sm">{companion.name}</div>
            <div className="text-xs text-muted">{companion.tagline}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-xs text-muted hover:text-foreground transition-colors"
          >
            Balance &amp; Billing
          </Link>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Welcome message */}
          {messages.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary text-3xl font-bold mx-auto mb-4">
                {companion.name[0]}
              </div>
              <h2 className="text-lg font-semibold mb-1">{companion.name}</h2>
              <p className="text-sm text-muted max-w-sm mx-auto">
                {companion.tagline}. Send a message to start the conversation.
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex animate-fade-in ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-primary text-white rounded-br-md"
                    : "bg-surface border border-border rounded-bl-md"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </p>
                {msg.role === "assistant" && msg.costCents > 0 && (
                  <p className="text-[10px] text-muted mt-2">
                    {msg.inputTokens + msg.outputTokens} tokens &middot; $
                    {(msg.costCents / 100).toFixed(4)}
                  </p>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {sending && (
            <div className="flex justify-start animate-fade-in">
              <div className="bg-surface border border-border rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
                <div className="typing-dot w-2 h-2 bg-muted rounded-full" />
                <div className="typing-dot w-2 h-2 bg-muted rounded-full" />
                <div className="typing-dot w-2 h-2 bg-muted rounded-full" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="px-4 pb-2">
          <div className="max-w-2xl mx-auto bg-danger/10 border border-danger/20 text-danger text-sm rounded-lg px-4 py-2">
            {error}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-border px-4 py-3 shrink-0">
        <form
          onSubmit={handleSend}
          className="max-w-2xl mx-auto flex items-end gap-3"
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${companion.name}...`}
            rows={1}
            className="flex-1 bg-surface border border-border rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-primary max-h-32 overflow-y-auto"
            style={{ minHeight: "44px" }}
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="px-5 py-3 bg-primary hover:bg-primary-hover disabled:opacity-30 text-white rounded-xl text-sm font-medium transition-colors shrink-0"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
