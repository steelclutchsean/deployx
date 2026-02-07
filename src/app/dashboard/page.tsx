"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface UserInfo {
  id: string;
  name: string;
  email: string;
  balanceCents: number;
}

interface Transaction {
  id: string;
  type: string;
  amountCents: number;
  description: string;
  createdAt: string;
}

interface BillingData {
  balanceCents: number;
  transactions: Transaction[];
  stats: {
    totalMessages: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    totalCostCents: number;
  };
}

const CREDIT_PACKAGES = [
  { id: "credits_500", name: "Starter", cents: 500, label: "$5.00" },
  { id: "credits_2000", name: "Popular", cents: 2000, label: "$20.00" },
  { id: "credits_5000", name: "Premium", cents: 5000, label: "$50.00" },
  { id: "credits_10000", name: "Ultimate", cents: 10000, label: "$100.00" },
];

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-muted">Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [billing, setBilling] = useState<BillingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  const paymentStatus = searchParams.get("payment");

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/session").then((r) => r.json()),
      fetch("/api/billing").then((r) => r.json()),
    ])
      .then(([sessionData, billingData]) => {
        setUser(sessionData.user);
        setBilling(billingData);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handlePurchase(packageId: string) {
    setPurchasing(packageId);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      // ignore
    } finally {
      setPurchasing(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        Loading...
      </div>
    );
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
            href="/companions"
            className="text-sm text-muted hover:text-foreground transition-colors"
          >
            Companions
          </Link>
          <Link
            href="/conversations"
            className="text-sm text-muted hover:text-foreground transition-colors"
          >
            My Chats
          </Link>
          <button
            onClick={handleLogout}
            className="text-sm text-muted hover:text-danger transition-colors"
          >
            Log out
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Payment Status */}
        {paymentStatus === "success" && (
          <div className="bg-success/10 border border-success/20 text-success rounded-xl px-4 py-3 mb-6 text-sm">
            Payment successful! Your credits have been added.
          </div>
        )}
        {paymentStatus === "cancelled" && (
          <div className="bg-danger/10 border border-danger/20 text-danger rounded-xl px-4 py-3 mb-6 text-sm">
            Payment was cancelled.
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Dashboard</h1>
          <p className="text-muted text-sm">
            Welcome back, {user?.name}. Manage your credits and view usage.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <div className="bg-surface border border-border rounded-xl p-4">
            <div className="text-xs text-muted mb-1">Balance</div>
            <div className="text-2xl font-bold text-success">
              ${((billing?.balanceCents ?? 0) / 100).toFixed(2)}
            </div>
          </div>
          <div className="bg-surface border border-border rounded-xl p-4">
            <div className="text-xs text-muted mb-1">Messages Sent</div>
            <div className="text-2xl font-bold">
              {billing?.stats.totalMessages ?? 0}
            </div>
          </div>
          <div className="bg-surface border border-border rounded-xl p-4">
            <div className="text-xs text-muted mb-1">Tokens Used</div>
            <div className="text-2xl font-bold">
              {(
                (billing?.stats.totalInputTokens ?? 0) +
                (billing?.stats.totalOutputTokens ?? 0)
              ).toLocaleString()}
            </div>
          </div>
          <div className="bg-surface border border-border rounded-xl p-4">
            <div className="text-xs text-muted mb-1">Total Spent</div>
            <div className="text-2xl font-bold">
              ${((billing?.stats.totalCostCents ?? 0) / 100).toFixed(2)}
            </div>
          </div>
        </div>

        {/* Buy Credits */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Add Credits</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CREDIT_PACKAGES.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => handlePurchase(pkg.id)}
                disabled={purchasing === pkg.id}
                className="bg-surface border border-border rounded-xl p-4 text-center hover:border-primary/50 transition-colors disabled:opacity-50"
              >
                <div className="text-xs text-muted mb-1">{pkg.name}</div>
                <div className="text-xl font-bold text-primary">
                  {pkg.label}
                </div>
                <div className="text-xs text-muted mt-1">
                  {purchasing === pkg.id ? "Redirecting..." : "Buy now"}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Transaction History */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Transaction History</h2>
          {!billing?.transactions.length ? (
            <p className="text-muted text-sm">No transactions yet.</p>
          ) : (
            <div className="bg-surface border border-border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Description</th>
                    <th className="px-4 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {billing.transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3 text-muted">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">{tx.description}</td>
                      <td
                        className={`px-4 py-3 text-right font-medium ${
                          tx.amountCents >= 0 ? "text-success" : "text-danger"
                        }`}
                      >
                        {tx.amountCents >= 0 ? "+" : ""}$
                        {(Math.abs(tx.amountCents) / 100).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
