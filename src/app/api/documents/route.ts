import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const documents = await prisma.document.findMany({
    where: { userId: user.id },
    select: {
      id: true, title: true, fileName: true, mimeType: true,
      fileSize: true, status: true, createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ documents });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Select a file first." }, { status: 400 });
    }

    const allowed = [
      "application/pdf",
      "text/plain",
      "text/markdown",
    ];

    if (!allowed.includes(file.type)) {
      return NextResponse.json({
        error: "Currently supported formats: PDF, TXT and Markdown."
      }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Maximum file size is 10 MB." }, { status: 400 });
    }

    let extracted = "";

    if (file.type === "application/pdf") {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const buffer = new Uint8Array(await file.arrayBuffer());
      const pdf = await pdfjs.getDocument({ data: buffer }).promise;

      if (pdf.numPages > 100) {
        return NextResponse.json({ error: "PDF cannot exceed 100 pages." }, { status: 400 });
      }

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const text = content.items
          .map((item: any) => "str" in item ? item.str : "")
          .join(" ");

        extracted += `\n[Page ${pageNumber}]\n${text}\n`;
      }
    } else {
      extracted = await file.text();
    }

    if (!extracted.trim()) {
      return NextResponse.json({
        error: "No readable text found. Scanned PDFs need OCR."
      }, { status: 400 });
    }

    const document = await prisma.document.create({
      data: {
        userId: user.id,
        title: file.name.replace(/\.[^.]+$/, ""),
        fileName: file.name,
        mimeType: file.type,
        fileSize: file.size,
        extractedText: extracted.slice(0, 500000),
        status: "READY",
        chunks: {
          create: extracted.match(/[\s\S]{1,2500}/g)?.slice(0, 200).map((content, index) => ({
            content,
            chunkIndex: index,
          })) || [],
        },
      },
      select: { id: true, title: true, status: true },
    });

    return NextResponse.json({ document });
  } catch (error) {
    console.error("Document upload:", error);
    return NextResponse.json({ error: "Document processing failed." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await request.json();

  const result = await prisma.document.deleteMany({
    where: { id, userId: user.id },
  });

  return NextResponse.json({ success: result.count > 0 });
}
