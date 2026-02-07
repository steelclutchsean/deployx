"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Conversation {
  id: string;
  title: string | null;
  updatedAt: string;
  companion: {
    id: string;
    name: string;
    category: string;
  };
  messages: { content: string; createdAt: string }[];
}

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/conversations")
      .then((r) => r.json())
      .then((data) => setConversations(data.conversations || []))
      .finally(() => setLoading(false));
  }, []);

  async function deleteConversation(id: string) {
    if (!confirm("Delete this conversation? This cannot be undone.")) return;
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    setConversations((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="min-h-screen">
      <nav className="border-b border-border px-6 py-4 flex items-center justify-between">
        <Link href="/companions" className="text-xl font-bold tracking-tight">
          <span className="text-primary">Deploy</span>X
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm text-muted hover:text-foreground transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/companions"
            className="text-sm text-muted hover:text-foreground transition-colors"
          >
            New Chat
          </Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-2">Your Conversations</h1>
        <p className="text-muted mb-8">Continue where you left off.</p>

        {loading ? (
          <div className="text-center text-muted py-20">Loading...</div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted mb-4">No conversations yet.</p>
            <Link
              href="/companions"
              className="text-primary hover:underline text-sm"
            >
              Start your first chat
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.map((c) => (
              <div
                key={c.id}
                className="bg-surface border border-border rounded-xl p-4 flex items-center justify-between hover:border-primary/30 transition-colors"
              >
                <Link href={`/chat/${c.id}`} className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                      {c.companion.name[0]}
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium">
                        {c.title || `Chat with ${c.companion.name}`}
                      </div>
                      <p className="text-xs text-muted truncate">
                        {c.messages[0]?.content || "No messages yet"}
                      </p>
                    </div>
                  </div>
                </Link>
                <button
                  onClick={() => deleteConversation(c.id)}
                  className="ml-4 text-xs text-muted hover:text-danger transition-colors shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
