import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { askGemini, extractJson } from "@/lib/gemini";
import { z } from "zod";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const quizzes = await prisma.quiz.findMany({
    where: { userId: user.id },
    include: { _count: { select: { questions: true, attempts: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ quizzes });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const schema = z.object({
      subject: z.string().min(1).max(80),
      topic: z.string().min(1).max(150),
      difficulty: z.enum(["Easy", "Medium", "Hard"]),
      count: z.number().int().min(3).max(15).default(5),
    });

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid quiz settings" }, { status: 400 });

    const { subject, topic, difficulty, count } = parsed.data;

    const raw = await askGemini(
      `Create exactly ${count} MCQ questions for ${subject}, topic ${topic}, difficulty ${difficulty}.
Return ONLY JSON: {"questions":[{"question":"...","options":["A","B","C","D"],"correctAnswer":"exact option text","explanation":"...","topic":"..."}]}`
    );

    const generated = extractJson(raw);
    if (!Array.isArray(generated.questions) || generated.questions.length < count) {
      throw new Error("AI generated incomplete quiz");
    }

    const quiz = await prisma.quiz.create({
      data: {
        userId: user.id,
        title: `${subject}: ${topic}`,
        subject,
        topic,
        difficulty,
        questions: {
          create: generated.questions.slice(0, count).map((q: any) => ({
            question: String(q.question),
            options: Array.isArray(q.options) ? q.options : [],
            correctAnswer: String(q.correctAnswer),
            explanation: String(q.explanation),
            topic: String(q.topic || topic),
          })),
        },
      },
      include: { questions: true },
    });

    return NextResponse.json({
      quiz: {
        ...quiz,
        questions: quiz.questions.map((q) => ({
          id: q.id,
          question: q.question,
          options: q.options,
          topic: q.topic,
        })),
      },
    });
  } catch (error) {
    console.error("Quiz generation:", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Quiz generation failed"
    }, { status: 500 });
  }
}
