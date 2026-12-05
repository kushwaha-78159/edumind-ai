import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  message: z.string().trim().min(1).max(4000),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().max(4000),
  })).max(12).optional(),
  language: z.enum(["English", "Hindi", "Hinglish"]).default("Hinglish"),
  sessionId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please enter a valid question." }, { status: 400 });

    const { message, history = [], language, sessionId } = parsed.data;
    const user = await getCurrentUser();
    let activeSessionId: string | null = null;

    if (user) {
      if (sessionId) {
        const existing = await prisma.chatSession.findFirst({
          where: { id: sessionId, userId: user.id },
          select: { id: true },
        });
        if (!existing) return NextResponse.json({ error: "Chat session not found." }, { status: 404 });
        activeSessionId = existing.id;
      } else {
        const session = await prisma.chatSession.create({
          data: { userId: user.id, title: message.slice(0, 75) },
        });
        activeSessionId = session.id;
      }

      await prisma.chatMessage.create({
        data: { sessionId: activeSessionId, role: "user", content: message },
      });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) return NextResponse.json({ error: "GEMINI_API_KEY missing hai." }, { status: 503 });

    const conversation = [
      ...history.slice(-10).map((item) => `${item.role === "user" ? "Student" : "Teacher"}: ${item.content}`),
      `Student: ${message}`,
    ].join("\n\n");

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        model: "gemini-3.5-flash-lite",
        input: conversation,
        system_instruction: `You are EduMind AI, an expert personal teacher for Indian students.
Teach step by step with simple examples. Use clear headings and bullet points.
Correct misconceptions politely. Explain reasoning. Never invent facts.
Reply in ${language}. For Hinglish, naturally mix Hindi and English.
Be friendly, encouraging and educational.`,
      }),
      signal: AbortSignal.timeout(60000),
    });

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json({ error: data?.error?.message || "Gemini API failed." }, { status: response.status });
    }

    const reply = data.output_text || data.steps
      ?.filter((step: { type?: string }) => step.type === "model_output")
      ?.flatMap((step: { content?: { text?: string }[] }) => step.content || [])
      ?.map((part: { text?: string }) => part.text || "")
      ?.join("\n");

    if (!reply?.trim()) return NextResponse.json({ error: "AI returned an empty response." }, { status: 502 });

    if (user && activeSessionId) {
      await prisma.chatMessage.create({
        data: { sessionId: activeSessionId, role: "assistant", content: reply.trim() },
      });
      await prisma.chatSession.update({
        where: { id: activeSessionId },
        data: { updatedAt: new Date() },
      });
    }

    return NextResponse.json({ reply: reply.trim(), sessionId: activeSessionId });
  } catch (error) {
    console.error("AI Teacher:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "AI service unavailable." }, { status: 500 });
  }
}
