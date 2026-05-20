import Sidebar from "@/compenents/Sidebar/page";
import {
  Package,
  ClipboardList,
  Users,
  Clock,
  CalendarDays,
  Search,
  Bell,
  AlertTriangle,
  CheckCircle2,
  Info,
  ChevronRight,
  Activity,
  CalendarCheck,
  UserRound,
  Box,
  Plus,
} from "lucide-react";


const stockItems = [
  {
    name: "Paracétamol 500mg",
    quantity: "1,250",
    minStock: "500",
    expiry: "15 Juin 2026",
    status: "OK",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    quantityClass: "text-emerald-600",
  },
  {
    name: "Gants médicaux",
    quantity: "120",
    minStock: "300",
    expiry: "—",
    status: "Stock bas",
    statusClass: "bg-pink-50 text-pink-700 border-pink-200",
    quantityClass: "text-pink-600",
  },
  {
    name: "Seringues 5ml",
    quantity: "850",
    minStock: "500",
    expiry: "10 Août 2026",
    status: "Expire bientôt",
    statusClass: "bg-amber-50 text-amber-700 border-amber-200",
    quantityClass: "text-slate-800",
  },
  {
    name: "Solution antiseptique",
    quantity: "60",
    minStock: "100",
    expiry: "05 Juil 2026",
    status: "Stock bas",
    statusClass: "bg-pink-50 text-pink-700 border-pink-200",
    quantityClass: "text-pink-600",
  },
];

const tasks = [
  {
    title: "Réapprovisionner le Paracétamol",
    meta: "Gestion de stock • Aujourd’hui",
    status: "À faire",
    icon: Box,
    iconClass: "bg-pink-100 text-pink-600",
    statusClass: "bg-pink-50 text-pink-700",
  },
  {
    title: "Vérifier les dossiers du personnel",
    meta: "Ressources humaines • Demain",
    status: "En cours",
    icon: Users,
    iconClass: "bg-fuchsia-100 text-fuchsia-600",
    statusClass: "bg-fuchsia-50 text-fuchsia-700",
  },
  {
    title: "Mettre à jour les contacts d’urgence",
    meta: "Administration • Dans 2 jours",
    status: "À faire",
    icon: ClipboardList,
    iconClass: "bg-pink-100 text-pink-600",
    statusClass: "bg-pink-50 text-pink-700",
  },
  {
    title: "Audit mensuel de sécurité",
    meta: "Qualité • Terminé",
    status: "Terminé",
    icon: CheckCircle2,
    iconClass: "bg-emerald-100 text-emerald-600",
    statusClass: "bg-emerald-50 text-emerald-700",
  },
];

const alerts = [
  {
    title: "3 produits expirent bientôt",
    text: "Vérifier les détails du stock",
    time: "10min",
    icon: AlertTriangle,
    iconClass: "bg-pink-100 text-pink-600",
  },
  {
    title: "Conflit de shift détecté",
    text: "2 conflits nécessitent une attention",
    time: "25min",
    icon: AlertTriangle,
    iconClass: "bg-red-100 text-red-600",
  },
  {
    title: "Stock bas: Gants médicaux",
    text: "Seulement 120 restants",
    time: "1h",
    icon: Info,
    iconClass: "bg-blue-100 text-blue-600",
  },
  {
    title: "Nouvelle demande envoyée",
    text: "Demande matériel #REQ-1287",
    time: "2h",
    icon: CheckCircle2,
    iconClass: "bg-emerald-100 text-emerald-600",
  },
];

const staff = [
  { name: "Dr. Sarah Johnson", role: "Médecin", hours: "6h 30m", initials: "SJ" },
  { name: "Dr. Michael Lee", role: "Résident", hours: "8h 15m", initials: "ML" },
  { name: "Nurse Emily Davis", role: "Infirmière", hours: "7h 45m", initials: "ED" },
  { name: "Nurse James Wilson", role: "Infirmier", hours: "8h 00m", initials: "JW" },
];

