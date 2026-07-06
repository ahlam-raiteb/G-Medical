"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, Moon, Sun, TimerReset, UserCheck } from "lucide-react";
import { SidebarUser } from "@/compenents/sidebarUser/page";
import { apiFetch } from "@/lib/api";

type Shift = {
  id: string;
  type: "MORNING" | "EVENING" | "NIGHT" | "ON_CALL";
  startsAt: string;
  endsAt: string;
  note: string | null;
};

const shiftConfig = {
  MORNING: {
    label: "Matin",
    icon: Sun,
    chip: "bg-emerald-50 text-emerald-700 border-emerald-100",
    card: "from-emerald-50 to-white border-emerald-100",
  },
  EVENING: {
    label: "Après-midi",
    icon: Clock,
    chip: "bg-pink-50 text-pink-700 border-pink-100",
    card: "from-pink-50 to-white border-pink-100",
  },
  NIGHT: {
    label: "Nuit",
    icon: Moon,
    chip: "bg-indigo-50 text-indigo-700 border-indigo-100",
    card: "from-indigo-50 to-white border-indigo-100",
  },
  ON_CALL: {
    label: "Astreinte",
    icon: TimerReset,
    chip: "bg-amber-50 text-amber-700 border-amber-100",
    card: "from-amber-50 to-white border-amber-100",
  },
} satisfies Record<Shift["type"], { label: string; icon: typeof CalendarDays; chip: string; card: string }>;

function formatDay(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(new Date(value));
}

function formatHour(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getDuration(startsAt: string, endsAt: string) {
  const hours = Math.max(0, (new Date(endsAt).getTime() - new Date(startsAt).getTime()) / 36e5);
  return `${hours.toFixed(hours % 1 ? 1 : 0)}h`;
}

const staffInfo = {
  name: "Membre médical",
  role: "Staff",
  avatar: "MM",
  status: "Actif",
  todayHours: "—",
  shift: "Planning",
};

const shiftSchedule = {
  date: new Date().toLocaleDateString("fr-FR"),
  startTime: "—",
  endTime: "—",
  breakTime: "—",
};

export default function SchedulePage() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [error, setError] = useState("");
  const sortedShifts = [...shifts].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
  );
  const nextShift = sortedShifts.find((shift) => new Date(shift.endsAt).getTime() >= Date.now());
  const totalHours = sortedShifts.reduce(
    (sum, shift) => sum + Math.max(0, (new Date(shift.endsAt).getTime() - new Date(shift.startsAt).getTime()) / 36e5),
    0,
  );

  useEffect(() => {
    apiFetch<Shift[]>("/member/shifts")
      .then(setShifts)
      .catch((requestError: unknown) =>
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Planning indisponible",
        ),
      );
  }, []);

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 text-slate-950">
      <SidebarUser
        staffInfo={staffInfo}
        shiftSchedule={shiftSchedule}
        checkInTime={null}
        checkOutTime={null}
        showCheckIn={false}
        onCheckIn={() => undefined}
        onCheckOut={() => undefined}
      />
      <main className="h-screen overflow-y-auto px-4 py-6 lg:pl-80 lg:pr-8">
        <div className="mx-auto max-w-7xl">
          <header className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm shadow-indigo-50">
            <div className="inline-flex rounded-full bg-indigo-100 px-4 py-2 text-xs font-extrabold text-indigo-600">
              Planning personnel
            </div>
            <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                  Mes <span className="text-indigo-600">shifts</span>
                </h1>
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  Planning en lecture directe depuis l’administration médicale.
                </p>
              </div>
              {nextShift && (
                <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-sm font-extrabold text-indigo-700">
                  Prochain: {formatDay(nextShift.startsAt)} · {formatHour(nextShift.startsAt)}
                </div>
              )}
            </div>
          </header>

          {error && <p className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

          <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <StatCard icon={CalendarDays} label="Shifts planifiés" value={sortedShifts.length.toString()} />
            <StatCard icon={Clock} label="Heures totales" value={`${totalHours.toFixed(totalHours % 1 ? 1 : 0)}h`} />
            <StatCard icon={UserCheck} label="Prochain shift" value={nextShift ? shiftConfig[nextShift.type].label : "—"} />
          </section>

          <section className="mt-6 rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm shadow-indigo-50">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">Planning à venir</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">Vue claire par jour, type et durée.</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {sortedShifts.map((shift) => {
                const config = shiftConfig[shift.type];
                const Icon = config.icon;
                return (
                  <article
                    key={shift.id}
                    className={`rounded-3xl border bg-gradient-to-br p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${config.card}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${config.chip}`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-slate-950">{config.label}</h3>
                          <p className="text-sm font-bold capitalize text-slate-500">{formatDay(shift.startsAt)}</p>
                        </div>
                      </div>
                      <span className={`rounded-full border px-3 py-1 text-xs font-black ${config.chip}`}>
                        {getDuration(shift.startsAt, shift.endsAt)}
                      </span>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white/80 p-4">
                        <p className="text-xs font-black uppercase tracking-wide text-slate-400">Début</p>
                        <p className="mt-1 text-lg font-black text-slate-950">{formatHour(shift.startsAt)}</p>
                      </div>
                      <div className="rounded-2xl bg-white/80 p-4">
                        <p className="text-xs font-black uppercase tracking-wide text-slate-400">Fin</p>
                        <p className="mt-1 text-lg font-black text-slate-950">{formatHour(shift.endsAt)}</p>
                      </div>
                    </div>
                    {shift.note && (
                      <p className="mt-4 rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">
                        {shift.note}
                      </p>
                    )}
                  </article>
                );
              })}
              {!error && sortedShifts.length === 0 && (
                <p className="rounded-2xl bg-slate-50 p-5 text-sm font-semibold text-slate-500">
                  Aucun shift planifié.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm shadow-indigo-50">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-4 text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-black text-indigo-600">{value}</p>
    </div>
  );
}
