"use client";

import Sidebar from "@/compenents/Sidebar/page";
import { ApiError, apiFetch } from "@/lib/api";
import { CalendarDays, Plus, RefreshCw, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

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

type EventsResponse = {
  summary: { total: number; highPriority: number; categories: number };
  events: MedicalEvent[];
};

function toDateTimeInput(value = new Date()) {
  const copy = new Date(value);
  copy.setMinutes(copy.getMinutes() - copy.getTimezoneOffset());
  return copy.toISOString().slice(0, 16);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function AdminCalendarPage() {
  const [data, setData] = useState<EventsResponse | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    type: "Journée Santé",
    category: "Formation",
    date: toDateTimeInput(),
    location: "",
    description: "",
    priority: "Normale",
  });

  const load = async () => {
    setError("");
    setIsLoading(true);
    try {
      setData(await apiFetch<EventsResponse>("/admin/calendar/events"));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger le calendrier");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const createEvent = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      await apiFetch<MedicalEvent>("/admin/calendar/events", {
        method: "POST",
        body: JSON.stringify({
          title: form.title,
          type: form.type,
          category: form.category,
          date: new Date(form.date).toISOString(),
          location: form.location || undefined,
          description: form.description || undefined,
          priority: form.priority,
          status: "A venir",
        }),
      });
      setForm({ title: "", type: "Journée Santé", category: "Formation", date: toDateTimeInput(), location: "", description: "", priority: "Normale" });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de créer l'événement");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteEvent = async (event: MedicalEvent) => {
    if (!window.confirm(`Supprimer "${event.title}" ?`)) return;
    setError("");
    try {
      await apiFetch(`/admin/calendar/events/${event.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de supprimer l'événement");
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-white text-slate-950">
      <div className="flex h-screen overflow-hidden">
        <Sidebar activePage="Calendrier" />

        <main className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-pink-100 px-4 py-2 text-xs font-extrabold text-[#ec008c]">Calendrier connecté</div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">Événements <span className="text-[#ec008c]">médicaux</span></h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">Création et publication d&apos;événements depuis PostgreSQL.</p>
            </div>
            <button onClick={() => void load()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]">
              <RefreshCw className="h-4 w-4" /> Actualiser
            </button>
          </header>

          {error && <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Summary label="Total" value={data?.summary.total ?? 0} />
            <Summary label="Priorité haute" value={data?.summary.highPriority ?? 0} />
            <Summary label="Catégories" value={data?.summary.categories ?? 0} />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            <form onSubmit={createEvent} className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 xl:col-span-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pink-50 text-[#ec008c]"><Plus className="h-5 w-5" /></div>
                <h2 className="text-lg font-extrabold text-slate-950">Nouvel événement</h2>
              </div>
              <div className="mt-5 space-y-3">
                <Input value={form.title} onChange={(value) => setForm({ ...form, title: value })} placeholder="Titre" required />
                <div className="grid grid-cols-2 gap-3">
                  <Input value={form.type} onChange={(value) => setForm({ ...form, type: value })} placeholder="Type" />
                  <Input value={form.category} onChange={(value) => setForm({ ...form, category: value })} placeholder="Catégorie" />
                </div>
                <Input type="datetime-local" value={form.date} onChange={(value) => setForm({ ...form, date: value })} placeholder="Date" required />
                <Input value={form.location} onChange={(value) => setForm({ ...form, location: value })} placeholder="Lieu" />
                <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" className="min-h-24 w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]" />
                <button disabled={isSaving} className="w-full rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 disabled:opacity-60">{isSaving ? "Création..." : "Publier"}</button>
              </div>
            </form>

            <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 xl:col-span-8">
              <h2 className="mb-4 text-lg font-extrabold text-slate-950">Événements publiés</h2>
              <div className="space-y-3">
                {isLoading ? <Empty text="Chargement..." /> : (data?.events.length ?? 0) === 0 ? <Empty text="Aucun événement." /> : data?.events.map((event) => (
                  <article key={event.id} className="flex gap-4 rounded-3xl bg-pink-50/40 p-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#ec008c]"><CalendarDays className="h-6 w-6" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                        <div>
                          <h3 className="font-extrabold text-slate-950">{event.title}</h3>
                          <p className="mt-1 text-sm font-semibold text-slate-500">{formatDate(event.date)} • {event.location ?? "Lieu non défini"}</p>
                        </div>
                        <button onClick={() => void deleteEvent(event)} className="inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-extrabold text-slate-500 hover:bg-white hover:text-[#ec008c]"><Trash2 className="h-4 w-4" /> Supprimer</button>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-500">{event.description ?? "Aucune description."}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-1 text-3xl font-extrabold text-[#ec008c]">{value}</p></div>;
}

function Input({ value, onChange, placeholder, type = "text", required = false }: { value: string; onChange: (value: string) => void; placeholder: string; type?: string; required?: boolean }) {
  return <input type={type} value={value} required={required} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]" />;
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-2xl bg-slate-50 p-5 text-center text-sm font-semibold text-slate-500">{text}</p>;
}
