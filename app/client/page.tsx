import { getSessionUser } from "@/lib/auth";
import { getProjectsByClient, getInvoicesByClient } from "@/lib/db";
import Link from "next/link";

function euro(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n);
}

const projectStatusLabel: Record<string, string> = {
  planning: "Planning",
  in_progress: "In uitvoering",
  review: "Review",
  completed: "Afgerond",
};

const invoiceStatusLabel: Record<string, string> = {
  draft: "Concept",
  sent: "Verstuurd",
  paid: "Betaald",
  overdue: "Verlopen",
};

export default async function ClientDashboard() {
  const session = await getSessionUser();
  if (!session) return null;

  const projects = await getProjectsByClient(session.id);
  const invoices = await getInvoicesByClient(session.id);

  const activeProjects = projects.filter((p) => p.status !== "completed");
  const openInvoices = invoices.filter((i) => i.status === "sent" || i.status === "overdue");
  const openTotal = openInvoices.reduce((s, i) => s + i.total, 0);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Welkom, {session.name}</h1>
        <p className="text-slate-500 text-sm mt-1">Overzicht van uw projecten en facturen</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
            </svg>
          </div>
          <div>
            <p className="text-slate-500 text-xs">Actieve projecten</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{activeProjects.length}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
            </svg>
          </div>
          <div>
            <p className="text-slate-500 text-xs">Openstaand</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{euro(openTotal)}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <p className="text-slate-500 text-xs">Totaal facturen</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{invoices.length}</p>
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        {/* Projects */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Mijn Projecten</h2>
            <Link href="/client/projects" className="text-orange-600 text-sm hover:underline">
              Alle projecten
            </Link>
          </div>

          {projects.length === 0 ? (
            <p className="text-slate-400 text-sm">Nog geen projecten.</p>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 4).map((p) => (
                <Link
                  key={p.id}
                  href={`/client/projects/${p.id}`}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{p.name}</p>
                    {p.website_url && (
                      <p className="text-xs text-orange-500 truncate max-w-xs">{p.website_url}</p>
                    )}
                  </div>
                  <span className={`badge-${p.status}`}>{projectStatusLabel[p.status]}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Invoices */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Recente Facturen</h2>
            <Link href="/client/invoices" className="text-orange-600 text-sm hover:underline">
              Alle facturen
            </Link>
          </div>

          {invoices.length === 0 ? (
            <p className="text-slate-400 text-sm">Nog geen facturen.</p>
          ) : (
            <div className="space-y-3">
              {invoices.slice(-5).reverse().map((inv) => (
                <Link
                  key={inv.id}
                  href={`/client/invoices/${inv.id}`}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{inv.invoice_number}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(inv.created_at).toLocaleDateString("nl-NL")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">{euro(inv.total)}</p>
                    <span className={`badge-${inv.status}`}>{invoiceStatusLabel[inv.status]}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
