import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(150),
  password: z.string().min(8).max(72),
  className: z.string().trim().max(40).optional(),
  board: z.string().trim().max(60).optional(),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid details." }, { status: 400 });
    }

    const { name, email, password, className, board } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json({ error: "This email is already registered. Please log in." }, { status: 409 });
    }

    const passwordHash = await hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: passwordHash,
        profile: {
          create: {
            className: className || null,
            board: board || null,
            subjects: [],
            language: "en",
            dailyStudyMins: 120,
          },
        },
      },
      select: { id: true, name: true, email: true },
    });

    await createSession(user.id);
    return NextResponse.json({ message: "Account created successfully.", user }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Could not create account. Please try again." }, { status: 500 });
  }
}