const shiftRows = [
  {
    employee: "Dr. Sarah Johnson",
    role: "Médecin",
    initials: "SJ",
    shifts: ["Matin", "Matin", "—", "Après-midi", "Matin", "—", "—"],
  },
  {
    employee: "Dr. Michael Lee",
    role: "Résident",
    initials: "ML",
    shifts: ["Après-midi", "Après-midi", "Nuit", "Nuit", "—", "Matin", "—"],
  },
  {
    employee: "Nurse Emily Davis",
    role: "Infirmière",
    initials: "ED",
    shifts: ["Matin", "—", "Matin", "Matin", "Après-midi", "Après-midi", "Nuit"],
  },
  {
    employee: "Nurse James Wilson",
    role: "Infirmier",
    initials: "JW",
    shifts: ["Nuit", "Nuit", "—", "Nuit", "Nuit", "—", "Matin"],
  },
];

const days = ["Lun 19", "Mar 20", "Mer 21", "Jeu 22", "Ven 23", "Sam 24", "Dim 25"];

function getShiftStyle(shift) {
  if (shift === "Matin") return "text-emerald-700 bg-emerald-50 border-emerald-100";
  if (shift === "Après-midi") return "text-pink-700 bg-pink-50 border-pink-100";
  if (shift === "Nuit") return "text-indigo-700 bg-indigo-50 border-indigo-100";
  return "text-slate-400 bg-slate-50 border-slate-100";
}

function getShiftTime(shift) {
  if (shift === "Matin") return "7h - 15h";
  if (shift === "Après-midi") return "15h - 23h";
  if (shift === "Nuit") return "23h - 7h";
  return "Repos";
}

function StatCard({ title, value, subtitle, icon: Icon, accent, bg }) {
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

function Avatar({ initials }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-fuchsia-600 text-sm font-bold text-white shadow-sm shadow-pink-200">
      {initials}
    </div>
  );
}

