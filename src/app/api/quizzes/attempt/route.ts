import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const schema = z.object({
      quizId: z.string(),
      answers: z.record(z.string(), z.string()),
    });

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid submission" }, { status: 400 });

    const quiz = await prisma.quiz.findFirst({
      where: { id: parsed.data.quizId, userId: user.id },
      include: { questions: true },
    });

    if (!quiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    let correct = 0;
    const topicResults: Record<string, { correct: number; incorrect: number }> = {};

    for (const question of quiz.questions) {
      const topic = question.topic || quiz.topic;
      topicResults[topic] ||= { correct: 0, incorrect: 0 };

      if (parsed.data.answers[question.id] === question.correctAnswer) {
        correct++;
        topicResults[topic].correct++;
      } else {
        topicResults[topic].incorrect++;
      }
    }

    const total = quiz.questions.length;
    const incorrect = total - correct;
    const score = total ? (correct / total) * 100 : 0;

    const attempt = await prisma.quizAttempt.create({
      data: {
        userId: user.id,
        quizId: quiz.id,
        score,
        total,
        correct,
        incorrect,
        answers: parsed.data.answers,
      },
    });

    for (const [topic, result] of Object.entries(topicResults)) {
      const old = await prisma.topicMastery.findUnique({
        where: { userId_subject_topic: { userId: user.id, subject: quiz.subject, topic } },
      });

      const attempts = (old?.attempts || 0) + result.correct + result.incorrect;
      const mistakes = (old?.mistakes || 0) + result.incorrect;
      const accuracy = attempts ? ((attempts - mistakes) / attempts) * 100 : 0;

      await prisma.topicMastery.upsert({
        where: { userId_subject_topic: { userId: user.id, subject: quiz.subject, topic } },
        create: {
          userId: user.id,
          subject: quiz.subject,
          topic,
          attempts,
          mistakes,
          mastery: accuracy,
          level: accuracy >= 85 ? "MASTERED" : accuracy >= 60 ? "LEARNING" : "WEAK",
        },
        update: {
          attempts,
          mistakes,
          mastery: accuracy,
          level: accuracy >= 85 ? "MASTERED" : accuracy >= 60 ? "LEARNING" : "WEAK",
        },
      });
    }

    await prisma.learningActivity.create({
      data: {
        userId: user.id,
        type: "QUIZ",
        description: `Completed ${quiz.title}: ${correct}/${total}`,
      },
    });

    return NextResponse.json({
      attempt,
      correct,
      incorrect,
      total,
      score,
      topics: topicResults,
      review: quiz.questions.map((q) => ({
        question: q.question,
        selected: parsed.data.answers[q.id] || "",
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        isCorrect: parsed.data.answers[q.id] === q.correctAnswer,
      })),
    });
  } catch (error) {
    console.error("Quiz attempt:", error);
    return NextResponse.json({ error: "Could not submit quiz" }, { status: 500 });
  }
}
