import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { findUserById } from "@/lib/db";
import ClientSidebar from "@/components/ClientSidebar";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionUser();
  if (!session || session.role !== "client") redirect("/");

  const user = await findUserById(session.id);

  return (
    <div className="flex min-h-screen">
      <ClientSidebar userName={session.name} company={user?.company} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
