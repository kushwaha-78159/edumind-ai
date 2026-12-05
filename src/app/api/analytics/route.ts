import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [attempts, documents, activities, masteries, tasks] = await Promise.all([
    prisma.quizAttempt.findMany({
      where: { userId: user.id },
      orderBy: { completedAt: "desc" },
      take: 30,
      include: { quiz: { select: { title: true, subject: true, topic: true } } },
    }),
    prisma.document.count({ where: { userId: user.id } }),
    prisma.learningActivity.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.topicMastery.findMany({
      where: { userId: user.id },
      orderBy: { mastery: "asc" },
    }),
    prisma.studyTask.count({
      where: { plan: { userId: user.id }, status: "COMPLETED" },
    }),
  ]);

  const averageScore = attempts.length
    ? attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length
    : 0;

  return NextResponse.json({
    stats: {
      quizzes: attempts.length,
      documents,
      averageScore: Math.round(averageScore),
      completedTasks: tasks,
      totalCorrect: attempts.reduce((sum, a) => sum + a.correct, 0),
      totalIncorrect: attempts.reduce((sum, a) => sum + a.incorrect, 0),
    },
    attempts,
    activities,
    masteries,
    weakTopics: masteries.filter((item) => item.level === "WEAK"),
  });
}
