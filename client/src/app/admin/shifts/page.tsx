import Sidebar from "@/compenents/Sidebar/page";
import {
  Home,
  Package,
  Users,
  Clock,
  CalendarDays,
  BarChart3,
  Search,
  Bell,
  AlertTriangle,
  Info,
  ChevronRight,
  ShieldCheck,
  Activity,
  Plus,
  Download,
  CalendarPlus,
  UserRound,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";



const shiftRows = [
  {
    employee: "Dr. Sarah Johnson",
    role: "Médecin",
    initials: "SJ",
    total: "32h",
    status: "Présent",
    shifts: ["Matin", "Matin", "Repos", "Après-midi", "Matin", "Repos", "Repos"],
  },
  {
    employee: "Dr. Michael Lee",
    role: "Résident",
    initials: "ML",
    total: "40h",
    status: "Présent",
    shifts: ["Après-midi", "Après-midi", "Nuit", "Nuit", "Repos", "Matin", "Repos"],
  },
  {
    employee: "Nurse Emily Davis",
    role: "Infirmière",
    initials: "ED",
    total: "48h",
    status: "Présent",
    shifts: ["Matin", "Repos", "Matin", "Matin", "Après-midi", "Après-midi", "Nuit"],
  },
  {
    employee: "Nurse James Wilson",
    role: "Infirmier",
    initials: "JW",
    total: "40h",
    status: "Repos",
    shifts: ["Nuit", "Nuit", "Repos", "Nuit", "Nuit", "Repos", "Matin"],
  },
  {
    employee: "Nurse Lina Karim",
    role: "Infirmière",
    initials: "LK",
    total: "24h",
    status: "Présent",
    shifts: ["Repos", "Matin", "Matin", "Repos", "Après-midi", "Repos", "Repos"],
  },
];

const days = ["Lun 19", "Mar 20", "Mer 21", "Jeu 22", "Ven 23", "Sam 24", "Dim 25"];

const todayStaff = [
  { name: "Dr. Sarah Johnson", role: "Médecin", time: "7h - 15h", type: "Matin", initials: "SJ" },
  { name: "Dr. Michael Lee", role: "Résident", time: "15h - 23h", type: "Après-midi", initials: "ML" },
  { name: "Nurse Emily Davis", role: "Infirmière", time: "7h - 15h", type: "Matin", initials: "ED" },
  { name: "Nurse James Wilson", role: "Infirmier", time: "23h - 7h", type: "Nuit", initials: "JW" },
];

function LayoutShell({ active = "Shifts", title, subtitle, children }) {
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

function Avatar({ initials }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-fuchsia-600 text-sm font-bold text-white shadow-sm shadow-pink-200">
      {initials}
    </div>
  );
}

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

export default function ShiftsPage() {
  return (
    <LayoutShell
      active="Shifts"
      title={<>Planning des <span className="text-[#ec008c]">shifts</span></>}
      subtitle="Organisez les horaires, suivez la présence et évitez les conflits de planning."
    >
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Shifts aujourd’hui" value="18" subtitle="Planning actif" icon={Clock} />
        <StatCard title="Employés présents" value="14" subtitle="Sur les shifts du jour" icon={Users} accent="text-emerald-600" bg="bg-emerald-50" />
        <StatCard title="Conflits" value="2" subtitle="À corriger rapidement" icon={AlertTriangle} accent="text-pink-600" bg="bg-pink-50" />
        <StatCard title="Heures semaine" value="312h" subtitle="Total planifié" icon={BarChart3} accent="text-fuchsia-600" bg="bg-fuchsia-50" />
      </section>

      <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 xl:col-span-9">
          <div className="flex flex-col gap-4 border-b border-pink-50 p-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-slate-950">Calendrier hebdomadaire</h3>
              <p className="mt-1 text-sm font-semibold text-slate-500">Semaine du 19 Mai au 25 Mai 2026</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button className="inline-flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]"><ArrowLeft className="h-4 w-4" />Précédent</button>
              <button className="inline-flex items-center gap-2 rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 hover:bg-pink-600">Aujourd’hui</button>
              <button className="inline-flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]">Suivant<ArrowRight className="h-4 w-4" /></button>
              <button className="inline-flex items-center gap-2 rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 hover:bg-pink-600"><CalendarPlus className="h-4 w-4" />Ajouter shift</button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-sm">
              <thead className="bg-pink-50/70 text-slate-500">
                <tr>
                  <th className="w-64 px-5 py-4 text-left font-extrabold">Employé</th>
                  {days.map((day) => <th key={day} className="px-4 py-4 text-center font-extrabold">{day}</th>)}
                  <th className="px-5 py-4 text-center font-extrabold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-50">
                {shiftRows.map((row) => (
                  <tr key={row.employee} className="hover:bg-pink-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar initials={row.initials} />
                        <div>
                          <p className="font-extrabold text-slate-950">{row.employee}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <p className="text-xs font-semibold text-slate-500">{row.role}</p>
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${row.status === "Présent" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{row.status}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    {row.shifts.map((shift, index) => (
                      <td key={`${row.employee}-${index}`} className="px-3 py-4 text-center">
                        <button className={`w-full rounded-2xl border px-3 py-2 transition hover:scale-[1.02] ${getShiftStyle(shift)}`}>
                          <p className="text-xs font-extrabold">{shift}</p>
                          <p className="mt-1 text-[11px] font-bold opacity-80">{getShiftTime(shift)}</p>
                        </button>
                      </td>
                    ))}
                    <td className="px-5 py-4 text-center font-extrabold text-slate-950">{row.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-4 border-t border-pink-50 p-5 text-xs font-bold text-slate-500">
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-emerald-500" /> Matin: 7h - 15h</span>
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#ec008c]" /> Après-midi: 15h - 23h</span>
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-indigo-500" /> Nuit: 23h - 7h</span>
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-slate-300" /> Repos</span>
          </div>
        </div>

        <div className="space-y-6 xl:col-span-3">
          <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-950">Équipe aujourd’hui</h3>
              <UserRound className="h-5 w-5 text-[#ec008c]" />
            </div>

            <div className="mt-5 space-y-4">
              {todayStaff.map((person) => (
                <div key={person.name} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-pink-50/60">
                  <Avatar initials={person.initials} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-slate-950">{person.name}</p>
                    <p className="truncate text-xs font-semibold text-slate-500">{person.role}</p>
                  </div>
                  <div className="text-right">
                    <span className={`rounded-full border px-2 py-1 text-[11px] font-bold ${getShiftStyle(person.type)}`}>{person.type}</span>
                    <p className="mt-1 text-xs font-bold text-slate-500">{person.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
            <h3 className="text-lg font-extrabold text-slate-950">Alertes planning</h3>
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl border border-pink-100 bg-pink-50 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#ec008c]" />
                  <div>
                    <p className="text-sm font-extrabold text-slate-950">Conflit détecté</p>
                    <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">Dr. Michael Lee a deux shifts proches cette semaine.</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div>
                    <p className="text-sm font-extrabold text-slate-950">Couverture faible</p>
                    <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">Dimanche matin a besoin d’un membre supplémentaire.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
            <h3 className="text-lg font-extrabold text-slate-950">Actions rapides</h3>
            <div className="mt-4 space-y-3">
              <button className="flex w-full items-center justify-between rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 hover:bg-pink-600">Créer un shift <Plus className="h-4 w-4" /></button>
              <button className="flex w-full items-center justify-between rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 hover:bg-pink-50 hover:text-[#ec008c]">Exporter planning <Download className="h-4 w-4" /></button>
              <button className="flex w-full items-center justify-between rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 hover:bg-pink-50 hover:text-[#ec008c]">Gérer absences <ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </section>
    </LayoutShell>
  );
}