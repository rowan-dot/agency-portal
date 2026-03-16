"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewClientPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    company: "",
    phone: "",
    address: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function change(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setSaving(false);

    if (!data.success) {
      setError(data.error ?? "Opslaan mislukt");
      return;
    }

    router.push("/admin/clients");
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/clients" className="text-slate-400 hover:text-slate-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nieuwe klant</h1>
          <p className="text-slate-500 text-sm">Maak een nieuw klantenaccount aan</p>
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
          <label className="label">Wachtwoord *</label>
          <input name="password" type="password" className="input" value={form.password} onChange={change} required minLength={6} />
          <p className="text-xs text-slate-400 mt-1">Minimaal 6 tekens. De klant kan dit later wijzigen.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Telefoonnummer</label>
            <input name="phone" className="input" value={form.phone} onChange={change} />
          </div>
        </div>

        <div>
          <label className="label">Adres / Facturatieadres</label>
          <input name="address" className="input" value={form.address} onChange={change} placeholder="Straat 1, 1234 AB Stad" />
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2">{error}</div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? "Opslaan..." : "Klant aanmaken"}
          </button>
          <Link href="/admin/clients" className="btn-secondary">Annuleren</Link>
        </div>
      </form>
    </div>
  );
}
