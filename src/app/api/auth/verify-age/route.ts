import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, signToken, setSessionCookie } from "@/lib/auth";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: session.userId },
      data: { ageVerified: true },
    });

    // Re-issue token with ageVerified = true
    const token = await signToken({
      userId: session.userId,
      email: session.email,
      ageVerified: true,
    });

    await setSessionCookie(token);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Age verification error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
