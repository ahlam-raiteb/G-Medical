"use client";

import SidebarUser from "@/compenents/sidebarUser/page";
import { ApiError, apiFetch } from "@/lib/api";
import { CalendarDays, MapPin, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

type MedicalEvent = {
  id: string;
  title: string;
  type: string;
  category: string;
  description: string | null;
  date: string;
  location: string | null;
  organizer: string | null;
  targetAudience: string | null;
  status: string;
  priority: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function UserEventsPage() {
  const [events, setEvents] = useState<MedicalEvent[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    setError("");
    try {
      setEvents(await apiFetch<MedicalEvent[]>("/member/events"));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger les événements");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 text-slate-950">
      <SidebarUser activeTab="events" />

      <main className="h-screen overflow-y-auto px-4 py-6 lg:pl-80 lg:pr-8">
        <div className="mx-auto max-w-6xl">
          <header className="mb-6 flex flex-col gap-4 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm shadow-indigo-50 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-indigo-100 px-4 py-2 text-xs font-extrabold text-indigo-700">
                Calendrier connecté
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                Événements <span className="text-indigo-600">médicaux</span>
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Événements publiés par l&apos;administration.
              </p>
            </div>
            <button onClick={() => void load()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-indigo-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-indigo-50 hover:text-indigo-700">
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
          </header>

          {error && <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

          <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {isLoading ? (
              <p className="rounded-3xl border border-indigo-100 bg-white p-8 text-center font-semibold text-slate-500 md:col-span-2">Chargement...</p>
            ) : events.length === 0 ? (
              <p className="rounded-3xl border border-indigo-100 bg-white p-8 text-center font-semibold text-slate-500 md:col-span-2">Aucun événement à venir.</p>
            ) : events.map((event) => (
              <article key={event.id} className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm shadow-indigo-50">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <CalendarDays className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">{event.category}</span>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">{event.status}</span>
                    </div>
                    <h2 className="mt-3 text-xl font-extrabold text-slate-950">{event.title}</h2>
                    <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">{event.description ?? "Aucune description."}</p>
                    <p className="mt-4 text-sm font-extrabold text-indigo-700">{formatDate(event.date)}</p>
                    {event.location && (
                      <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
                        <MapPin className="h-4 w-4" />
                        {event.location}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}
