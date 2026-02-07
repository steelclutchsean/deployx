"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Companion {
  id: string;
  name: string;
  tagline: string;
  description: string;
  avatarUrl: string;
  category: string;
}

const categoryColors: Record<string, string> = {
  mysterious: "bg-purple-500/20 text-purple-400",
  dominant: "bg-red-500/20 text-red-400",
  playful: "bg-pink-500/20 text-pink-400",
  romantic: "bg-rose-500/20 text-rose-400",
  sensual: "bg-amber-500/20 text-amber-400",
  submissive: "bg-orange-500/20 text-orange-400",
};

export default function CompanionsPage() {
  const router = useRouter();
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/companions")
      .then((r) => r.json())
      .then((data) => setCompanions(data.companions || []))
      .finally(() => setLoading(false));
  }, []);

  async function startChat(companionId: string) {
    setStarting(companionId);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companionId }),
      });
      const data = await res.json();
      if (data.conversation) {
        router.push(`/chat/${data.conversation.id}`);
      }
    } catch {
      setStarting(null);
    }
  }

  return (
    <div className="min-h-screen">
      {/* Nav */}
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
            href="/conversations"
            className="text-sm text-muted hover:text-foreground transition-colors"
          >
            My Chats
          </Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-2">Choose a Companion</h1>
        <p className="text-muted mb-8">
          Select an AI companion to start a new conversation.
        </p>

        {loading ? (
          <div className="text-center text-muted py-20">Loading companions...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {companions.map((c) => (
              <div
                key={c.id}
                className="bg-surface border border-border rounded-xl p-5 hover:border-primary/50 transition-colors group"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary shrink-0">
                    {c.name[0]}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-lg">{c.name}</h3>
                    <p className="text-sm text-muted truncate">{c.tagline}</p>
                  </div>
                </div>
                <span
                  className={`inline-block text-xs px-2 py-1 rounded-full mb-3 ${
                    categoryColors[c.category] || "bg-muted/20 text-muted"
                  }`}
                >
                  {c.category}
                </span>
                <p className="text-sm text-muted mb-4 line-clamp-2">
                  {c.description}
                </p>
                <button
                  onClick={() => startChat(c.id)}
                  disabled={starting === c.id}
                  className="w-full py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {starting === c.id ? "Starting..." : "Start Chat"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
