"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Client {
  id: number;
  name: string;
  company?: string;
}

export default function NewProjectPage() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState({
    client_id: "",
    name: "",
    description: "",
    status: "planning",
    website_url: "",
    start_date: "",
    deadline: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/clients")
      .then((r) => r.json())
      .then((d) => { if (d.success) setClients(d.clients); });
  }, []);

  function change(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setSaving(false);

    if (!data.success) { setError(data.error ?? "Opslaan mislukt"); return; }
    router.push("/admin/projects");
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/projects" className="text-slate-400 hover:text-slate-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nieuw project</h1>
          <p className="text-slate-500 text-sm">Voeg een nieuw websiteproject toe</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="label">Klant *</label>
          <select name="client_id" className="input" value={form.client_id} onChange={change} required>
            <option value="">Selecteer klant...</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}{c.company ? ` (${c.company})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Projectnaam *</label>
          <input name="name" className="input" value={form.name} onChange={change} required placeholder="Nieuwe website bedrijfsnaam.nl" />
        </div>

        <div>
          <label className="label">Beschrijving</label>
          <textarea
            name="description"
            className="input min-h-[80px] resize-y"
            value={form.description}
            onChange={change}
            placeholder="Omschrijving van het project..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Status</label>
            <select name="status" className="input" value={form.status} onChange={change}>
              <option value="planning">Planning</option>
              <option value="in_progress">In uitvoering</option>
              <option value="review">Review</option>
              <option value="completed">Afgerond</option>
            </select>
          </div>
          <div>
            <label className="label">Website URL</label>
            <input name="website_url" type="url" className="input" value={form.website_url} onChange={change} placeholder="https://klant.nl" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Startdatum</label>
            <input name="start_date" type="date" className="input" value={form.start_date} onChange={change} />
          </div>
          <div>
            <label className="label">Deadline</label>
            <input name="deadline" type="date" className="input" value={form.deadline} onChange={change} />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2">{error}</div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? "Opslaan..." : "Project aanmaken"}
          </button>
          <Link href="/admin/projects" className="btn-secondary">Annuleren</Link>
        </div>
      </form>
    </div>
  );
}
