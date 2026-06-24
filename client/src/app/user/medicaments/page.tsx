"use client";

import SidebarUser from "@/compenents/sidebarUser/page";
import { ApiError, apiFetch } from "@/lib/api";
import { AlertTriangle, Package, RefreshCw, Search, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Medication = {
  id: string;
  name: string;
  reference: string | null;
  category: string | null;
  unit: string;
  quantity: number;
  minQuantity: number;
  location: string | null;
  expiresAt: string | null;
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function isExpiringSoon(value: string | null) {
  if (!value) return false;
  const expiry = new Date(value).getTime();
  const now = Date.now();
  return expiry >= now && expiry <= now + 30 * 24 * 60 * 60 * 1000;
}

export default function MedicamentsPage() {
  const [items, setItems] = useState<Medication[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    setError("");
    try {
      const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      setItems(await apiFetch<Medication[]>(`/member/stock${query}`));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger le stock");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 250);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const summary = useMemo(
    () => ({
      total: items.length,
      low: items.filter((item) => item.quantity <= item.minQuantity).length,
      expiring: items.filter((item) => isExpiringSoon(item.expiresAt)).length,
      ok: items.filter((item) => item.quantity > item.minQuantity && !isExpiringSoon(item.expiresAt)).length,
    }),
    [items],
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 text-slate-950">
      <SidebarUser activeTab="medicaments" stats={{ lowStock: summary.low, totalThisWeek: items.reduce((sum, item) => sum + item.quantity, 0) }} />

      <main className="min-h-screen px-4 py-6 lg:pl-80 lg:pr-8">
        <div className="mx-auto max-w-7xl">
          <header className="mb-6 flex flex-col gap-4 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm shadow-indigo-50 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-indigo-100 px-4 py-2 text-xs font-extrabold text-indigo-700">
                Stock connecté
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                Médicaments et <span className="text-indigo-600">consommables</span>
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Consultation en direct du stock saisi par l&apos;administration.
              </p>
            </div>

            <button onClick={() => void load()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-indigo-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-indigo-50 hover:text-indigo-700">
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
          </header>

          {error && (
            <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <SummaryCard label="Articles" value={summary.total} icon={Package} />
            <SummaryCard label="OK" value={summary.ok} icon={ShieldCheck} tone="emerald" />
            <SummaryCard label="Stock bas" value={summary.low} icon={AlertTriangle} tone="pink" />
            <SummaryCard label="Expire bientôt" value={summary.expiring} icon={AlertTriangle} tone="amber" />
          </section>

          <section className="mt-6 rounded-3xl border border-indigo-100 bg-white shadow-sm shadow-indigo-50">
            <div className="flex flex-col gap-4 border-b border-indigo-50 p-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">Inventaire médical</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">Lecture seule côté membre pour garder l&apos;audit stock propre.</p>
              </div>
              <div className="flex h-12 min-w-0 items-center gap-3 rounded-2xl border border-indigo-100 bg-white px-4 shadow-sm md:w-96">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  placeholder="Rechercher un article..."
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead className="bg-indigo-50/70 text-slate-500">
                  <tr>
                    <th className="px-5 py-4 text-left font-extrabold">Article</th>
                    <th className="px-5 py-4 text-left font-extrabold">Catégorie</th>
                    <th className="px-5 py-4 text-center font-extrabold">Quantité</th>
                    <th className="px-5 py-4 text-left font-extrabold">Localisation</th>
                    <th className="px-5 py-4 text-left font-extrabold">Expiration</th>
                    <th className="px-5 py-4 text-center font-extrabold">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-50">
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center font-semibold text-slate-500">Chargement du stock...</td>
                    </tr>
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center font-semibold text-slate-500">Aucun article trouvé.</td>
                    </tr>
                  ) : (
                    items.map((item) => {
                      const low = item.quantity <= item.minQuantity;
                      const expiring = isExpiringSoon(item.expiresAt);
                      return (
                        <tr key={item.id} className="hover:bg-indigo-50/30">
                          <td className="px-5 py-4">
                            <p className="font-extrabold text-slate-950">{item.name}</p>
                            <p className="text-xs font-semibold text-slate-400">{item.reference ?? "Sans référence"}</p>
                          </td>
                          <td className="px-5 py-4 font-semibold text-slate-600">{item.category ?? "—"}</td>
                          <td className="px-5 py-4 text-center">
                            <span className={`text-lg font-extrabold ${low ? "text-pink-600" : "text-indigo-600"}`}>
                              {item.quantity}
                            </span>
                            <span className="ml-1 text-xs font-semibold text-slate-400">{item.unit}</span>
                          </td>
                          <td className="px-5 py-4 font-semibold text-slate-600">{item.location ?? "—"}</td>
                          <td className="px-5 py-4 font-semibold text-slate-600">{formatDate(item.expiresAt)}</td>
                          <td className="px-5 py-4 text-center">
                            <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${low ? "bg-pink-50 text-pink-700" : expiring ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                              {low ? "Stock bas" : expiring ? "Expire bientôt" : "OK"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon, tone = "indigo" }: { label: string; value: number; icon: LucideIcon; tone?: "indigo" | "emerald" | "pink" | "amber" }) {
  const styles = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    pink: "bg-pink-50 text-pink-600",
    amber: "bg-amber-50 text-amber-600",
  }[tone];

  return (
    <div className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm shadow-indigo-50">
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${styles}`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${styles.split(" ")[1]}`}>{value}</p>
    </div>
  );
}
