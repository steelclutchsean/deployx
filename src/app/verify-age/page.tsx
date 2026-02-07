"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function VerifyAgePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-age", { method: "POST" });
      if (res.ok) {
        router.push("/companions");
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  async function handleDecline() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="bg-surface border border-border rounded-2xl p-8">
          <div className="text-5xl mb-4">&#x1f6ab;</div>
          <h1 className="text-2xl font-bold mb-2">Age Verification Required</h1>
          <p className="text-muted text-sm mb-6 leading-relaxed">
            This platform contains <strong>adult content</strong> intended only
            for individuals who are <strong>18 years of age or older</strong>{" "}
            (or the age of majority in your jurisdiction).
          </p>
          <p className="text-muted text-sm mb-8">
            By clicking &quot;I am 18+&quot; below, you confirm that you are of
            legal age and consent to viewing explicit content.
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleDecline}
              className="flex-1 py-3 border border-border hover:border-muted rounded-lg text-sm font-medium transition-colors"
            >
              Leave
            </button>
            <button
              onClick={handleVerify}
              disabled={loading}
              className="flex-1 py-3 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {loading ? "Verifying..." : "I am 18+, Enter"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
