import { redirect } from "next/navigation";
import Sidebar from "@/components/dashboard/sidebar";
import { getCurrentUser } from "@/lib/auth";

export const instant = false;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-panel">{children}</main>
    </div>
  );
}
