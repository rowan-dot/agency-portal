"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Client {
  id: number;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  created_at: string;
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function load() {
    const res = await fetch("/api/clients");
    const data = await res.json();
    if (data.success) setClients(data.clients);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Klant "${name}" verwijderen? Dit kan niet ongedaan worden.`)) return;
    await fetch(`/api/clients/${id}`, { method: "DELETE" });
    load();
  }

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.company ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Klanten</h1>
          <p className="text-slate-500 text-sm mt-1">{clients.length} klanten totaal</p>
        </div>
        <Link href="/admin/clients/new" className="btn-primary">
          + Nieuwe klant
        </Link>
      </div>

      <div className="card">
        <div className="mb-4">
          <input
            type="text"
            className="input max-w-xs"
            placeholder="Zoeken..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm py-4">Laden...</p>
        ) : filtered.length === 0 ? (
          <p className="text-slate-400 text-sm py-4">Geen klanten gevonden.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 text-slate-500 font-medium">Naam</th>
                  <th className="text-left py-3 text-slate-500 font-medium">Bedrijf</th>
                  <th className="text-left py-3 text-slate-500 font-medium">E-mail</th>
                  <th className="text-left py-3 text-slate-500 font-medium">Telefoon</th>
                  <th className="text-left py-3 text-slate-500 font-medium">Aangemaakt</th>
                  <th className="py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 font-medium text-slate-800">{c.name}</td>
                    <td className="py-3 text-slate-600">{c.company ?? "—"}</td>
                    <td className="py-3 text-slate-600">{c.email}</td>
                    <td className="py-3 text-slate-600">{c.phone ?? "—"}</td>
                    <td className="py-3 text-slate-400">
                      {new Date(c.created_at).toLocaleDateString("nl-NL")}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <Link
                          href={`/admin/clients/${c.id}`}
                          className="text-orange-600 hover:underline text-xs"
                        >
                          Bewerken
                        </Link>
                        <button
                          onClick={() => handleDelete(c.id, c.name)}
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
