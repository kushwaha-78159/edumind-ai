import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import Workspace from "@/components/modules/workspace";

export const instant = false;

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if ("admin" === "admin" && user.role !== "ADMIN") redirect("/dashboard");

  return <Workspace module="admin" />;
}
