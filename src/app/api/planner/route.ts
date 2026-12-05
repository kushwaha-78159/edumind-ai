import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plans = await prisma.studyPlan.findMany({
    where: { userId: user.id },
    include: { tasks: { orderBy: { scheduledAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ plans });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const schema = z.object({
      title: z.string().min(2).max(120),
      tasks: z.array(z.object({
        title: z.string().min(2).max(150),
        subject: z.string().min(1).max(80),
        topic: z.string().min(1).max(150),
        scheduledAt: z.string(),
        duration: z.number().int().min(5).max(600),
      })).min(1).max(50),
    });

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid plan data" }, { status: 400 });

    const today = new Date();
    const end = new Date(today);
    end.setDate(end.getDate() + 30);

    const plan = await prisma.studyPlan.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        startDate: today,
        endDate: end,
        tasks: {
          create: parsed.data.tasks.map((task) => ({
            ...task,
            scheduledAt: new Date(task.scheduledAt),
          })),
        },
      },
      include: { tasks: true },
    });

    return NextResponse.json({ plan });
  } catch (error) {
    console.error("Planner:", error);
    return NextResponse.json({ error: "Could not create study plan" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { taskId, completed } = await request.json();

  const task = await prisma.studyTask.findFirst({
    where: { id: taskId, plan: { userId: user.id } },
  });

  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });

  const updated = await prisma.studyTask.update({
    where: { id: taskId },
    data: { status: completed ? "COMPLETED" : "PENDING" },
  });

  return NextResponse.json({ task: updated });
}
