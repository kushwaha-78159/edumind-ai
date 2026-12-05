import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.userProfile.findUnique({
    where: { userId: user.id },
  });

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email },
    profile,
  });
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const schema = z.object({
    name: z.string().min(2).max(60),
    className: z.string().max(40).optional(),
    board: z.string().max(80).optional(),
    subjects: z.array(z.string().max(50)).max(20).optional(),
    language: z.enum(["en", "hi", "hinglish"]).optional(),
    dailyStudyMins: z.number().int().min(15).max(720).optional(),
    examDate: z.string().optional(),
  });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });

  const { name, ...profileData } = parsed.data;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      profile: {
        upsert: {
          create: {
            className: profileData.className,
            board: profileData.board,
            subjects: profileData.subjects || [],
            language: profileData.language || "en",
            dailyStudyMins: profileData.dailyStudyMins || 120,
            examDate: profileData.examDate ? new Date(profileData.examDate) : null,
          },
          update: {
            ...profileData,
            examDate: profileData.examDate ? new Date(profileData.examDate) : null,
          },
        },
      },
    },
  });

  return NextResponse.json({ success: true });
}