export default function MedicalDepartmentDashboard() {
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
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
                Tableau de bord <span className="text-[#ec008c]">médical</span>
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Gérez les médicaments, les équipes, les tâches et les horaires en toute simplicité.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-12 min-w-0 items-center gap-3 rounded-2xl border border-pink-100 bg-white px-4 shadow-sm sm:w-96">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  placeholder="Rechercher médicament, employé, tâche..."
                />
              </div>

              <button className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-100 bg-white text-slate-600 shadow-sm transition hover:text-[#ec008c]">
                <Bell className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#ec008c] text-xs font-bold text-white">
                  3
                </span>
              </button>

              <button className="flex h-12 items-center gap-2 rounded-2xl bg-[#ec008c] px-5 text-sm font-extrabold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-600">
                <Plus className="h-4 w-4" />
                Nouveau
              </button>
            </div>
          </header>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Médicaments référencés"
              value="500+"
              subtitle="Produits et consommables"
              icon={Package}
              accent="text-[#ec008c]"
              bg="bg-pink-50"
            />
            <StatCard
              title="Alertes stock bas"
              value="12"
              subtitle="Nécessitent une action"
              icon={AlertTriangle}
              accent="text-fuchsia-600"
              bg="bg-fuchsia-50"
            />
            <StatCard
              title="Shifts aujourd’hui"
              value="18"
              subtitle="Équipe médicale active"
              icon={CalendarCheck}
              accent="text-emerald-600"
              bg="bg-emerald-50"
            />
            <StatCard
              title="Tâches en attente"
              value="9"
              subtitle="À traiter cette semaine"
              icon={ClipboardList}
              accent="text-[#ec008c]"
              bg="bg-pink-50"
            />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Stock Table Section */}
            <div className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 xl:col-span-5">
              <div className="flex items-center justify-between border-b border-pink-50 p-5">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-[#ec008c]" />
                  <h3 className="font-extrabold text-slate-950">Vue du stock</h3>
                </div>
                <button className="flex items-center gap-1 text-sm font-extrabold text-[#ec008c]">
                  Voir tout <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-pink-50/70 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Produit</th>
                      <th className="px-5 py-3">Qté</th>
                      <th className="px-5 py-3">Min.</th>
                      <th className="px-5 py-3">Expiration</th>
                      <th className="px-5 py-3">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-pink-50">
                    {stockItems.map((item) => (
                      <tr key={item.name} className="hover:bg-pink-50/40">
                        <td className="px-5 py-4 font-bold text-slate-800">{item.name}</td>
                        <td className={`px-5 py-4 font-extrabold ${item.quantityClass}`}>{item.quantity}</td>
                        <td className="px-5 py-4 text-slate-600">{item.minStock}</td>
                        <td className="px-5 py-4 text-slate-600">{item.expiry}</td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${item.statusClass}`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tasks Section */}
            <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 xl:col-span-4">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-[#ec008c]" />
                  <h3 className="font-extrabold text-slate-950">Gestion des tâches</h3>
                </div>
                <button className="text-sm font-extrabold text-[#ec008c]">Voir tout</button>
              </div>

              <div className="space-y-4">
                {tasks.map((task) => {
                  const Icon = task.icon;
                  return (
                    <div key={task.title} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-pink-50/60">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${task.iconClass}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold text-slate-950">{task.title}</p>
                        <p className="truncate text-xs font-semibold text-slate-500">{task.meta}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${task.statusClass}`}>
                        {task.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Alerts Section */}
            <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 xl:col-span-3">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-[#ec008c]" />
                  <h3 className="font-extrabold text-slate-950">Alertes récentes</h3>
                </div>
                <button className="text-sm font-extrabold text-[#ec008c]">Voir tout</button>
              </div>

              <div className="space-y-4">
                {alerts.map((alert) => {
                  const Icon = alert.icon;
                  return (
                    <div key={alert.title} className="flex gap-3 border-b border-pink-50 pb-4 last:border-0 last:pb-0">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${alert.iconClass}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold text-slate-950">{alert.title}</p>
                        <p className="text-xs font-semibold text-slate-500">{alert.text}</p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-slate-400">{alert.time}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Shifts Planning Section */}
            <div className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 xl:col-span-9">
              <div className="flex flex-col gap-4 border-b border-pink-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-[#ec008c]" />
                  <h3 className="font-extrabold text-slate-950">Planning des shifts</h3>
                  <span className="text-sm font-semibold text-slate-500">19 Mai - 25 Mai 2026</span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="rounded-xl border border-pink-100 px-3 py-2 text-sm font-extrabold text-slate-600 hover:bg-pink-50">
                    Semaine
                  </button>
                  <button className="rounded-xl bg-[#ec008c] px-4 py-2 text-sm font-extrabold text-white shadow-lg shadow-pink-200">
                    Aujourd’hui
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm">
                  <thead className="bg-pink-50/70 text-slate-500">
                    <tr>
                      <th className="w-56 px-5 py-4 text-left font-extrabold">Employé</th>
                      {days.map((day) => (
                        <th key={day} className="px-4 py-4 text-center font-extrabold">
                          {day}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-pink-50">
                    {shiftRows.map((row) => (
                      <tr key={row.employee}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar initials={row.initials} />
                            <div>
                              <p className="font-extrabold text-slate-950">{row.employee}</p>
                              <p className="text-xs font-semibold text-slate-500">{row.role}</p>
                            </div>
                          </div>
                        </td>
                        {row.shifts.map((shift, index) => (
                          <td key={`${row.employee}-${index}`} className="px-3 py-4 text-center">
                            <div className={`rounded-2xl border px-3 py-2 ${getShiftStyle(shift)}`}>
                              <p className="text-xs font-extrabold">{shift}</p>
                              <p className="mt-1 text-[11px] font-bold opacity-80">{getShiftTime(shift)}</p>
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap gap-4 border-t border-pink-50 p-5 text-xs font-bold text-slate-500">
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-emerald-500" /> Matin</span>
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#ec008c]" /> Après-midi</span>
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-indigo-500" /> Nuit</span>
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-slate-300" /> Repos</span>
              </div>
            </div>

            {/* Team Section */}
            <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 xl:col-span-3">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserRound className="h-5 w-5 text-[#ec008c]" />
                  <h3 className="font-extrabold text-slate-950">Équipe</h3>
                </div>
                <button className="text-sm font-extrabold text-[#ec008c]">Voir tout</button>
              </div>

              <div className="space-y-4">
                {staff.map((person) => (
                  <div key={person.name} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-pink-50/60">
                    <Avatar initials={person.initials} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-slate-950">{person.name}</p>
                      <p className="truncate text-xs font-semibold text-slate-500">{person.role}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-emerald-600">{person.hours}</p>
                      <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700">
                        Présent
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <button className="mt-5 w-full rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 transition hover:scale-[1.01] hover:bg-pink-600">
                Rapport de présence
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}