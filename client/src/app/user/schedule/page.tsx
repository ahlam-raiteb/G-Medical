"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock } from "lucide-react";
import { SidebarUser } from "@/compenents/sidebarUser/page";
import { apiFetch } from "@/lib/api";

type Shift = {
  id: string;
  type: "MORNING" | "EVENING" | "NIGHT" | "ON_CALL";
  startsAt: string;
  endsAt: string;
  note: string | null;
};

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 text-slate-950">
      <SidebarUser
        staffInfo={staffInfo}
        shiftSchedule={shiftSchedule}
        checkInTime={null}
        checkOutTime={null}
        showCheckIn={false}
        onCheckIn={() => undefined}
        onCheckOut={() => undefined}
      />
      <main className="min-h-screen px-4 py-6 lg:pl-80 lg:pr-8">
        <div className="mb-8 inline-flex rounded-full bg-indigo-100 px-4 py-2 text-xs font-extrabold text-indigo-600">
          Planning personnel
        </div>
        <h1 className="text-3xl font-extrabold">
          Mes <span className="text-indigo-600">shifts</span>
        </h1>
        {error && <p className="mt-6 text-sm font-semibold text-red-600">{error}</p>}
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shifts.map((shift) => (
            <article key={shift.id} className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm">
              <CalendarDays className="h-6 w-6 text-indigo-600" />
              <h2 className="mt-4 font-extrabold">{shift.type}</h2>
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <Clock className="h-4 w-4" />
                {new Date(shift.startsAt).toLocaleString("fr-FR")} –{" "}
                {new Date(shift.endsAt).toLocaleString("fr-FR")}
              </p>
              {shift.note && <p className="mt-3 text-sm text-slate-500">{shift.note}</p>}
            </article>
          ))}
          {!error && shifts.length === 0 && (
            <p className="text-sm font-semibold text-slate-500">Aucun shift planifié.</p>
          )}
        </div>
      </main>
    </div>
  );
}
