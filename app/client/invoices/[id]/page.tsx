import { getSessionUser } from "@/lib/auth";
import { findInvoiceById, findUserById } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import PrintButton from "./PrintButton";

function euro(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n);
}

const statusLabel: Record<string, string> = {
  draft: "Concept", sent: "Verstuurd", paid: "Betaald", overdue: "Verlopen",
};

export default async function ClientInvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) redirect("/");

  const { id } = await params;
  const invoice = await findInvoiceById(Number(id));
  if (!invoice || invoice.client_id !== session.id) notFound();

  const client = await findUserById(invoice.client_id);
  const agencyName = process.env.NEXT_PUBLIC_AGENCY_NAME ?? "WebTijger";

  return (
    <>
      <div className="no-print p-8 pb-0">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/client/invoices" className="text-slate-400 hover:text-slate-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Factuur {invoice.invoice_number}</h1>
              <span className={`badge-${invoice.status}`}>{statusLabel[invoice.status]}</span>
            </div>
          </div>
          <PrintButton />
        </div>
      </div>

      <div className="p-8">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-slate-900 text-white px-8 py-6 flex items-start justify-between">
            <div>
              <p className="text-2xl font-bold">{agencyName}</p>
              <p className="text-slate-400 text-sm mt-1">FACTUUR</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold">{invoice.invoice_number}</p>
              <p className="text-slate-400 text-sm">{new Date(invoice.created_at).toLocaleDateString("nl-NL")}</p>
              {invoice.due_date && (
                <p className="text-slate-400 text-sm">
                  Vervalt: {new Date(invoice.due_date).toLocaleDateString("nl-NL")}
                </p>
              )}
            </div>
          </div>

          {/* Addresses */}
          <div className="px-8 py-6 grid grid-cols-2 gap-8 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Van</p>
              <p className="font-semibold text-slate-800">{agencyName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Aan</p>
              <p className="font-semibold text-slate-800">{client?.name}</p>
              {client?.company && <p className="text-slate-600 text-sm">{client.company}</p>}
              {client?.address && <p className="text-slate-600 text-sm">{client.address}</p>}
              {client?.email && <p className="text-slate-600 text-sm">{client.email}</p>}
            </div>
          </div>

          {/* Items */}
          <div className="px-8 py-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 text-slate-500 font-medium">Omschrijving</th>
                  <th className="text-right py-2 text-slate-500 font-medium">Aantal</th>
                  <th className="text-right py-2 text-slate-500 font-medium">Prijs</th>
                  <th className="text-right py-2 text-slate-500 font-medium">Totaal</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-3 text-slate-800">{item.description}</td>
                    <td className="py-3 text-right text-slate-600">{item.quantity}</td>
                    <td className="py-3 text-right text-slate-600">{euro(item.price)}</td>
                    <td className="py-3 text-right font-medium text-slate-800">
                      {euro(item.quantity * item.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 flex justify-end">
              <div className="w-64 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotaal</span>
                  <span>{euro(invoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>BTW ({invoice.tax_rate}%)</span>
                  <span>{euro(invoice.tax_amount)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-200 pt-2">
                  <span>Totaal</span>
                  <span>{euro(invoice.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="px-8 pb-6 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Notities</p>
              <p className="text-slate-600 text-sm whitespace-pre-wrap">{invoice.notes}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
