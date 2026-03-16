"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

export default function EditClientPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    company: "",
    phone: "",
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/clients/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setForm({
            name: data.client.name ?? "",
            email: data.client.email ?? "",
            password: "",
            company: data.client.company ?? "",
            phone: data.client.phone ?? "",
            address: data.client.address ?? "",
          });
        }
        setLoading(false);
      });
  }, [id]);

  function change(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const body: Record<string, string> = {
      name: form.name,
      email: form.email,
      company: form.company,
      phone: form.phone,
      address: form.address,
    };
    if (form.password) body.password = form.password;

    const res = await fetch(`/api/clients/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    setSaving(false);

    if (!data.success) {
      setError(data.error ?? "Opslaan mislukt");
      return;
    }

    router.push("/admin/clients");
  }

  if (loading) return <div className="p-8 text-slate-400">Laden...</div>;

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/clients" className="text-slate-400 hover:text-slate-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Klant bewerken</h1>
          <p className="text-slate-500 text-sm">{form.name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Naam *</label>
            <input name="name" className="input" value={form.name} onChange={change} required />
          </div>
          <div>
            <label className="label">Bedrijf</label>
            <input name="company" className="input" value={form.company} onChange={change} />
          </div>
        </div>

        <div>
          <label className="label">E-mailadres *</label>
          <input name="email" type="email" className="input" value={form.email} onChange={change} required />
        </div>

        <div>
          <label className="label">Nieuw wachtwoord</label>
          <input
            name="password"
            type="password"
            className="input"
            value={form.password}
            onChange={change}
            placeholder="Laat leeg om niet te wijzigen"
            minLength={6}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Telefoonnummer</label>
            <input name="phone" className="input" value={form.phone} onChange={change} />
          </div>
        </div>

        <div>
          <label className="label">Adres / Facturatieadres</label>
          <input name="address" className="input" value={form.address} onChange={change} />
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2">{error}</div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? "Opslaan..." : "Opslaan"}
          </button>
          <Link href="/admin/clients" className="btn-secondary">Annuleren</Link>
        </div>
      </form>
    </div>
  );
}
