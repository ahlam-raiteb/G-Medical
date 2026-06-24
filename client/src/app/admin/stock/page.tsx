"use client";

import { useDeferredValue, useEffect, useState } from "react";
import Sidebar from "@/compenents/Sidebar/page";
import { apiFetch } from "@/lib/api";
import {
  Package,
  Search,
  Bell,
  AlertTriangle,
  CheckCircle2,
  Info,
  ChevronRight,
  Plus,
  Download,
  Trash2,
} from "lucide-react";

type StockItem = {
  id: string;
  name: string;
  category: string | null;
  reference: string | null;
  quantity: number;
  minQuantity: number;
  unit: string;
  location: string | null;
  batch: string | null;
  expiresAt: string | null;
  status: "OK" | "LOW_STOCK" | "EXPIRING_SOON";
};

type StockMovement = {
  id: string;
  item: string;
  type: "IN" | "OUT" | "ADJUSTMENT";
  quantity: number;
  date: string;
  user: string;
};

type StockDashboard = {
  summary: {
    total: number;
    lowStock: number;
    expiringSoon: number;
    ok: number;
  };
  items: StockItem[];
  movements: StockMovement[];
};

function LayoutShell({
  title,
  subtitle,
  search,
  onSearchChange,
  children,
}: {
  title: React.ReactNode;
  subtitle: string;
  search: string;
  onSearchChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-slate-950">
      <div className="flex min-h-screen">
        <Sidebar />

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-pink-100 px-4 py-2 text-xs font-extrabold text-[#ec008c]">
                Solution Médicale Complète
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">{title}</h2>
              <p className="mt-2 text-sm font-semibold text-slate-500">{subtitle}</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-12 min-w-0 items-center gap-3 rounded-2xl border border-pink-100 bg-white px-4 shadow-sm sm:w-96">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => onSearchChange(event.target.value)}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  placeholder="Rechercher..."
                />
              </div>

              <button className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-100 bg-white text-slate-600 shadow-sm transition hover:text-[#ec008c]">
                <Bell className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#ec008c] text-xs font-bold text-white">
                  3
                </span>
              </button>
            </div>
          </header>

          {children}
        </main>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "text-[#ec008c]",
  bg = "bg-pink-50",
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: string;
  bg?: string;
}) {
  return (
    <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-100/70">
      <div className="flex items-center justify-between gap-4">
        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${bg}`}>
          <Icon className={`h-7 w-7 ${accent}`} />
        </div>
        <div className="h-10 w-20 rounded-full bg-gradient-to-r from-pink-100 via-fuchsia-200 to-pink-500 opacity-60" />
      </div>
      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-500">{title}</p>
        <h3 className={`mt-1 text-3xl font-extrabold ${accent}`}>{value}</h3>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

export default function StockPage() {
  const [data, setData] = useState<StockDashboard | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    const controller = new AbortController();
    const query = deferredSearch.trim()
      ? `?search=${encodeURIComponent(deferredSearch.trim())}`
      : "";

    apiFetch<StockDashboard>(`/admin/stock${query}`, {
      signal: controller.signal,
    })
      .then((response) => {
        setData(response);
        setError("");
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === "AbortError") {
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Impossible de charger le stock",
        );
      });

    return () => controller.abort();
  }, [deferredSearch]);

  const removeItem = async (item: StockItem) => {
    if (!window.confirm(`Supprimer ${item.name} ?`)) return;

    try {
      await apiFetch(`/admin/stock/items/${item.id}`, { method: "DELETE" });
      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.filter((entry) => entry.id !== item.id),
              summary: {
                ...current.summary,
                total: Math.max(0, current.summary.total - 1),
              },
            }
          : current,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Suppression impossible",
      );
    }
  };

  const exportCsv = () => {
    if (!data?.items.length) return;
    const rows = [
      ["Produit", "Categorie", "Reference", "Quantite", "Minimum", "Unite", "Expiration", "Localisation"],
      ...data.items.map((item) => [
        item.name,
        item.category ?? "",
        item.reference ?? "",
        String(item.quantity),
        String(item.minQuantity),
        item.unit,
        item.expiresAt ?? "",
        item.location ?? "",
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `stock-medical-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const summary = data?.summary ?? {
    total: 0,
    lowStock: 0,
    expiringSoon: 0,
    ok: 0,
  };
  const stockItems = data?.items ?? [];
  const stockMovements = data?.movements ?? [];

  return (
    <LayoutShell
      title={<>Gestion du <span className="text-[#ec008c]">stock</span></>}
      subtitle="Suivez les médicaments, consommables, quantités, expirations et mouvements de stock."
      search={search}
      onSearchChange={setSearch}
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Produits référencés" value={summary.total} subtitle="Médicaments et consommables" icon={Package} />
        <StatCard title="Stock bas" value={summary.lowStock} subtitle="Articles sous le minimum" icon={AlertTriangle} accent="text-pink-600" bg="bg-pink-50" />
        <StatCard title="Expirent bientôt" value={summary.expiringSoon} subtitle="Dans les 30 prochains jours" icon={Info} accent="text-amber-600" bg="bg-amber-50" />
        <StatCard title="Stock OK" value={summary.ok} subtitle="Articles disponibles" icon={CheckCircle2} accent="text-emerald-600" bg="bg-emerald-50" />
      </section>

      <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 xl:col-span-9">
          <div className="flex flex-col gap-4 border-b border-pink-50 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-slate-950">Inventaire médical</h3>
              <p className="mt-1 text-sm font-semibold text-slate-500">Liste complète des articles du département.</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]"><Download className="h-4 w-4" />Exporter CSV</button>
              <button className="inline-flex items-center gap-2 rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 hover:bg-pink-600"><Plus className="h-4 w-4" />Ajouter produit</button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-pink-50/70 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Produit</th>
                  <th className="px-5 py-4">Catégorie</th>
                  <th className="px-5 py-4">Référence</th>
                  <th className="px-5 py-4">Quantité</th>
                  <th className="px-5 py-4">Minimum</th>
                  <th className="px-5 py-4">Unité</th>
                  <th className="px-5 py-4">Expiration</th>
                  <th className="px-5 py-4">Localisation</th>
                  <th className="px-5 py-4">Statut</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-50">
                {stockItems.map((item) => {
                  const status =
                    item.status === "LOW_STOCK"
                      ? { label: "Stock bas", className: "bg-pink-50 text-pink-700 border-pink-200" }
                      : item.status === "EXPIRING_SOON"
                        ? { label: "Expire bientôt", className: "bg-amber-50 text-amber-700 border-amber-200" }
                        : { label: "OK", className: "bg-emerald-50 text-emerald-700 border-emerald-200" };

                  return <tr key={item.id} className="hover:bg-pink-50/40">
                    <td className="px-5 py-4">
                      <div className="font-extrabold text-slate-950">{item.name}</div>
                      <div className="text-xs font-semibold text-slate-400">Lot: {item.batch ?? "—"}</div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.category ?? "—"}</td>
                    <td className="px-5 py-4 font-semibold text-slate-500">{item.reference ?? "—"}</td>
                    <td className={`px-5 py-4 font-extrabold ${item.quantity <= item.minQuantity ? "text-pink-600" : "text-slate-950"}`}>{item.quantity}</td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.minQuantity}</td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.unit}</td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.expiresAt ? new Date(item.expiresAt).toLocaleDateString("fr-FR") : "—"}</td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.location ?? "—"}</td>
                    <td className="px-5 py-4"><span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${status.className}`}>{status.label}</span></td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => removeItem(item)} aria-label={`Supprimer ${item.name}`} className="rounded-xl border border-pink-100 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6 xl:col-span-3">
          <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
            <h3 className="text-lg font-extrabold text-slate-950">Actions rapides</h3>
            <div className="mt-4 space-y-3">
              <button className="flex w-full items-center justify-between rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 hover:bg-pink-600">Entrée de stock <Plus className="h-4 w-4" /></button>
              <button className="flex w-full items-center justify-between rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 hover:bg-pink-50 hover:text-[#ec008c]">Sortie de stock <ChevronRight className="h-4 w-4" /></button>
              <button className="flex w-full items-center justify-between rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 hover:bg-pink-50 hover:text-[#ec008c]">Correction quantité <ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
            <h3 className="text-lg font-extrabold text-slate-950">Mouvements récents</h3>
            <div className="mt-4 space-y-4">
              {stockMovements.map((movement) => (
                <div key={movement.id} className="border-b border-pink-50 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-slate-950">{movement.item}</p>
                      <p className="mt-1 text-xs font-semibold text-slate-500">{movement.type === "IN" ? "Entrée" : movement.type === "OUT" ? "Sortie" : "Correction"} • {movement.user}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${movement.quantity >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-pink-50 text-pink-700"}`}>
                      {movement.quantity > 0 ? "+" : ""}
                      {movement.quantity}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-400">{new Date(movement.date).toLocaleString("fr-FR")}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </LayoutShell>
  );
}
