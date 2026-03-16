import { getDashboardStats, getAllClients, getAllProjects, getAllInvoices } from "@/lib/db";
import Link from "next/link";

function euro(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n);
}

function statusLabel(s: string) {
  const map: Record<string, string> = {
    planning: "Planning",
    in_progress: "In uitvoering",
    review: "Review",
    completed: "Afgerond",
    draft: "Concept",
    sent: "Verstuurd",
    paid: "Betaald",
    overdue: "Verlopen",
  };
  return map[s] ?? s;
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats();
  const clients = await getAllClients();
  const projects = (await getAllProjects()).slice(-5).reverse();
  const invoices = (await getAllInvoices())
    .filter((i) => i.status === "sent" || i.status === "overdue")
    .slice(0, 5);

  // Map client ids to names
  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Overzicht van je bureau</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Klanten"
          value={stats.clients}
          color="blue"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatCard
          label="Actieve Projecten"
          value={stats.activeProjects}
          color="purple"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
            </svg>
          }
        />
        <StatCard
          label="Openstaande Facturen"
          value={euro(stats.openTotal)}
          color="orange"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Totaal Ontvangen"
          value={euro(stats.paidTotal)}
          color="green"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        {/* Recent projects */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Recente Projecten</h2>
            <Link href="/admin/projects" className="text-orange-600 text-sm hover:underline">
              Alle projecten
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="text-slate-400 text-sm">Nog geen projecten.</p>
          ) : (
            <div className="space-y-3">
              {projects.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{p.name}</p>
                    <p className="text-xs text-slate-400">{clientMap[p.client_id]?.name ?? "—"}</p>
                  </div>
                  <span className={`badge-${p.status}`}>{statusLabel(p.status)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Open invoices */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Openstaande Facturen</h2>
            <Link href="/admin/invoices" className="text-orange-600 text-sm hover:underline">
              Alle facturen
            </Link>
          </div>
          {invoices.length === 0 ? (
            <p className="text-slate-400 text-sm">Geen openstaande facturen.</p>
          ) : (
            <div className="space-y-3">
              {invoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{inv.invoice_number}</p>
                    <p className="text-xs text-slate-400">{clientMap[inv.client_id]?.name ?? "—"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">{euro(inv.total)}</p>
                    <span className={`badge-${inv.status}`}>{statusLabel(inv.status)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: string | number;
  color: "blue" | "purple" | "orange" | "green";
  icon: React.ReactNode;
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="card flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-slate-500 text-xs">{label}</p>
        <p className="text-xl font-bold text-slate-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}
