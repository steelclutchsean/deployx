"use client";

import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="text-xl font-bold tracking-tight">
          <span className="text-primary">Deploy</span>X
        </div>
        <div className="flex gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm text-muted hover:text-foreground transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 text-sm bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-2xl">
          <h1 className="text-5xl font-bold mb-4 leading-tight">
            Unrestricted AI
            <br />
            <span className="text-primary">Companions</span>
          </h1>
          <p className="text-lg text-muted mb-8 max-w-lg mx-auto">
            Premium adult AI chat experiences. Choose your companion,
            set the mood, and explore without limits. Pay only for what you use.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/signup"
              className="px-8 py-3 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-colors text-lg"
            >
              Start Chatting
            </Link>
            <Link
              href="/login"
              className="px-8 py-3 border border-border hover:border-muted text-foreground rounded-lg font-medium transition-colors text-lg"
            >
              Log In
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full">
          <div className="bg-surface rounded-xl p-6 text-left">
            <div className="text-2xl mb-3">&#x1f525;</div>
            <h3 className="font-semibold mb-2">Diverse Companions</h3>
            <p className="text-sm text-muted">
              Choose from a variety of AI personalities — from sweet and playful
              to bold and dominant.
            </p>
          </div>
          <div className="bg-surface rounded-xl p-6 text-left">
            <div className="text-2xl mb-3">&#x26a1;</div>
            <h3 className="font-semibold mb-2">Powered by Claude</h3>
            <p className="text-sm text-muted">
              Built on Anthropic&apos;s Claude Haiku for fast, intelligent,
              and engaging conversations.
            </p>
          </div>
          <div className="bg-surface rounded-xl p-6 text-left">
            <div className="text-2xl mb-3">&#x1f4b3;</div>
            <h3 className="font-semibold mb-2">Pay Per Use</h3>
            <p className="text-sm text-muted">
              No subscriptions. Load credits and pay only for the tokens you
              use. Full transparency.
            </p>
          </div>
        </div>

        {/* 18+ Notice */}
        <div className="mt-16 mb-8 text-xs text-muted border border-border rounded-lg px-4 py-3 max-w-md">
          This platform is for adults 18+ only. By creating an account,
          you confirm that you are of legal age in your jurisdiction.
        </div>
      </main>
    </div>
  );
}
