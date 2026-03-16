import { getSessionUser } from "@/lib/auth";
import { getInvoicesByClient } from "@/lib/db";
import Link from "next/link";

function euro(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n);
}

const statusLabel: Record<string, string> = {
  draft: "Concept", sent: "Verstuurd", paid: "Betaald", overdue: "Verlopen",
};

export default async function ClientInvoicesPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const invoices = (await getInvoicesByClient(session.id)).reverse();

  const openAmount = invoices
    .filter((i) => i.status === "sent" || i.status === "overdue")
    .reduce((s, i) => s + i.total, 0);

  const paidAmount = invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.total, 0);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Facturen</h1>
        <p className="text-slate-500 text-sm mt-1">{invoices.length} facturen</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 mb-8 max-w-lg">
        <div className="card">
          <p className="text-slate-500 text-xs">Openstaand</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">{euro(openAmount)}</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-xs">Betaald</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{euro(paidAmount)}</p>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-400">Nog geen facturen.</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 text-slate-500 font-medium">Factuur</th>
                <th className="text-left py-3 text-slate-500 font-medium">Datum</th>
                <th className="text-left py-3 text-slate-500 font-medium">Vervaldatum</th>
                <th className="text-left py-3 text-slate-500 font-medium">Bedrag</th>
                <th className="text-left py-3 text-slate-500 font-medium">Status</th>
                <th className="py-3" />
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 font-medium text-slate-800">{inv.invoice_number}</td>
                  <td className="py-3 text-slate-600">
                    {new Date(inv.created_at).toLocaleDateString("nl-NL")}
                  </td>
                  <td className="py-3 text-slate-600">
                    {inv.due_date ? new Date(inv.due_date).toLocaleDateString("nl-NL") : "—"}
                  </td>
                  <td className="py-3 font-semibold text-slate-800">{euro(inv.total)}</td>
                  <td className="py-3">
                    <span className={`badge-${inv.status}`}>{statusLabel[inv.status]}</span>
                  </td>
                  <td className="py-3 text-right">
                    <Link href={`/client/invoices/${inv.id}`} className="text-orange-600 hover:underline text-xs">
                      Bekijken
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
