"use client";

import SidebarUser from "@/compenents/sidebarUser/page";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuthSession } from "@/lib/auth";
import { AlertTriangle, ChevronRight, Package, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Medication = {
  id: string;
  stockNumber: string | null;
  name: string;
  reference: string | null;
  category: string | null;
  unit: string;
  quantity: number;
  da1: number;
  da2: number;
  da3: number;
  da4: number;
  da5: number;
  reste: number;
  minQuantity: number;
  location: string | null;
  expiresAt: string | null;
};

type StudentLookup = {
  badge: string;
  fullName: string;
  className: string | null;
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
  const { user } = useAuthSession();
  const [items, setItems] = useState<Medication[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "OK" | "LOW" | "EXPIRING">("ALL");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [movementItem, setMovementItem] = useState<Medication | null>(null);
  const [movementQuantity, setMovementQuantity] = useState("");
  const [movementStudent, setMovementStudent] = useState("");
  const [movementStudentBadge, setMovementStudentBadge] = useState("");
  const [movementStudentClass, setMovementStudentClass] = useState("");
  const [movementLocation, setMovementLocation] = useState("");
  const [movementReason, setMovementReason] = useState("");
  const [isLookingUpStudent, setIsLookingUpStudent] = useState(false);
  const [studentLookupMessage, setStudentLookupMessage] = useState("");
  const [isMovingStock, setIsMovingStock] = useState(false);
  const currentOperator = user ? `${user.firstName} ${user.lastName}` : "Utilisateur connecté";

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
      low: items.filter((item) => item.reste <= item.minQuantity).length,
      expiring: items.filter((item) => isExpiringSoon(item.expiresAt)).length,
      ok: items.filter((item) => item.reste > item.minQuantity && !isExpiringSoon(item.expiresAt)).length,
    }),
    [items],
  );
  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        const low = item.reste <= item.minQuantity;
        const expiring = isExpiringSoon(item.expiresAt);
        if (statusFilter === "LOW") return low;
        if (statusFilter === "EXPIRING") return expiring;
        if (statusFilter === "OK") return !low && !expiring;
        return true;
      }),
    [items, statusFilter],
  );

  const openStockOut = (item: Medication) => {
    setMovementItem(item);
    setMovementQuantity("");
    setMovementStudent("");
    setMovementStudentBadge("");
    setMovementStudentClass("");
    setMovementLocation(item.location ?? "");
    setMovementReason("");
    setStudentLookupMessage("");
  };

  const lookupStudentBadge = async () => {
    const badge = movementStudentBadge.trim();
    if (!badge) {
      setStudentLookupMessage("Scannez ou saisissez un badge.");
      return;
    }

    setIsLookingUpStudent(true);
    setStudentLookupMessage("");
    setMovementStudent("");
    setMovementStudentClass("");
    try {
      const student = await apiFetch<StudentLookup>(`/member/students/badge/${encodeURIComponent(badge)}`);
      setMovementStudent(student.fullName);
      setMovementStudentBadge(student.badge);
      setMovementStudentClass(student.className ?? "");
      setStudentLookupMessage(`${student.fullName}${student.className ? ` • ${student.className}` : ""}`);
    } catch (err) {
      setStudentLookupMessage(err instanceof ApiError ? err.message : "Étudiant introuvable");
    } finally {
      setIsLookingUpStudent(false);
    }
  };

  const submitStockOut = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!movementItem) return;

    setError("");
    setNotice("");
    setIsMovingStock(true);
    const quantity = Math.abs(Number(movementQuantity || 0));
    const auditLines = [
      `Sortie remise à: ${movementStudent || "Non renseigné"}`,
      movementStudentBadge ? `Badge: ${movementStudentBadge}` : "",
      movementStudentClass ? `Classe: ${movementStudentClass}` : "",
      `Lieu: ${movementLocation || "Non renseigné"}`,
      `Responsable opération: ${currentOperator}`,
      `Date opération: ${new Date().toLocaleString("fr-FR")}`,
      movementReason ? `Motif: ${movementReason}` : "",
    ].filter(Boolean);

    try {
      await apiFetch("/member/stock/movements", {
        method: "POST",
        body: JSON.stringify({
          medicationId: movementItem.id,
          type: "OUT",
          quantity,
          note: auditLines.join(" | "),
        }),
      });
      setNotice(`Sortie enregistrée pour ${movementItem.name}.`);
      setMovementItem(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sortie de stock impossible");
    } finally {
      setIsMovingStock(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 text-slate-950">
      <SidebarUser activeTab="medicaments" stats={{ lowStock: summary.low, totalThisWeek: items.reduce((sum, item) => sum + item.reste, 0) }} />

      <main className="flex h-screen min-w-0 flex-col overflow-hidden px-4 py-5 lg:pl-80 lg:pr-6">
        <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col">
          <header className="mb-4 shrink-0 flex flex-col gap-4 rounded-3xl border border-indigo-100 bg-white p-4 shadow-sm shadow-indigo-50 md:flex-row md:items-center md:justify-between">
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
          {notice && (
            <div className="mb-5 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
              {notice}
            </div>
          )}

          <section className="shrink-0 grid grid-cols-1 gap-3 md:grid-cols-4">
            <SummaryCard label="Articles" value={summary.total} icon={Package} />
            <SummaryCard label="OK" value={summary.ok} icon={ShieldCheck} tone="emerald" />
            <SummaryCard label="Stock bas" value={summary.low} icon={AlertTriangle} tone="pink" />
            <SummaryCard label="Expire bientôt" value={summary.expiring} icon={AlertTriangle} tone="amber" />
          </section>

          <section className="mt-4 flex min-h-0 flex-1 flex-col rounded-3xl border border-indigo-100 bg-white shadow-sm shadow-indigo-50">
            <div className="shrink-0 flex flex-col gap-4 border-b border-indigo-50 p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">Inventaire médical</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">Consultation et sorties de stock enregistrées avec audit automatique.</p>
              </div>
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="flex h-12 min-w-0 items-center gap-3 rounded-2xl border border-indigo-100 bg-white px-4 shadow-sm md:w-80">
                  <Search className="h-5 w-5 shrink-0 text-slate-400" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full border-0 bg-transparent p-0 text-sm outline-none placeholder:text-slate-400 focus:ring-0"
                    placeholder="Rechercher un article..."
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
                  className="h-12 rounded-2xl border border-indigo-100 bg-white px-4 text-sm font-extrabold text-slate-600 outline-none focus:border-indigo-500 focus:ring-0"
                >
                  <option value="ALL">Tous les statuts</option>
                  <option value="LOW">Stock bas</option>
                  <option value="EXPIRING">Expire bientôt</option>
                  <option value="OK">OK</option>
                </select>
              </div>
            </div>

            <div className="shrink-0 flex flex-wrap gap-2 border-b border-indigo-50 px-5 py-3">
              {[
                { key: "ALL", label: "Tous", value: summary.total },
                { key: "OK", label: "OK", value: summary.ok },
                { key: "LOW", label: "Stock bas", value: summary.low },
                { key: "EXPIRING", label: "Expire bientôt", value: summary.expiring },
              ].map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setStatusFilter(filter.key as typeof statusFilter)}
                  className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    statusFilter === filter.key
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100"
                      : "bg-indigo-50 text-slate-600 hover:bg-indigo-100"
                  }`}
                >
                  {filter.label} · {filter.value}
                </button>
              ))}
            </div>

            <div className="min-h-[470px] flex-1 overflow-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead className="sticky top-0 z-10 bg-indigo-50 text-slate-500 shadow-sm shadow-indigo-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-extrabold">N°</th>
                    <th className="px-4 py-3 text-left font-extrabold">Article</th>
                    <th className="px-4 py-3 text-center font-extrabold">Stock initial</th>
                    <th className="px-4 py-3 text-center font-extrabold">Disponible</th>
                    <th className="px-4 py-3 text-center font-extrabold">Minimum</th>
                    <th className="px-4 py-3 text-center font-extrabold">Expiration</th>
                    <th className="px-4 py-3 text-center font-extrabold">Statut</th>
                    <th className="px-4 py-3 text-right font-extrabold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-50">
                  {isLoading ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-10 text-center font-semibold text-slate-500">Chargement du stock...</td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-10 text-center font-semibold text-slate-500">Aucun article trouvé.</td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => {
                      const low = item.reste <= item.minQuantity;
                      const expiring = isExpiringSoon(item.expiresAt);
                      return (
                        <tr key={item.id} className="hover:bg-indigo-50/30">
                          <td className="px-4 py-3 font-extrabold text-slate-600">{item.stockNumber ?? "—"}</td>
                          <td className="px-4 py-3">
                            <p className="font-extrabold text-slate-950">{item.name}</p>
                            <p className="text-xs font-semibold text-slate-400">{item.reference ?? "Sans référence"}</p>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`text-lg font-extrabold ${low ? "text-pink-600" : "text-indigo-600"}`}>
                              {item.quantity}
                            </span>
                            <span className="ml-1 text-xs font-semibold text-slate-400">{item.unit}</span>
                          </td>
                          <td className={`px-4 py-3 text-center text-lg font-extrabold ${low ? "text-pink-600" : "text-emerald-600"}`}>{item.reste || "—"}</td>
                          <td className="px-4 py-3 text-center font-extrabold text-slate-600">{item.minQuantity}</td>
                          <td className="px-4 py-3 text-center font-semibold text-slate-500">{formatDate(item.expiresAt)}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${low ? "bg-pink-50 text-pink-700" : expiring ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                              {low ? "Stock bas" : expiring ? "Expire bientôt" : "OK"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => openStockOut(item)}
                              disabled={item.reste <= 0}
                              className="inline-flex items-center gap-1 rounded-xl border border-indigo-100 px-3 py-2 text-xs font-extrabold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Sortie
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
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

      {movementItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <form onSubmit={submitStockOut} className="w-full max-w-xl rounded-3xl border border-indigo-100 bg-white p-5 shadow-2xl shadow-indigo-200">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-700">Sortie de stock</p>
                <h3 className="mt-2 text-2xl font-extrabold text-slate-950">Remise à un étudiant</h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">{movementItem.name} • Disponible: {movementItem.reste}</p>
              </div>
              <button type="button" onClick={() => setMovementItem(null)} className="rounded-2xl border border-indigo-100 p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Quantité</span>
                <input
                  required
                  type="number"
                  min={1}
                  max={movementItem.reste}
                  value={movementQuantity}
                  onChange={(event) => setMovementQuantity(event.target.value)}
                  className="mt-2 h-11 w-full rounded-2xl border border-indigo-100 px-4 text-sm font-semibold outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  placeholder="Ex: 1"
                />
              </label>

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Scan badge</span>
                <div className="mt-2 flex gap-2">
                  <input
                    autoFocus
                    value={movementStudentBadge}
                    onChange={(event) => setMovementStudentBadge(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void lookupStudentBadge();
                      }
                    }}
                    className="h-11 min-w-0 flex-1 rounded-2xl border border-indigo-100 px-4 text-sm font-semibold outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                    placeholder="Scanner le badge..."
                  />
                  <button type="button" onClick={() => void lookupStudentBadge()} disabled={isLookingUpStudent} className="rounded-2xl bg-indigo-600 px-4 text-sm font-extrabold text-white shadow-lg shadow-indigo-100 disabled:opacity-60">
                    {isLookingUpStudent ? "..." : "OK"}
                  </button>
                </div>
              </label>

              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 px-4 py-3">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Étudiant détecté</span>
                {movementStudent ? (
                  <div className="mt-2">
                    <p className="text-sm font-extrabold text-slate-950">{movementStudent}</p>
                    <p className="text-xs font-bold text-slate-500">Badge {movementStudentBadge || "—"}{movementStudentClass ? ` • ${movementStudentClass}` : ""}</p>
                  </div>
                ) : (
                  <p className="mt-2 text-sm font-bold text-slate-500">Scannez le badge pour vérifier le bénéficiaire.</p>
                )}
                {studentLookupMessage && !movementStudent && <p className="mt-2 text-xs font-bold text-indigo-700">{studentLookupMessage}</p>}
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-white px-4 py-3">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Responsable</span>
                <p className="mt-1 text-sm font-extrabold text-slate-950">{currentOperator}</p>
                <p className="text-xs font-semibold text-slate-400">Compte connecté • enregistré automatiquement</p>
              </div>

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Lieu</span>
                <input
                  value={movementLocation}
                  onChange={(event) => setMovementLocation(event.target.value)}
                  className="mt-2 h-11 w-full rounded-2xl border border-indigo-100 px-4 text-sm font-semibold outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  placeholder="Infirmerie, pharmacie..."
                />
              </label>

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Observation</span>
                <input
                  value={movementReason}
                  onChange={(event) => setMovementReason(event.target.value)}
                  className="mt-2 h-11 w-full rounded-2xl border border-indigo-100 px-4 text-sm font-semibold outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  placeholder="Douleur, soin, urgence..."
                />
              </label>
            </div>

            <div className="mt-4 rounded-2xl bg-indigo-50 p-3 text-sm font-semibold text-slate-600">
              La quantité sera retirée automatiquement du stock disponible et l&apos;opération sera enregistrée avec votre compte.
            </div>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setMovementItem(null)} className="rounded-2xl border border-indigo-100 bg-white px-5 py-3 text-sm font-extrabold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700">
                Annuler
              </button>
              <button disabled={isMovingStock || !movementQuantity} className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                {isMovingStock ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </form>
        </div>
      )}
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
