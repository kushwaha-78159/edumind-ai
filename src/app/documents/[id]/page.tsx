import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DocumentChat from "@/components/modules/document-chat";

export const instant = false;

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const doc = await prisma.document.findFirst({
    where: { id, userId: user.id },
    select: { id: true, title: true },
  });
  if (!doc) notFound();
  return <DocumentChat documentId={doc.id} title={doc.title} />;
}
