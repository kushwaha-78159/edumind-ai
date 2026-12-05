import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { askGemini } from "@/lib/gemini";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please login first." }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await request.json();
    const question = typeof body.question === "string" ? body.question.trim().slice(0, 2000) : "";
    if (!question) return NextResponse.json({ error: "Enter a question." }, { status: 400 });

    const doc = await prisma.document.findFirst({
      where: { id, userId: user.id, status: "READY" },
      select: { id: true, title: true, extractedText: true },
    });
    if (!doc) return NextResponse.json({ error: "Document not found." }, { status: 404 });

    const chunks = await prisma.documentChunk.findMany({
      where: { documentId: id },
      orderBy: { chunkIndex: "asc" },
      take: 100,
      select: { content: true, chunkIndex: true },
    });

    const terms = question.toLowerCase().split(/\W+/).filter((w: string) => w.length > 2);
    const ranked = chunks.map(c => ({
      ...c,
      score: terms.reduce((n: number, term: string) => n + (c.content.toLowerCase().includes(term) ? 1 : 0), 0),
    })).sort((a, b) => b.score - a.score).slice(0, 8);

    const contextText = ranked.length
      ? ranked.map(c => c.content).join("\n\n")
      : (doc.extractedText || "").slice(0, 18000);

    const answer = await askGemini(
      `DOCUMENT TITLE: ${doc.title}\n\nDOCUMENT EXCERPTS:\n${contextText}\n\nSTUDENT QUESTION: ${question}\n\nAnswer using only the supplied document excerpts. If the answer is not supported by the document, clearly say that it was not found in the uploaded document. Mention page references if they appear in the excerpts.`,
      "You are EduMind AI Document Tutor. Be accurate, student-friendly and grounded strictly in the provided document. Do not invent citations or facts."
    );

    return NextResponse.json({ answer, document: doc.title });
  } catch (error) {
    console.error("Document Q&A:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not answer from document." }, { status: 500 });
  }
}
