import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const companions = await prisma.companion.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        tagline: true,
        description: true,
        avatarUrl: true,
        category: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ companions });
  } catch (error) {
    console.error("Error fetching companions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
