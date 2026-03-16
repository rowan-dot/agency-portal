"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface InvoiceItem { description: string; quantity: number; price: number; }
interface Invoice {
  id: number;
  client_id: number;
  invoice_number: string;
  items: InvoiceItem[];
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  status: string;
  due_date?: string;
  notes?: string;
  created_at: string;
}
interface Client { id: number; name: string; company?: string; address?: string; email?: string; phone?: string; }

function euro(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n);
}

const statusMap: Record<string, string> = {
  draft: "Concept", sent: "Verstuurd", paid: "Betaald", overdue: "Verlopen",
};

export default function InvoiceDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch(`/api/invoices/${id}`);
    const data = await res.json();
    if (!data.success) return;
    setInvoice(data.invoice);
    const cr = await fetch(`/api/clients/${data.invoice.client_id}`);
    const cd = await cr.json();
    if (cd.success) setClient(cd.client);
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  async function changeStatus(status: string) {
    await fetch(`/api/invoices/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  function handlePrint() {
    window.print();
  }

  if (loading) return <div className="p-8 text-slate-400">Laden...</div>;
  if (!invoice) return <div className="p-8 text-slate-400">Factuur niet gevonden.</div>;

  const agencyName = process.env.NEXT_PUBLIC_AGENCY_NAME ?? "WebBureau";

  return (
    <>
      {/* Action bar — hidden during print */}
      <div className="no-print p-8 pb-0">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/admin/invoices" className="text-slate-400 hover:text-slate-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Factuur {invoice.invoice_number}</h1>
              <p className="text-slate-500 text-sm">{client?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={invoice.status}
              onChange={(e) => changeStatus(e.target.value)}
              className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="draft">Concept</option>
              <option value="sent">Verstuurd</option>
              <option value="paid">Betaald</option>
              <option value="overdue">Verlopen</option>
            </select>
            <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Afdrukken / PDF
            </button>
          </div>
        </div>
      </div>

      {/* Invoice document */}
      <div className="p-8">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden" id="invoice-doc">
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

            {/* Totals */}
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

          {/* Notes */}
          {invoice.notes && (
            <div className="px-8 pb-6 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Notities</p>
              <p className="text-slate-600 text-sm whitespace-pre-wrap">{invoice.notes}</p>
            </div>
          )}

          {/* Status badge */}
          <div className="no-print px-8 pb-6">
            <span className={`badge-${invoice.status}`}>{statusMap[invoice.status]}</span>
          </div>
        </div>
      </div>
    </>
  );
}
