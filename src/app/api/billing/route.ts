import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { balanceCents: true },
    });

    const transactions = await prisma.transaction.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    // Aggregate usage stats
    const usageStats = await prisma.message.aggregate({
      where: {
        conversation: { userId: session.userId },
        role: "assistant",
      },
      _sum: {
        inputTokens: true,
        outputTokens: true,
        costCents: true,
      },
      _count: true,
    });

    return NextResponse.json({
      balanceCents: user?.balanceCents ?? 0,
      transactions,
      stats: {
        totalMessages: usageStats._count,
        totalInputTokens: usageStats._sum.inputTokens ?? 0,
        totalOutputTokens: usageStats._sum.outputTokens ?? 0,
        totalCostCents: usageStats._sum.costCents ?? 0,
      },
    });
  } catch (error) {
    console.error("Billing error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
