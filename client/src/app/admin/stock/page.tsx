"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import Sidebar from "@/compenents/Sidebar/page";
import { apiFetch } from "@/lib/api";
import { useAuthSession } from "@/lib/auth";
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
  Upload,
  X,
} from "lucide-react";

type StockItem = {
  id: string;
  stockNumber: string | null;
  name: string;
  category: string | null;
  reference: string | null;
  quantity: number;
  da1: number;
  da2: number;
  da3: number;
  da4: number;
  da5: number;
  reste: number;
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
  note?: string | null;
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

type CreateStockForm = {
  stockNumber: string;
  name: string;
  category: string;
  reference: string;
  quantity: string;
  da1: string;
  da2: string;
  da3: string;
  da4: string;
  da5: string;
  reste: string;
  minQuantity: string;
  unit: string;
  location: string;
  batch: string;
  expiresAt: string;
};

type StockImportResult = {
  created: number;
  updated: number;
  skipped: number;
  errors: string[];
  totalProcessed: number;
};

type StudentLookup = {
  badge: string;
  fullName: string;
  className: string | null;
};

type DaSlot = "da1" | "da2" | "da3" | "da4" | "da5";
type MovementMode = "OUT" | "ADJUSTMENT";

const daSlots: Array<{ value: DaSlot; label: string }> = [
  { value: "da1", label: "DA1" },
  { value: "da2", label: "DA2" },
  { value: "da3", label: "DA3" },
  { value: "da4", label: "DA4" },
  { value: "da5", label: "DA5" },
];

const emptyCreateForm: CreateStockForm = {
  stockNumber: "",
  name: "",
  category: "",
  reference: "",
  quantity: "0",
  da1: "0",
  da2: "0",
  da3: "0",
  da4: "0",
  da5: "0",
  reste: "",
  minQuantity: "0",
  unit: "unit",
  location: "",
  batch: "",
  expiresAt: "",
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
    <div className="h-screen overflow-hidden bg-white text-slate-950">
      <div className="flex h-screen overflow-hidden">
        <Sidebar />

        <main className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden p-4 md:p-5 lg:p-6">
          <header className="mb-3 shrink-0 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-2 inline-flex rounded-full bg-pink-100 px-4 py-1.5 text-xs font-extrabold text-[#ec008c]">
                Solution Médicale Complète
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-[2.35rem]">{title}</h2>
              <p className="mt-1 text-sm font-semibold text-slate-500">{subtitle}</p>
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

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {children}
          </div>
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
    <div className="rounded-3xl border border-pink-100 bg-white p-3 shadow-sm shadow-pink-50 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-pink-100/70">
      <div className="flex items-center justify-between gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${bg}`}>
          <Icon className={`h-5 w-5 ${accent}`} />
        </div>
        <div className="hidden h-7 w-14 rounded-full bg-gradient-to-r from-pink-100 via-fuchsia-200 to-pink-500 opacity-60 xl:block" />
      </div>
      <div className="mt-2">
        <p className="text-xs font-bold text-slate-500">{title}</p>
        <h3 className={`text-2xl font-extrabold ${accent}`}>{value}</h3>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

export default function StockPage() {
  const { user } = useAuthSession();
  const [data, setData] = useState<StockDashboard | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState<CreateStockForm>(emptyCreateForm);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "OK" | "LOW_STOCK" | "EXPIRING_SOON">("ALL");
  const [daFilter, setDaFilter] = useState<"ALL" | DaSlot>("ALL");
  const [onlyWithReste, setOnlyWithReste] = useState(false);
  const [daModalItem, setDaModalItem] = useState<StockItem | null>(null);
  const [daSlot, setDaSlot] = useState<DaSlot>("da1");
  const [daQuantity, setDaQuantity] = useState("");
  const [isAddingDa, setIsAddingDa] = useState(false);
  const [movementMode, setMovementMode] = useState<MovementMode | null>(null);
  const [movementMedicationId, setMovementMedicationId] = useState("");
  const [movementQuantity, setMovementQuantity] = useState("");
  const [movementStudent, setMovementStudent] = useState("");
  const [movementStudentBadge, setMovementStudentBadge] = useState("");
  const [movementStudentClass, setMovementStudentClass] = useState("");
  const [movementLocation, setMovementLocation] = useState("");
  const [movementResponsible, setMovementResponsible] = useState("");
  const [movementReason, setMovementReason] = useState("");
  const [movementAt, setMovementAt] = useState("");
  const [isMovingStock, setIsMovingStock] = useState(false);
  const [isLookingUpStudent, setIsLookingUpStudent] = useState(false);
  const [studentLookupMessage, setStudentLookupMessage] = useState("");
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<StockImportResult | null>(null);
  const deferredSearch = useDeferredValue(search);
  const currentOperator = user ? `${user.firstName} ${user.lastName}` : "Utilisateur connecté";

  const openMovementModal = (mode: MovementMode, item?: StockItem) => {
    setMovementMode(mode);
    setMovementMedicationId(item?.id ?? stockItems[0]?.id ?? "");
    setMovementQuantity("");
    setMovementStudent("");
    setMovementStudentBadge("");
    setMovementStudentClass("");
    setMovementLocation(item?.location ?? "");
    setMovementResponsible(currentOperator);
    setMovementReason("");
    setMovementAt(new Date().toISOString().slice(0, 16));
    setStudentLookupMessage("");
  };

  const loadStock = useCallback(
    async (signal?: AbortSignal) => {
      const query = deferredSearch.trim()
        ? `?search=${encodeURIComponent(deferredSearch.trim())}`
        : "";
      const response = await apiFetch<StockDashboard>(`/admin/stock${query}`, {
        signal,
      });
      setData(response);
      setError("");
    },
    [deferredSearch],
  );

  useEffect(() => {
    const controller = new AbortController();

    loadStock(controller.signal)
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
  }, [loadStock]);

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

  const updateCreateField = (field: keyof CreateStockForm, value: string) => {
    setCreateForm((current) => ({ ...current, [field]: value }));
  };

  const submitCreateProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsCreating(true);

    try {
      await apiFetch<StockItem>("/admin/stock/items", {
        method: "POST",
        body: JSON.stringify({
          stockNumber: createForm.stockNumber.trim() || undefined,
          name: createForm.name.trim(),
          category: createForm.category.trim() || undefined,
          reference: createForm.reference.trim() || undefined,
          quantity: Number(createForm.quantity || 0),
          da1: Number(createForm.da1 || 0),
          da2: Number(createForm.da2 || 0),
          da3: Number(createForm.da3 || 0),
          da4: Number(createForm.da4 || 0),
          da5: Number(createForm.da5 || 0),
          reste: createForm.reste === "" ? undefined : Number(createForm.reste || 0),
          minQuantity: Number(createForm.minQuantity || 0),
          unit: createForm.unit.trim() || "unit",
          location: createForm.location.trim() || undefined,
          batch: createForm.batch.trim() || undefined,
          expiresAt: createForm.expiresAt || undefined,
        }),
      });
      setNotice("Produit ajouté au stock.");
      setCreateForm(emptyCreateForm);
      setIsCreateOpen(false);
      await loadStock();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Création du produit impossible",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const importExcel = async () => {
    if (!importFile) {
      setError("Sélectionnez un fichier Excel à importer.");
      return;
    }

    setError("");
    setNotice("");
    setImportResult(null);
    setIsImporting(true);

    try {
      const formData = new FormData();
      formData.append("file", importFile);
      const result = await apiFetch<StockImportResult>("/admin/stock/import", {
        method: "POST",
        body: formData,
      });
      setImportResult(result);
      setNotice(
        `Import terminé: ${result.created} créé(s), ${result.updated} mis à jour.`,
      );
      setImportFile(null);
      await loadStock();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Import Excel impossible",
      );
    } finally {
      setIsImporting(false);
    }
  };

  const downloadExcelTemplate = () => {
    const rows = [
      ["", "", "", "", "", "", "", "", "", "", "", ""],
      ["", "", "", "", "", "", "", "", "", "", "", ""],
      ["N°", "DÉSIGNATION", "QTÉ", "DA1", "DA2", "DA3", "DA4", "DA5", "", "", "", "Reste"],
      ["1", "Paracétamol 500mg", "10", "2", "", "", "3", "", "", "", "", "5"],
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(";"))
      .join("\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "modele-stock-qte-da-reste.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    if (!data?.items.length) return;
    const rows = [
      ["N°", "Désignation", "QTÉ", "DA1", "DA2", "DA3", "DA4", "DA5", "Reste", "Minimum", "Catégorie", "Référence"],
      ...data.items.map((item) => [
        item.stockNumber ?? "",
        item.name,
        String(item.quantity),
        String(item.da1),
        String(item.da2),
        String(item.da3),
        String(item.da4),
        String(item.da5),
        String(item.reste),
        String(item.minQuantity),
        item.category ?? "",
        item.reference ?? "",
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
  const filteredStockItems = useMemo(
    () =>
      stockItems.filter((item) => {
        if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
        if (daFilter !== "ALL" && item[daFilter] <= 0) return false;
        if (onlyWithReste && item.reste <= 0) return false;
        return true;
      }),
    [daFilter, onlyWithReste, statusFilter, stockItems],
  );
  const selectedMovementItem = stockItems.find((item) => item.id === movementMedicationId);

  const openDaModal = (item: StockItem) => {
    setDaModalItem(item);
    setDaSlot(daSlots.find((slot) => item[slot.value] === 0)?.value ?? "da1");
    setDaQuantity("");
  };

  const addDaQuantity = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!daModalItem) return;

    setIsAddingDa(true);
    setError("");
    setNotice("");

    try {
      await apiFetch<StockItem>(`/admin/stock/items/${daModalItem.id}/distributions`, {
        method: "POST",
        body: JSON.stringify({
          slot: daSlot,
          quantity: Number(daQuantity || 0),
        }),
      });
      setNotice(`${daSlots.find((slot) => slot.value === daSlot)?.label} ajouté pour ${daModalItem.name}.`);
      setDaModalItem(null);
      await loadStock();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible d'ajouter la DA",
      );
    } finally {
      setIsAddingDa(false);
    }
  };

  const submitStockMovement = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!movementMode) return;
    setIsMovingStock(true);
    setError("");
    setNotice("");

    const selectedItem = stockItems.find((item) => item.id === movementMedicationId);
    const quantity = Number(movementQuantity || 0);
    const signedQuantity =
      movementMode === "ADJUSTMENT" ? quantity : Math.abs(quantity);
    const auditLines = [
      movementMode === "OUT" ? `Sortie remise à: ${movementStudent || "Non renseigné"}` : "Correction de quantité",
      movementStudentBadge ? `Badge: ${movementStudentBadge}` : "",
      movementStudentClass ? `Classe: ${movementStudentClass}` : "",
      `Lieu: ${movementLocation || "Non renseigné"}`,
      `Responsable opération: ${movementResponsible || "Non renseigné"}`,
      `Date opération: ${movementAt ? new Date(movementAt).toLocaleString("fr-FR") : new Date().toLocaleString("fr-FR")}`,
      movementReason ? `Motif: ${movementReason}` : "",
    ].filter(Boolean);

    try {
      await apiFetch("/admin/stock/movements", {
        method: "POST",
        body: JSON.stringify({
          medicationId: movementMedicationId,
          type: movementMode,
          quantity: signedQuantity,
          note: auditLines.join(" | "),
        }),
      });
      setNotice(
        movementMode === "OUT"
          ? `Sortie enregistrée pour ${selectedItem?.name ?? "l'article"}.`
          : `Correction enregistrée pour ${selectedItem?.name ?? "l'article"}.`,
      );
      setMovementMode(null);
      await loadStock();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Mouvement de stock impossible",
      );
    } finally {
      setIsMovingStock(false);
    }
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
      const student = await apiFetch<StudentLookup>(`/admin/students/badge/${encodeURIComponent(badge)}`);
      setMovementStudent(student.fullName);
      setMovementStudentBadge(student.badge);
      setMovementStudentClass(student.className ?? "");
      setStudentLookupMessage(`${student.fullName}${student.className ? ` • ${student.className}` : ""}`);
    } catch (requestError) {
      setStudentLookupMessage(
        requestError instanceof Error
          ? requestError.message
          : "Étudiant introuvable",
      );
    } finally {
      setIsLookingUpStudent(false);
    }
  };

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
      {notice && (
        <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {notice}
        </div>
      )}
      <section className="shrink-0 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Produits référencés" value={summary.total} subtitle="Médicaments et consommables" icon={Package} />
        <StatCard title="Stock bas" value={summary.lowStock} subtitle="Articles sous le minimum" icon={AlertTriangle} accent="text-pink-600" bg="bg-pink-50" />
        <StatCard title="Expirent bientôt" value={summary.expiringSoon} subtitle="Dans les 30 prochains jours" icon={Info} accent="text-amber-600" bg="bg-amber-50" />
        <StatCard title="Stock OK" value={summary.ok} subtitle="Articles disponibles" icon={CheckCircle2} accent="text-emerald-600" bg="bg-emerald-50" />
      </section>

      <section className="mt-2 grid min-h-0 flex-1 grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="flex min-h-0 flex-col rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 xl:col-span-9">
          <div className="shrink-0 flex flex-col gap-3 border-b border-pink-50 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-slate-950">Inventaire médical</h3>
              <p className="mt-1 text-sm font-semibold text-slate-500">Liste complète des articles du département.</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]"><Download className="h-4 w-4" />Exporter CSV</button>
              <button onClick={() => setIsCreateOpen(true)} className="inline-flex items-center gap-2 rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 hover:bg-pink-600"><Plus className="h-4 w-4" />Ajouter produit</button>
            </div>
          </div>

          <div className="shrink-0 grid grid-cols-1 gap-3 border-b border-pink-50 bg-pink-50/30 p-3 md:grid-cols-4">
            <label className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Statut
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
                className="mt-2 h-11 w-full rounded-2xl border border-pink-100 bg-white px-3 text-sm font-bold normal-case text-slate-700 outline-none focus:border-[#ec008c]"
              >
                <option value="ALL">Tous les statuts</option>
                <option value="OK">OK</option>
                <option value="LOW_STOCK">Stock bas</option>
                <option value="EXPIRING_SOON">Expire bientôt</option>
              </select>
            </label>

            <label className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              DA
              <select
                value={daFilter}
                onChange={(event) => setDaFilter(event.target.value as typeof daFilter)}
                className="mt-2 h-11 w-full rounded-2xl border border-pink-100 bg-white px-3 text-sm font-bold normal-case text-slate-700 outline-none focus:border-[#ec008c]"
              >
                <option value="ALL">Toutes les DA</option>
                {daSlots.map((slot) => (
                  <option key={slot.value} value={slot.value}>{slot.label} utilisée</option>
                ))}
              </select>
            </label>

            <label className="flex h-full items-end">
              <span className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-2xl border border-pink-100 bg-white px-4 text-sm font-extrabold text-slate-600">
                <input
                  type="checkbox"
                  checked={onlyWithReste}
                  onChange={(event) => setOnlyWithReste(event.target.checked)}
                  className="h-4 w-4 accent-[#ec008c]"
                />
                Avec reste disponible
              </span>
            </label>

            <div className="flex items-end">
              <div className="flex h-11 w-full items-center justify-center rounded-2xl bg-white px-4 text-sm font-extrabold text-slate-600">
                {filteredStockItems.length} / {stockItems.length} article(s)
              </div>
            </div>
          </div>

          <div className="min-h-[470px] flex-1 overflow-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="sticky top-0 z-10 bg-pink-50 text-xs uppercase tracking-wide text-slate-500 shadow-sm shadow-pink-50">
                <tr>
                  <th className="px-4 py-3">N°</th>
                  <th className="px-4 py-3">Désignation</th>
                  <th className="px-4 py-3 text-center">QTÉ</th>
                  <th className="px-4 py-3 text-center">Reste</th>
                  <th className="px-4 py-3">Minimum</th>
                  <th className="px-4 py-3">DA utilisées</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-50">
                {filteredStockItems.map((item) => {
                  const status =
                    item.status === "LOW_STOCK"
                      ? { label: "Low", className: "bg-pink-50 text-pink-700 border-pink-200" }
                      : item.status === "EXPIRING_SOON"
                        ? { label: "Expire bientôt", className: "bg-amber-50 text-amber-700 border-amber-200" }
                        : { label: "OK", className: "bg-emerald-50 text-emerald-700 border-emerald-200" };
                  const usedDa = daSlots
                    .map((slot) => ({ ...slot, quantity: item[slot.value] }))
                    .filter((slot) => slot.quantity > 0);

                  return <tr key={item.id} className="hover:bg-pink-50/40">
                    <td className="px-4 py-3 font-extrabold text-slate-600">{item.stockNumber ?? "—"}</td>
                    <td className="px-4 py-3">
                      <div className="font-extrabold text-slate-950">{item.name}</div>
                      <div className="text-xs font-semibold text-slate-400">{item.reference ?? item.category ?? "Stock importé"}</div>
                    </td>
                    <td className="px-4 py-3 text-center font-extrabold text-slate-950">{item.quantity}</td>
                    <td className={`px-4 py-3 text-center font-extrabold ${item.reste <= item.minQuantity ? "text-pink-600" : "text-emerald-600"}`}>{item.reste}</td>
                    <td className="px-4 py-3 font-semibold text-slate-600">{item.minQuantity}</td>
                    <td className="px-4 py-3">
                      <div className="flex max-w-56 flex-wrap gap-1.5">
                        {usedDa.length ? usedDa.map((slot) => (
                          <span key={slot.value} className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-extrabold text-slate-600">
                            {slot.label}: {slot.quantity}
                          </span>
                        )) : <span className="text-xs font-semibold text-slate-400">Aucune</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-extrabold ${status.className}`}>{status.label}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openMovementModal("OUT", item)} className="whitespace-nowrap rounded-xl border border-pink-100 px-3 py-2 text-xs font-extrabold text-slate-600 hover:bg-pink-50 hover:text-[#ec008c]">Sortie</button>
                        <button onClick={() => openDaModal(item)} className="whitespace-nowrap rounded-xl border border-pink-100 px-3 py-2 text-xs font-extrabold text-[#ec008c] hover:bg-pink-50">+ DA</button>
                        <button onClick={() => removeItem(item)} aria-label={`Supprimer ${item.name}`} className="rounded-xl border border-pink-100 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="min-h-0 space-y-6 overflow-y-auto pr-1 xl:col-span-3">
          <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
            <h3 className="text-lg font-extrabold text-slate-950">Actions rapides</h3>
            <div className="mt-4 space-y-3">
              <button onClick={() => setIsCreateOpen(true)} className="flex w-full items-center justify-between rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 hover:bg-pink-600">Ajouter produit <Plus className="h-4 w-4" /></button>
              <button onClick={() => openMovementModal("OUT")} className="flex w-full items-center justify-between rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 hover:bg-pink-50 hover:text-[#ec008c]">Sortie de stock <ChevronRight className="h-4 w-4" /></button>
              <button onClick={() => openMovementModal("ADJUSTMENT")} className="flex w-full items-center justify-between rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 hover:bg-pink-50 hover:text-[#ec008c]">Correction quantité <ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-950">Import Excel</h3>
                <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">
                  Format accepté: N°, DÉSIGNATION, QTÉ, DA1 à DA5 et Reste.
                </p>
              </div>
              <Upload className="h-5 w-5 shrink-0 text-[#ec008c]" />
            </div>
            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-pink-200 bg-pink-50/50 px-4 py-5 text-center text-sm font-bold text-slate-600 transition hover:bg-pink-50 hover:text-[#ec008c]">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(event) => setImportFile(event.target.files?.[0] ?? null)}
              />
              {importFile ? importFile.name : "Choisir le fichier Excel"}
            </label>
            <div className="mt-3 grid grid-cols-1 gap-2">
              <button
                onClick={importExcel}
                disabled={!importFile || isImporting}
                className="rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isImporting ? "Import en cours..." : "Importer le stock"}
              </button>
              <button
                onClick={downloadExcelTemplate}
                className="rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 transition hover:bg-pink-50 hover:text-[#ec008c]"
              >
                Télécharger modèle CSV
              </button>
            </div>
            {importResult && (
              <div className="mt-4 rounded-2xl bg-slate-50 p-3 text-xs font-bold text-slate-600">
                <p>{importResult.totalProcessed} ligne(s) importée(s)</p>
                <p className="mt-1 text-slate-400">
                  {importResult.skipped} ignorée(s)
                  {importResult.errors.length ? ` • ${importResult.errors[0]}` : ""}
                </p>
              </div>
            )}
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
                      {movement.note && <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-400">{movement.note}</p>}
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

      {movementMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <form
            onSubmit={submitStockMovement}
            className="w-full max-w-xl rounded-3xl border border-pink-100 bg-white p-5 shadow-2xl shadow-pink-200"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex rounded-full bg-pink-100 px-3 py-1 text-xs font-extrabold text-[#ec008c]">
                  {movementMode === "OUT" ? "Sortie de stock" : "Correction quantité"}
                </p>
                <h3 className="mt-2 text-2xl font-extrabold text-slate-950">
                  {movementMode === "OUT" ? "Remise à un étudiant" : "Corriger le stock disponible"}
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  {selectedMovementItem
                    ? `${selectedMovementItem.name} • Disponible: ${selectedMovementItem.reste}`
                    : "Sélectionnez un article du stock"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMovementMode(null)}
                className="rounded-2xl border border-pink-100 p-2 text-slate-500 transition hover:bg-pink-50 hover:text-[#ec008c]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              <label className="md:col-span-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Article</span>
                <select
                  required
                  value={movementMedicationId}
                  onChange={(event) => setMovementMedicationId(event.target.value)}
                  className="mt-2 h-11 w-full rounded-2xl border border-pink-100 bg-white px-4 text-sm font-bold text-slate-700 outline-none focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                >
                  <option value="">Choisir un article</option>
                  {stockItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.stockNumber ? `${item.stockNumber} — ` : ""}{item.name} · reste {item.reste}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Quantité {movementMode === "ADJUSTMENT" ? "(+ ou -)" : ""}
                </span>
                <input
                  required
                  type="number"
                  min={movementMode === "OUT" ? 1 : undefined}
                  max={movementMode === "OUT" ? selectedMovementItem?.reste : undefined}
                  value={movementQuantity}
                  onChange={(event) => setMovementQuantity(event.target.value)}
                  className="mt-2 h-11 w-full rounded-2xl border border-pink-100 px-4 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                  placeholder={movementMode === "OUT" ? "Ex: 1" : "Ex: -2 ou 5"}
                />
              </label>

              {movementMode === "OUT" && (
                <>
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
                        className="h-11 min-w-0 flex-1 rounded-2xl border border-pink-100 px-4 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                        placeholder="Scanner le badge..."
                      />
                      <button
                        type="button"
                        onClick={() => void lookupStudentBadge()}
                        disabled={isLookingUpStudent}
                        className="rounded-2xl bg-[#ec008c] px-4 text-sm font-extrabold text-white shadow-lg shadow-pink-200 disabled:opacity-60"
                      >
                        {isLookingUpStudent ? "..." : "OK"}
                      </button>
                    </div>
                  </label>

                  <div className="rounded-2xl border border-pink-100 bg-pink-50/60 px-4 py-3">
                    <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Étudiant détecté</span>
                    {movementStudent ? (
                      <div className="mt-2">
                        <p className="text-sm font-extrabold text-slate-950">{movementStudent}</p>
                        <p className="text-xs font-bold text-slate-500">
                          Badge {movementStudentBadge || "—"}{movementStudentClass ? ` • ${movementStudentClass}` : ""}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm font-bold text-slate-500">Scannez le badge pour vérifier le bénéficiaire.</p>
                    )}
                    {studentLookupMessage && !movementStudent && (
                      <p className="mt-2 text-xs font-bold text-pink-700">{studentLookupMessage}</p>
                    )}
                  </div>
                </>
              )}

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Lieu</span>
                <input
                  value={movementLocation}
                  onChange={(event) => setMovementLocation(event.target.value)}
                  className="mt-2 h-11 w-full rounded-2xl border border-pink-100 px-4 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                  placeholder="Infirmerie, pharmacie..."
                />
              </label>

              <div className="rounded-2xl border border-pink-100 bg-white px-4 py-3">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Responsable</span>
                <p className="mt-1 text-sm font-extrabold text-slate-950">{movementResponsible || currentOperator}</p>
                <p className="text-xs font-semibold text-slate-400">Compte connecté • enregistré automatiquement</p>
              </div>

              <label className="md:col-span-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  {movementMode === "OUT" ? "Observation / motif" : "Motif de correction"}
                </span>
                <textarea
                  value={movementReason}
                  onChange={(event) => setMovementReason(event.target.value)}
                  className="mt-2 min-h-20 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                  placeholder={movementMode === "OUT" ? "Ex: douleur, soin, urgence..." : "Ex: inventaire physique, erreur de saisie..."}
                />
              </label>
            </div>

            <div className="mt-4 rounded-2xl bg-pink-50 p-3 text-sm font-semibold text-slate-600">
              {movementMode === "OUT"
                ? "La quantité sera retirée automatiquement du reste disponible et l'opération sera enregistrée."
                : "La correction modifie le reste disponible avec une valeur positive ou négative."}
            </div>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setMovementMode(null)}
                className="rounded-2xl border border-pink-100 bg-white px-5 py-3 text-sm font-extrabold text-slate-600 transition hover:bg-pink-50 hover:text-[#ec008c]"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isMovingStock || !movementMedicationId || !movementQuantity}
                className="rounded-2xl bg-[#ec008c] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isMovingStock ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {daModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <form
            onSubmit={addDaQuantity}
            className="w-full max-w-lg rounded-3xl border border-pink-100 bg-white p-6 shadow-2xl shadow-pink-200"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex rounded-full bg-pink-100 px-3 py-1 text-xs font-extrabold text-[#ec008c]">
                  Distribution DA
                </p>
                <h3 className="mt-3 text-2xl font-extrabold text-slate-950">
                  Ajouter une DA
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  {daModalItem.name} • Reste disponible: {daModalItem.reste}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDaModalItem(null)}
                className="rounded-2xl border border-pink-100 p-2 text-slate-500 transition hover:bg-pink-50 hover:text-[#ec008c]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  DA
                </span>
                <select
                  value={daSlot}
                  onChange={(event) => setDaSlot(event.target.value as DaSlot)}
                  className="mt-2 h-12 w-full rounded-2xl border border-pink-100 bg-white px-4 text-sm font-bold text-slate-700 outline-none focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                >
                  {daSlots.map((slot) => (
                    <option key={slot.value} value={slot.value}>
                      {slot.label} actuelle: {daModalItem[slot.value]}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Quantité
                </span>
                <input
                  required
                  type="number"
                  min={1}
                  max={daModalItem.reste}
                  value={daQuantity}
                  onChange={(event) => setDaQuantity(event.target.value)}
                  className="mt-2 h-12 w-full rounded-2xl border border-pink-100 px-4 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                  placeholder="Ex: 5"
                />
              </label>
            </div>

            <div className="mt-6 rounded-2xl bg-pink-50 p-4 text-sm font-semibold text-slate-600">
              Cette quantité sera ajoutée à la DA choisie et retirée du Reste.
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDaModalItem(null)}
                className="rounded-2xl border border-pink-100 bg-white px-5 py-3 text-sm font-extrabold text-slate-600 transition hover:bg-pink-50 hover:text-[#ec008c]"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isAddingDa || !daQuantity}
                className="rounded-2xl bg-[#ec008c] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isAddingDa ? "Ajout..." : "Ajouter la DA"}
              </button>
            </div>
          </form>
        </div>
      )}

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <form
            onSubmit={submitCreateProduct}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-pink-100 bg-white p-6 shadow-2xl shadow-pink-200"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex rounded-full bg-pink-100 px-3 py-1 text-xs font-extrabold text-[#ec008c]">
                  Nouveau stock
                </p>
                <h3 className="mt-3 text-2xl font-extrabold text-slate-950">
                  Ajouter un produit
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  Les quantités seront vérifiées automatiquement pour générer les alertes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-2xl border border-pink-100 p-2 text-slate-500 transition hover:bg-pink-50 hover:text-[#ec008c]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  N°
                </span>
                <input
                  value={createForm.stockNumber}
                  onChange={(event) => updateCreateField("stockNumber", event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                  placeholder="Ex: 1"
                />
              </label>

              <label className="md:col-span-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Désignation *
                </span>
                <input
                  required
                  minLength={2}
                  value={createForm.name}
                  onChange={(event) => updateCreateField("name", event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                  placeholder="Ex: Paracétamol 500mg"
                />
              </label>

              {[
                ["category", "Catégorie", "Médicament"],
                ["reference", "Référence", "REF-001"],
                ["unit", "Unité", "boîte, unité, flacon..."],
                ["location", "Localisation", "Armoire A"],
                ["batch", "Lot", "LOT-2026"],
              ].map(([field, label, placeholder]) => (
                <label key={field}>
                  <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                    {label}
                  </span>
                  <input
                    value={createForm[field as keyof CreateStockForm]}
                    onChange={(event) =>
                      updateCreateField(field as keyof CreateStockForm, event.target.value)
                    }
                    className="mt-2 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                    placeholder={placeholder}
                  />
                </label>
              ))}

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  QTÉ *
                </span>
                <input
                  required
                  type="number"
                  min={0}
                  value={createForm.quantity}
                  onChange={(event) => updateCreateField("quantity", event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                />
              </label>

              {[
                ["da1", "DA1"],
                ["da2", "DA2"],
                ["da3", "DA3"],
                ["da4", "DA4"],
                ["da5", "DA5"],
              ].map(([field, label]) => (
                <label key={field}>
                  <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                    {label}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={createForm[field as keyof CreateStockForm]}
                    onChange={(event) =>
                      updateCreateField(field as keyof CreateStockForm, event.target.value)
                    }
                    className="mt-2 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                  />
                </label>
              ))}

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Reste
                </span>
                <input
                  type="number"
                  min={0}
                  value={createForm.reste}
                  onChange={(event) => updateCreateField("reste", event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                  placeholder="Calculé si vide"
                />
              </label>

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Seuil minimum
                </span>
                <input
                  type="number"
                  min={0}
                  value={createForm.minQuantity}
                  onChange={(event) => updateCreateField("minQuantity", event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                />
              </label>

              <label>
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Date d&apos;expiration
                </span>
                <input
                  type="date"
                  value={createForm.expiresAt}
                  onChange={(event) => updateCreateField("expiresAt", event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#ec008c] focus:ring-4 focus:ring-pink-100"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-2xl border border-pink-100 bg-white px-5 py-3 text-sm font-extrabold text-slate-600 transition hover:bg-pink-50 hover:text-[#ec008c]"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="rounded-2xl bg-[#ec008c] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCreating ? "Ajout en cours..." : "Enregistrer le produit"}
              </button>
            </div>
          </form>
        </div>
      )}
    </LayoutShell>
  );
}
