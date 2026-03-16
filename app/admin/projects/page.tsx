"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Project {
  id: number;
  client_id: number;
  name: string;
  status: string;
  website_url?: string;
  deadline?: string;
  created_at: string;
}

interface Client {
  id: number;
  name: string;
  company?: string;
}

const statusOptions = [
  { value: "planning", label: "Planning" },
  { value: "in_progress", label: "In uitvoering" },
  { value: "review", label: "Review" },
  { value: "completed", label: "Afgerond" },
];

function statusLabel(s: string) {
  return statusOptions.find((o) => o.value === s)?.label ?? s;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  async function load() {
    const [pr, cr] = await Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/clients").then((r) => r.json()),
    ]);
    if (pr.success) setProjects(pr.projects);
    if (cr.success) setClients(cr.clients);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));

  async function changeStatus(id: number, status: string) {
    await fetch(`/api/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Project "${name}" verwijderen?`)) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    load();
  }

  const filtered =
    filter === "all" ? projects : projects.filter((p) => p.status === filter);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projecten</h1>
          <p className="text-slate-500 text-sm mt-1">{projects.length} projecten totaal</p>
        </div>
        <Link href="/admin/projects/new" className="btn-primary">
          + Nieuw project
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[{ value: "all", label: "Alle" }, ...statusOptions].map((o) => (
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

      {loading ? (
        <p className="text-slate-400 text-sm">Laden...</p>
      ) : (
        <div className="grid gap-4">
          {filtered.length === 0 && (
            <p className="text-slate-400 text-sm">Geen projecten gevonden.</p>
          )}
          {filtered.map((p) => (
            <div key={p.id} className="card flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center shrink-0 text-purple-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800">{p.name}</p>
                <p className="text-sm text-slate-400">
                  {clientMap[p.client_id]?.name ?? "Onbekende klant"}
                  {clientMap[p.client_id]?.company && ` — ${clientMap[p.client_id].company}`}
                </p>
                {p.website_url && (
                  <a
                    href={p.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-orange-500 hover:underline truncate block mt-0.5"
                  >
                    {p.website_url}
                  </a>
                )}
              </div>

              <div className="flex items-center gap-3">
                {p.deadline && (
                  <span className="text-xs text-slate-400">
                    Deadline: {new Date(p.deadline).toLocaleDateString("nl-NL")}
                  </span>
                )}

                <select
                  value={p.status}
                  onChange={(e) => changeStatus(p.id, e.target.value)}
                  className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {statusOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>

                <Link
                  href={`/admin/projects/${p.id}`}
                  className="text-orange-600 hover:underline text-xs"
                >
                  Bewerken
                </Link>
                <button
                  onClick={() => handleDelete(p.id, p.name)}
                  className="text-red-500 hover:underline text-xs"
                >
                  Verwijderen
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
