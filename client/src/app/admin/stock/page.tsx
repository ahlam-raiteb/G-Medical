import Sidebar from "@/compenents/Sidebar/page";
import {
  Home,
  Package,
  Users,
  Clock,
  CalendarDays,
  Search,
  Bell,
  AlertTriangle,
  CheckCircle2,
  Info,
  ChevronRight,
  ShieldCheck,
  Activity,
  Plus,
  Download,
  Upload,
  Filter,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";



const stockItems = [
  {
    name: "Paracétamol 500mg",
    category: "Médicament",
    reference: "MED-001",
    quantity: 1250,
    minStock: 500,
    unit: "Boîtes",
    location: "Armoire A1",
    batch: "LOT-2026-04",
    expiry: "15 Juin 2026",
    status: "OK",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    name: "Gants médicaux Medium",
    category: "Consommable",
    reference: "CON-024",
    quantity: 120,
    minStock: 300,
    unit: "Unités",
    location: "Stock B2",
    batch: "GLV-2026-01",
    expiry: "—",
    status: "Stock bas",
    statusClass: "bg-pink-50 text-pink-700 border-pink-200",
  },
  {
    name: "Seringues 5ml",
    category: "Matériel",
    reference: "MAT-017",
    quantity: 850,
    minStock: 500,
    unit: "Unités",
    location: "Stock C1",
    batch: "SYR-2026-02",
    expiry: "10 Août 2026",
    status: "Expire bientôt",
    statusClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    name: "Solution antiseptique",
    category: "Hygiène",
    reference: "HYG-011",
    quantity: 60,
    minStock: 100,
    unit: "Flacons",
    location: "Armoire A3",
    batch: "ANT-2026-03",
    expiry: "05 Juil 2026",
    status: "Stock bas",
    statusClass: "bg-pink-50 text-pink-700 border-pink-200",
  },
  {
    name: "Masques chirurgicaux",
    category: "Consommable",
    reference: "CON-033",
    quantity: 2400,
    minStock: 1000,
    unit: "Unités",
    location: "Stock B1",
    batch: "MSK-2026-08",
    expiry: "—",
    status: "OK",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
];

const stockMovements = [
  { item: "Paracétamol 500mg", type: "Entrée", quantity: "+250", date: "Aujourd’hui", user: "Admin Stock" },
  { item: "Gants médicaux Medium", type: "Sortie", quantity: "-80", date: "Hier", user: "Nurse Emily" },
  { item: "Solution antiseptique", type: "Sortie", quantity: "-20", date: "Hier", user: "Dr. Sarah" },
  { item: "Seringues 5ml", type: "Correction", quantity: "+50", date: "12 Mai", user: "Admin Stock" },
];

function LayoutShell({ active = "Stock", title, subtitle, children }) {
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
                <input className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder="Rechercher..." />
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

function StatCard({ title, value, subtitle, icon: Icon, accent = "text-[#ec008c]", bg = "bg-pink-50" }) {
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
  return (
    <LayoutShell
      active="Stock"
      title={<>Gestion du <span className="text-[#ec008c]">stock</span></>}
      subtitle="Suivez les médicaments, consommables, quantités, expirations et mouvements de stock."
    >
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Produits référencés" value="500+" subtitle="Médicaments et consommables" icon={Package} />
        <StatCard title="Stock bas" value="12" subtitle="Articles sous le minimum" icon={AlertTriangle} accent="text-pink-600" bg="bg-pink-50" />
        <StatCard title="Expirent bientôt" value="8" subtitle="Dans les 30 prochains jours" icon={Info} accent="text-amber-600" bg="bg-amber-50" />
        <StatCard title="Stock OK" value="436" subtitle="Articles disponibles" icon={CheckCircle2} accent="text-emerald-600" bg="bg-emerald-50" />
      </section>

      <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 xl:col-span-9">
          <div className="flex flex-col gap-4 border-b border-pink-50 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-slate-950">Inventaire médical</h3>
              <p className="mt-1 text-sm font-semibold text-slate-500">Liste complète des articles du département.</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button className="inline-flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]"><Filter className="h-4 w-4" />Filtrer</button>
              <button className="inline-flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]"><Upload className="h-4 w-4" />Importer</button>
              <button className="inline-flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]"><Download className="h-4 w-4" />Exporter</button>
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
                {stockItems.map((item) => (
                  <tr key={item.reference} className="hover:bg-pink-50/40">
                    <td className="px-5 py-4">
                      <div className="font-extrabold text-slate-950">{item.name}</div>
                      <div className="text-xs font-semibold text-slate-400">Lot: {item.batch}</div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.category}</td>
                    <td className="px-5 py-4 font-semibold text-slate-500">{item.reference}</td>
                    <td className={`px-5 py-4 font-extrabold ${item.quantity <= item.minStock ? "text-pink-600" : "text-slate-950"}`}>{item.quantity}</td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.minStock}</td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.unit}</td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.expiry}</td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{item.location}</td>
                    <td className="px-5 py-4"><span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${item.statusClass}`}>{item.status}</span></td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button className="rounded-xl border border-pink-100 p-2 text-slate-500 hover:bg-pink-50 hover:text-[#ec008c]"><Pencil className="h-4 w-4" /></button>
                        <button className="rounded-xl border border-pink-100 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                        <button className="rounded-xl border border-pink-100 p-2 text-slate-500 hover:bg-pink-50 hover:text-[#ec008c]"><MoreHorizontal className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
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
                <div key={`${movement.item}-${movement.date}`} className="border-b border-pink-50 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-slate-950">{movement.item}</p>
                      <p className="mt-1 text-xs font-semibold text-slate-500">{movement.type} • {movement.user}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${movement.quantity.startsWith("+") ? "bg-emerald-50 text-emerald-700" : "bg-pink-50 text-pink-700"}`}>{movement.quantity}</span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-400">{movement.date}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </LayoutShell>
  );
}