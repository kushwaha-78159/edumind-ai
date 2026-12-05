import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { askGemini, extractJson } from "@/lib/gemini";
import { z } from "zod";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const topics = await prisma.topicMastery.findMany({
    where: { userId: user.id },
    orderBy: { subject: "asc" },
  });

  return NextResponse.json({ topics });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const schema = z.object({
      subject: z.string().min(1).max(80),
      topic: z.string().min(1).max(150),
    });

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid topic" }, { status: 400 });

    const raw = await askGemini(
      `Create a concept map for subject ${parsed.data.subject}, topic ${parsed.data.topic}.
Return ONLY JSON: {"concepts":[{"name":"...","description":"...","relatedTo":["..."]}]}.
Create 6 to 10 concepts.`
    );

    const graph = extractJson(raw);
    return NextResponse.json({ graph });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Knowledge graph failed"
    }, { status: 500 });
  }
}
