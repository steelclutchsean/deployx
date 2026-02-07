import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { sendChatMessage, calculateCostCents } from "@/lib/anthropic";
import { z } from "zod";

const chatSchema = z.object({
  conversationId: z.string(),
  message: z.string().min(1, "Message cannot be empty"),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { conversationId, message } = chatSchema.parse(body);

    // Fetch conversation with companion personality and existing messages
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, userId: session.userId },
      include: {
        companion: true,
        messages: {
          orderBy: { createdAt: "asc" },
          select: { role: true, content: true },
        },
      },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    // Check user balance
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { balanceCents: true },
    });

    if (!user || user.balanceCents <= 0) {
      return NextResponse.json(
        { error: "Insufficient balance. Please add credits to continue." },
        { status: 402 }
      );
    }

    // Build message history for the API
    const messageHistory = [
      ...conversation.messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user" as const, content: message },
    ];

    // Send to Anthropic
    const response = await sendChatMessage(
      conversation.companion.personality,
      messageHistory
    );

    const costCents = calculateCostCents(
      response.inputTokens,
      response.outputTokens
    );

    // Save user message, assistant message, deduct balance, and record transaction atomically
    await prisma.$transaction([
      // Save user message
      prisma.message.create({
        data: {
          conversationId,
          role: "user",
          content: message,
          inputTokens: 0,
          outputTokens: 0,
          costCents: 0,
        },
      }),
      // Save assistant response
      prisma.message.create({
        data: {
          conversationId,
          role: "assistant",
          content: response.content,
          inputTokens: response.inputTokens,
          outputTokens: response.outputTokens,
          costCents,
        },
      }),
      // Update conversation timestamp
      prisma.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      }),
      // Deduct from user balance
      prisma.user.update({
        where: { id: session.userId },
        data: { balanceCents: { decrement: Math.ceil(costCents) } },
      }),
      // Record the transaction
      prisma.transaction.create({
        data: {
          userId: session.userId,
          type: "token_usage",
          amountCents: -Math.ceil(costCents),
          description: `Chat with ${conversation.companion.name}: ${response.inputTokens} input + ${response.outputTokens} output tokens`,
        },
      }),
    ]);

    return NextResponse.json({
      message: response.content,
      usage: {
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
        costCents,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}
