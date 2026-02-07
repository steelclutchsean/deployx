import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.userId;
    const creditsCents = parseInt(session.metadata?.creditsCents || "0", 10);

    if (userId && creditsCents > 0) {
      await prisma.$transaction([
        prisma.user.update({
          where: { id: userId },
          data: { balanceCents: { increment: creditsCents } },
        }),
        prisma.transaction.create({
          data: {
            userId,
            type: "credit_purchase",
            amountCents: creditsCents,
            description: `Purchased $${(creditsCents / 100).toFixed(2)} in credits`,
            stripePaymentId: session.payment_intent as string,
          },
        }),
      ]);
    }
  }

  return NextResponse.json({ received: true });
}
