"use client";

import Sidebar from "@/compenents/Sidebar/page";
import { ApiError, apiFetch } from "@/lib/api";
import {
  AlertTriangle,
  CalendarPlus,
  Clock,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

type ShiftType = "MORNING" | "EVENING" | "NIGHT" | "ON_CALL";

type Employee = {
  id: string;
  name: string;
  role: string | null;
  department: string | null;
  initials: string;
  status: string;
};

type Shift = {
  id: string;
  type: ShiftType;
  label: string;
  startsAt: string;
  endsAt: string;
  note: string | null;
  member: {
    id: string;
    name: string;
    role: string | null;
    department: string | null;
    initials: string;
  };
};

type ShiftsResponse = {
  summary: {
    total: number;
    morning: number;
    evening: number;
    night: number;
    onCall: number;
  };
  shifts: Shift[];
};

type EmployeesResponse = {
  employees: Employee[];
};

const shiftTypeOptions: Array<{ value: ShiftType; label: string }> = [
  { value: "MORNING", label: "Matin" },
  { value: "EVENING", label: "Après-midi" },
  { value: "NIGHT", label: "Nuit" },
  { value: "ON_CALL", label: "Astreinte" },
];

function startOfWeek(date: Date) {
  const copy = new Date(date);
  const day = copy.getDay() || 7;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - day + 1);
  return copy;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

function formatHour(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getShiftStyle(type?: ShiftType) {
  if (type === "MORNING") return "border-emerald-100 bg-emerald-50 text-emerald-700";
  if (type === "EVENING") return "border-pink-100 bg-pink-50 text-pink-700";
  if (type === "NIGHT") return "border-indigo-100 bg-indigo-50 text-indigo-700";
  if (type === "ON_CALL") return "border-amber-100 bg-amber-50 text-amber-700";
  return "border-slate-100 bg-slate-50 text-slate-400";
}

export default function ShiftsPage() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [data, setData] = useState<ShiftsResponse | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    memberId: "",
    type: "MORNING" as ShiftType,
    date: toDateInputValue(new Date()),
    startsAt: "07:00",
    endsAt: "15:00",
    note: "",
  });

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );

  const from = weekStart.toISOString();
  const to = addDays(weekStart, 7).toISOString();

  const load = async () => {
    setError("");
    setIsLoading(true);
    try {
      const [shiftsData, employeeData] = await Promise.all([
        apiFetch<ShiftsResponse>(
          `/admin/shifts?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
        ),
        apiFetch<EmployeesResponse>("/admin/employees"),
      ]);
      setData(shiftsData);
      setEmployees(employeeData.employees.filter((employee) => employee.status === "ACTIVE"));
      setForm((current) => ({
        ...current,
        memberId:
          current.memberId ||
          employeeData.employees.find((employee) => employee.status === "ACTIVE")?.id ||
          "",
      }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger le planning");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);

  const filteredEmployees = employees.filter((employee) =>
    [employee.name, employee.role, employee.department]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const shiftsByMemberAndDay = new Map<string, Shift>();
  for (const shift of data?.shifts ?? []) {
    const dayKey = toDateInputValue(new Date(shift.startsAt));
    shiftsByMemberAndDay.set(`${shift.member.id}:${dayKey}`, shift);
  }

  const todayKey = toDateInputValue(new Date());
  const todayStaff = (data?.shifts ?? []).filter(
    (shift) => toDateInputValue(new Date(shift.startsAt)) === todayKey,
  );

  const submitShift = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      const startsAt = new Date(`${form.date}T${form.startsAt}:00`);
      const endsAt = new Date(`${form.date}T${form.endsAt}:00`);
      if (endsAt <= startsAt) endsAt.setDate(endsAt.getDate() + 1);

      await apiFetch<Shift>("/admin/shifts", {
        method: "POST",
        body: JSON.stringify({
          memberId: form.memberId,
          type: form.type,
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          note: form.note || undefined,
        }),
      });

      setForm((current) => ({ ...current, note: "" }));
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible d'ajouter le shift");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <div className="flex min-h-screen">
        <Sidebar activePage="Shifts" />

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-pink-100 px-4 py-2 text-xs font-extrabold text-[#ec008c]">
                Planning connecté
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
                Planning des <span className="text-[#ec008c]">shifts</span>
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Les shifts ci-dessous viennent de PostgreSQL via Prisma.
              </p>
            </div>

            <button
              onClick={() => void load()}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]"
            >
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
          </header>

          {error && (
            <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Shifts semaine" value={String(data?.summary.total ?? 0)} icon={Clock} />
            <StatCard title="Matin" value={String(data?.summary.morning ?? 0)} icon={Users} accent="text-emerald-600" bg="bg-emerald-50" />
            <StatCard title="Nuit" value={String(data?.summary.night ?? 0)} icon={AlertTriangle} accent="text-indigo-600" bg="bg-indigo-50" />
            <StatCard title="Astreinte" value={String(data?.summary.onCall ?? 0)} icon={CalendarPlus} accent="text-amber-600" bg="bg-amber-50" />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 xl:col-span-9">
              <div className="flex flex-col gap-4 border-b border-pink-50 p-5 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-950">Calendrier hebdomadaire</h3>
                  <p className="mt-1 text-sm font-semibold text-slate-500">
                    Semaine du {weekDays[0].toLocaleDateString("fr-FR")} au{" "}
                    {weekDays[6].toLocaleDateString("fr-FR")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setWeekStart(addDays(weekStart, -7))}
                    className="rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]"
                  >
                    Précédent
                  </button>
                  <button
                    onClick={() => setWeekStart(startOfWeek(new Date()))}
                    className="rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 hover:bg-pink-600"
                  >
                    Aujourd’hui
                  </button>
                  <button
                    onClick={() => setWeekStart(addDays(weekStart, 7))}
                    className="rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]"
                  >
                    Suivant
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-sm">
                  <thead className="bg-pink-50/70 text-slate-500">
                    <tr>
                      <th className="w-64 px-5 py-4 text-left font-extrabold">Employé</th>
                      {weekDays.map((day) => (
                        <th key={day.toISOString()} className="px-4 py-4 text-center font-extrabold">
                          {day.toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit" })}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-pink-50">
                    {isLoading ? (
                      <tr>
                        <td colSpan={8} className="px-5 py-10 text-center font-semibold text-slate-500">
                          Chargement du planning...
                        </td>
                      </tr>
                    ) : filteredEmployees.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-5 py-10 text-center font-semibold text-slate-500">
                          Aucun employé actif trouvé.
                        </td>
                      </tr>
                    ) : (
                      filteredEmployees.map((employee) => (
                        <tr key={employee.id} className="hover:bg-pink-50/30">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <Avatar initials={employee.initials} />
                              <div>
                                <p className="font-extrabold text-slate-950">{employee.name}</p>
                                <p className="text-xs font-semibold text-slate-500">
                                  {employee.role ?? "Membre"} • {employee.department ?? "Équipe médicale"}
                                </p>
                              </div>
                            </div>
                          </td>
                          {weekDays.map((day) => {
                            const key = `${employee.id}:${toDateInputValue(day)}`;
                            const shift = shiftsByMemberAndDay.get(key);
                            return (
                              <td key={day.toISOString()} className="px-4 py-4 text-center">
                                <div className={`mx-auto inline-flex min-w-24 flex-col rounded-2xl border px-3 py-2 text-xs font-extrabold ${getShiftStyle(shift?.type)}`}>
                                  <span>{shift?.label ?? "Repos"}</span>
                                  <span className="mt-1 font-semibold opacity-80">
                                    {shift ? `${formatHour(shift.startsAt)} - ${formatHour(shift.endsAt)}` : "—"}
                                  </span>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <aside className="space-y-6 xl:col-span-3">
              <form onSubmit={submitShift} className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
                <h3 className="text-lg font-extrabold text-slate-950">Ajouter un shift</h3>
                <div className="mt-4 space-y-3">
                  <select
                    value={form.memberId}
                    onChange={(event) => setForm({ ...form, memberId: event.target.value })}
                    className="w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]"
                    required
                  >
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>{employee.name}</option>
                    ))}
                  </select>
                  <select
                    value={form.type}
                    onChange={(event) => setForm({ ...form, type: event.target.value as ShiftType })}
                    className="w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]"
                  >
                    {shiftTypeOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} className="w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="time" value={form.startsAt} onChange={(event) => setForm({ ...form, startsAt: event.target.value })} className="rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]" />
                    <input type="time" value={form.endsAt} onChange={(event) => setForm({ ...form, endsAt: event.target.value })} className="rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]" />
                  </div>
                  <textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Note optionnelle" className="min-h-20 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]" />
                  <button disabled={isSaving || employees.length === 0} className="w-full rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 disabled:cursor-not-allowed disabled:opacity-60">
                    {isSaving ? "Enregistrement..." : "Créer le shift"}
                  </button>
                </div>
              </form>

              <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
                <h3 className="text-lg font-extrabold text-slate-950">Équipe aujourd’hui</h3>
                <div className="mt-4 space-y-4">
                  {todayStaff.length === 0 ? (
                    <p className="text-sm font-semibold text-slate-500">Aucun shift aujourd’hui.</p>
                  ) : (
                    todayStaff.map((shift) => (
                      <div key={shift.id} className="flex items-center gap-3">
                        <Avatar initials={shift.member.initials} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-extrabold text-slate-950">{shift.member.name}</p>
                          <p className="text-xs font-semibold text-slate-500">{formatHour(shift.startsAt)} - {formatHour(shift.endsAt)}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${getShiftStyle(shift.type)}`}>
                          {shift.label}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex h-12 min-w-0 items-center gap-3 rounded-2xl border border-pink-100 bg-white px-4 shadow-sm">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  placeholder="Filtrer l'équipe..."
                />
              </div>
            </aside>
          </section>
        </main>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  accent = "text-[#ec008c]",
  bg = "bg-pink-50",
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  accent?: string;
  bg?: string;
}) {
  return (
    <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${bg}`}>
        <Icon className={`h-7 w-7 ${accent}`} />
      </div>
      <p className="mt-5 text-sm font-semibold text-slate-500">{title}</p>
      <h3 className={`mt-1 text-3xl font-extrabold ${accent}`}>{value}</h3>
    </div>
  );
}

function Avatar({ initials }: { initials: string }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-fuchsia-600 text-sm font-bold text-white shadow-sm shadow-pink-200">
      {initials}
    </div>
  );
}
