import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { askGemini, extractJson } from "@/lib/gemini";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Login required." }, { status: 401 });

  try {
    const body = await request.json().catch(() => ({}));
    const days = z.number().int().min(1).max(14).catch(7).parse(body.days);
    const profile = await prisma.userProfile.findUnique({ where: { userId: user.id } });
    const mastery = await prisma.topicMastery.findMany({
      where: { userId: user.id }, orderBy: { mastery: "asc" }, take: 12,
    });

    const subjects = profile?.subjects?.length ? profile.subjects : ["Physics", "Chemistry", "Biology"];
    const now = new Date();
    const prompt = `Create a realistic ${days}-day study plan for an Indian student.
Subjects: ${subjects.join(", ")}.
Class: ${profile?.className || "12"}; Board: ${profile?.board || "CBSE"}.
Daily available minutes: ${profile?.dailyStudyMins || 120}.
Exam date: ${profile?.examDate?.toISOString().slice(0,10) || "Not specified"}.
Weak topics and mastery: ${mastery.map(m => `${m.subject}: ${m.topic} (${m.mastery}%)`).join("; ") || "No data yet"}.
Starting date: ${now.toISOString()}.
Return ONLY valid JSON: {"title":"...","tasks":[{"day":1,"title":"...","subject":"...","topic":"...","duration":45}]}.
Create 1-3 manageable tasks per day, total daily duration within the available minutes. day must be from 1 to ${days}.`;

    const raw = await askGemini(prompt, "You are an expert evidence-based study planner. Return valid JSON only.");
    const generated = extractJson(raw);
    if (!Array.isArray(generated.tasks) || !generated.tasks.length) throw new Error("AI did not generate valid study tasks.");

    const tasks = generated.tasks.slice(0, 40).map((task: any) => {
      const day = Math.max(1, Math.min(days, Number(task.day) || 1));
      const scheduledAt = new Date(now);
      scheduledAt.setDate(now.getDate() + day - 1);
      scheduledAt.setHours(17, 0, 0, 0);
      return {
        title: String(task.title || "Study session").slice(0, 150),
        subject: String(task.subject || subjects[0]).slice(0, 80),
        topic: String(task.topic || "Revision").slice(0, 150),
        duration: Math.max(5, Math.min(600, Number(task.duration) || 45)),
        scheduledAt,
      };
    });

    const endDate = new Date(now);
    endDate.setDate(endDate.getDate() + days);
    const plan = await prisma.studyPlan.create({
      data: {
        userId: user.id,
        title: String(generated.title || "AI Personalized Study Plan").slice(0, 120),
        startDate: now,
        endDate,
        tasks: { create: tasks },
      },
      include: { tasks: { orderBy: { scheduledAt: "asc" } } },
    });
    return NextResponse.json({ plan });
  } catch (error) {
    console.error("AI planner:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not generate plan." }, { status: 500 });
  }
}
