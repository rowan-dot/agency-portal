"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Invoice {
  id: number;
  client_id: number;
  invoice_number: string;
  total: number;
  status: string;
  due_date?: string;
  created_at: string;
}

interface Client { id: number; name: string; company?: string; }

function euro(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n);
}

function statusLabel(s: string) {
  const map: Record<string, string> = {
    draft: "Concept", sent: "Verstuurd", paid: "Betaald", overdue: "Verlopen",
  };
  return map[s] ?? s;
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  async function load() {
    const [ir, cr] = await Promise.all([
      fetch("/api/invoices").then((r) => r.json()),
      fetch("/api/clients").then((r) => r.json()),
    ]);
    if (ir.success) setInvoices(ir.invoices.reverse());
    if (cr.success) setClients(cr.clients);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));

  async function changeStatus(id: number, status: string) {
    await fetch(`/api/invoices/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function handleDelete(id: number, num: string) {
    if (!confirm(`Factuur ${num} verwijderen?`)) return;
    await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    load();
  }

  const filtered = filter === "all" ? invoices : invoices.filter((i) => i.status === filter);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Facturen</h1>
          <p className="text-slate-500 text-sm mt-1">{invoices.length} facturen totaal</p>
        </div>
        <Link href="/admin/invoices/new" className="btn-primary">
          + Nieuwe factuur
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { value: "all", label: "Alle" },
          { value: "draft", label: "Concept" },
          { value: "sent", label: "Verstuurd" },
          { value: "paid", label: "Betaald" },
          { value: "overdue", label: "Verlopen" },
        ].map((o) => (
          <button
            key={o.value}
            onClick={() => setFilter(o.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === o.value
                ? "bg-orange-500 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <p className="text-slate-400 text-sm py-4">Laden...</p>
        ) : filtered.length === 0 ? (
          <p className="text-slate-400 text-sm py-4">Geen facturen gevonden.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 text-slate-500 font-medium">Nummer</th>
                  <th className="text-left py-3 text-slate-500 font-medium">Klant</th>
                  <th className="text-left py-3 text-slate-500 font-medium">Bedrag</th>
                  <th className="text-left py-3 text-slate-500 font-medium">Vervaldatum</th>
                  <th className="text-left py-3 text-slate-500 font-medium">Status</th>
                  <th className="py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => (
                  <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 font-medium text-slate-800">{inv.invoice_number}</td>
                    <td className="py-3 text-slate-600">
                      {clientMap[inv.client_id]?.name ?? "—"}
                      {clientMap[inv.client_id]?.company && (
                        <span className="text-slate-400"> · {clientMap[inv.client_id].company}</span>
                      )}
                    </td>
                    <td className="py-3 font-semibold text-slate-800">{euro(inv.total)}</td>
                    <td className="py-3 text-slate-500">
                      {inv.due_date ? new Date(inv.due_date).toLocaleDateString("nl-NL") : "—"}
                    </td>
                    <td className="py-3">
                      <select
                        value={inv.status}
                        onChange={(e) => changeStatus(inv.id, e.target.value)}
                        className="text-xs border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="draft">Concept</option>
                        <option value="sent">Verstuurd</option>
                        <option value="paid">Betaald</option>
                        <option value="overdue">Verlopen</option>
                      </select>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-3 justify-end">
                        <Link
                          href={`/admin/invoices/${inv.id}`}
                          className="text-orange-600 hover:underline text-xs"
                        >
                          Bekijken
                        </Link>
                        <button
                          onClick={() => handleDelete(inv.id, inv.invoice_number)}
                          className="text-red-500 hover:underline text-xs"
                        >
                          Verwijderen
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
