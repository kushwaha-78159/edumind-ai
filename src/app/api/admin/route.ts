import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();

  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [users, documents, quizzes, attempts] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true, name: true, email: true, role: true, createdAt: true,
        _count: { select: { documents: true, quizzes: true, attempts: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.document.count(),
    prisma.quiz.count(),
    prisma.quizAttempt.count(),
  ]);

  return NextResponse.json({
    stats: { users: users.length, documents, quizzes, attempts },
    users,
  });
}
