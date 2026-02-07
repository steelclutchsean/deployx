import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia",
});

// Credit packages available for purchase
export const CREDIT_PACKAGES = [
  { id: "credits_500", name: "Starter", cents: 500, label: "$5.00" },
  { id: "credits_2000", name: "Popular", cents: 2000, label: "$20.00" },
  { id: "credits_5000", name: "Premium", cents: 5000, label: "$50.00" },
  { id: "credits_10000", name: "Ultimate", cents: 10000, label: "$100.00" },
] as const;
