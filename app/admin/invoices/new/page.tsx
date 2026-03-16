"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Client { id: number; name: string; company?: string; address?: string; }
interface Item { description: string; quantity: number; price: number; }

function euro(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n);
}

export default function NewInvoicePage() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState({
    client_id: "",
    tax_rate: "21",
    due_date: "",
    notes: "",
    status: "draft",
  });
  const [items, setItems] = useState<Item[]>([
    { description: "", quantity: 1, price: 0 },
  ]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/clients")
      .then((r) => r.json())
      .then((d) => { if (d.success) setClients(d.clients); });
  }, []);

  const subtotal = items.reduce((s, i) => s + i.quantity * i.price, 0);
  const taxAmount = (subtotal * Number(form.tax_rate)) / 100;
  const total = subtotal + taxAmount;

  function addItem() {
    setItems([...items, { description: "", quantity: 1, price: 0 }]);
  }

  function removeItem(idx: number) {
    setItems(items.filter((_, i) => i !== idx));
  }

  function updateItem(idx: number, field: keyof Item, value: string) {
    const updated = [...items];
    if (field === "quantity" || field === "price") {
      (updated[idx][field] as number) = Number(value);
    } else {
      updated[idx][field] = value;
    }
    setItems(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.some((i) => !i.description)) {
      setError("Vul alle omschrijvingen in");
      return;
    }
    setSaving(true);
    setError("");

    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, items }),
    });

    const data = await res.json();
    setSaving(false);

    if (!data.success) { setError(data.error ?? "Opslaan mislukt"); return; }
    router.push(`/admin/invoices/${data.invoice.id}`);
  }

  const selectedClient = clients.find((c) => String(c.id) === form.client_id);

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/invoices" className="text-slate-400 hover:text-slate-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nieuwe factuur</h1>
          <p className="text-slate-500 text-sm">Maak een nieuwe factuur aan</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Client + settings */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-slate-800">Factuurgegevens</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Klant *</label>
              <select
                className="input"
                value={form.client_id}
                onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                required
              >
                <option value="">Selecteer klant...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}{c.company ? ` (${c.company})` : ""}
                  </option>
                ))}
              </select>
              {selectedClient?.address && (
                <p className="text-xs text-slate-400 mt-1">{selectedClient.address}</p>
              )}
            </div>
            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="draft">Concept</option>
                <option value="sent">Direct versturen</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Vervaldatum</label>
              <input
                type="date"
                className="input"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              />
            </div>
            <div>
              <label className="label">BTW %</label>
              <select
                className="input"
                value={form.tax_rate}
                onChange={(e) => setForm({ ...form, tax_rate: e.target.value })}
              >
                <option value="0">0%</option>
                <option value="9">9%</option>
                <option value="21">21%</option>
              </select>
            </div>
          </div>
        </div>

        {/* Line items */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-slate-800">Regels</h2>

          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-start">
                <div className="col-span-6">
                  {idx === 0 && <label className="label">Omschrijving</label>}
                  <input
                    className="input"
                    placeholder="Omschrijving dienst of product"
                    value={item.description}
                    onChange={(e) => updateItem(idx, "description", e.target.value)}
                    required
                  />
                </div>
                <div className="col-span-2">
                  {idx === 0 && <label className="label">Aantal</label>}
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    className="input"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, "quantity", e.target.value)}
                  />
                </div>
                <div className="col-span-3">
                  {idx === 0 && <label className="label">Prijs (ex. BTW)</label>}
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input"
                    value={item.price}
                    onChange={(e) => updateItem(idx, "price", e.target.value)}
                  />
                </div>
                <div className={`col-span-1 flex items-${idx === 0 ? "end pb-1" : "center"}`}>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-red-400 hover:text-red-600 w-full flex justify-center"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={addItem} className="btn-secondary text-xs">
            + Regel toevoegen
          </button>

          {/* Totals */}
          <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotaal</span>
              <span>{euro(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>BTW ({form.tax_rate}%)</span>
              <span>{euro(taxAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-800 font-bold text-base">
              <span>Totaal</span>
              <span>{euro(total)}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="card">
          <label className="label">Notities / betalingsinstructies</label>
          <textarea
            className="input min-h-[80px] resize-y"
            placeholder="Betaling graag binnen 14 dagen na factuurdatum..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2">{error}</div>
        )}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? "Opslaan..." : "Factuur aanmaken"}
          </button>
          <Link href="/admin/invoices" className="btn-secondary">Annuleren</Link>
        </div>
      </form>
    </div>
  );
}
