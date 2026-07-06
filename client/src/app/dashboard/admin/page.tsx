"use client";

import Sidebar from "@/compenents/Sidebar/page";
import { ApiError, apiFetch } from "@/lib/api";
import { CalendarDays, ClipboardList, Package, RefreshCw, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

type StockDashboard = { summary: { total: number; lowStock: number; expiringSoon: number; ok: number } };
type EmployeesDashboard = { summary: { total: number; active: number; inactive: number; departments: number } };
type ShiftsDashboard = { summary: { total: number; morning: number; evening: number; night: number; onCall: number } };
type Task = { id: string; title: string; status: string; dueDate: string | null };
type ChatMessage = { id: string; body: string; createdAt: string; sender: { firstName: string; lastName: string } };
type EventResponse = { summary: { total: number; highPriority: number; categories: number }; events: Array<{ id: string; title: string; date: string; location: string | null }> };

export default function AdminDashboardPage() {
  const [stock, setStock] = useState<StockDashboard | null>(null);
  const [employees, setEmployees] = useState<EmployeesDashboard | null>(null);
  const [shifts, setShifts] = useState<ShiftsDashboard | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [events, setEvents] = useState<EventResponse | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    setError("");
    try {
      const [stockData, employeesData, shiftsData, tasksData, messagesData, eventsData] = await Promise.all([
        apiFetch<StockDashboard>("/admin/stock"),
        apiFetch<EmployeesDashboard>("/admin/employees"),
        apiFetch<ShiftsDashboard>("/admin/shifts"),
        apiFetch<Task[]>("/tasks"),
        apiFetch<ChatMessage[]>("/chat/messages?limit=5"),
        apiFetch<EventResponse>("/admin/calendar/events"),
      ]);
      setStock(stockData);
      setEmployees(employeesData);
      setShifts(shiftsData);
      setTasks(tasksData);
      setMessages(messagesData);
      setEvents(eventsData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger le tableau de bord");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="h-screen overflow-hidden bg-white text-slate-950">
      <div className="flex h-screen overflow-hidden">
        <Sidebar activePage="Dashboard" />

        <main className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-pink-100 px-4 py-2 text-xs font-extrabold text-[#ec008c]">
                Tableau connecté
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
                Dashboard <span className="text-[#ec008c]">médical</span>
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Résumé généré depuis PostgreSQL: stock, équipe, shifts, tâches et messages.
              </p>
            </div>
            <button onClick={() => void load()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]">
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
          </header>

          {error && <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Articles stock" value={stock?.summary.total ?? 0} detail={`${stock?.summary.lowStock ?? 0} stock bas`} icon={Package} />
            <StatCard label="Employés actifs" value={employees?.summary.active ?? 0} detail={`${employees?.summary.total ?? 0} au total`} icon={Users} tone="emerald" />
            <StatCard label="Shifts planifiés" value={shifts?.summary.total ?? 0} detail={`${shifts?.summary.night ?? 0} nuits`} icon={CalendarDays} tone="fuchsia" />
            <StatCard label="Tâches ouvertes" value={tasks.filter((task) => task.status !== "DONE" && task.status !== "CANCELLED").length} detail={`${tasks.length} tâches`} icon={ClipboardList} tone="amber" />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            <Panel title="Alertes stock" className="xl:col-span-4">
              <Row label="Stock bas" value={stock?.summary.lowStock ?? 0} />
              <Row label="Expire bientôt" value={stock?.summary.expiringSoon ?? 0} />
              <Row label="Articles OK" value={stock?.summary.ok ?? 0} />
            </Panel>

            <Panel title="Activité équipe" className="xl:col-span-4">
              <Row label="Employés actifs" value={employees?.summary.active ?? 0} />
              <Row label="Départements" value={employees?.summary.departments ?? 0} />
              <Row label="Shifts semaine" value={shifts?.summary.total ?? 0} />
            </Panel>

            <Panel title="Événements" className="xl:col-span-4">
              <Row label="À venir" value={events?.summary.total ?? 0} />
              <Row label="Priorité haute" value={events?.summary.highPriority ?? 0} />
              <Row label="Catégories" value={events?.summary.categories ?? 0} />
            </Panel>
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="Messages récents">
              {isLoading ? <Empty text="Chargement..." /> : messages.length === 0 ? <Empty text="Aucun message." /> : messages.map((message) => (
                <div key={message.id} className="rounded-2xl bg-pink-50/50 p-4">
                  <p className="text-sm font-extrabold text-slate-950">{message.sender.firstName} {message.sender.lastName}</p>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-500">{message.body}</p>
                </div>
              ))}
            </Panel>
            <Panel title="Tâches récentes">
              {isLoading ? <Empty text="Chargement..." /> : tasks.length === 0 ? <Empty text="Aucune tâche." /> : tasks.slice(0, 5).map((task) => (
                <div key={task.id} className="flex items-center justify-between gap-3 rounded-2xl bg-pink-50/50 p-4">
                  <p className="text-sm font-extrabold text-slate-950">{task.title}</p>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#ec008c]">{task.status}</span>
                </div>
              ))}
            </Panel>
          </section>
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, detail, icon: Icon, tone = "pink" }: { label: string; value: number; detail: string; icon: LucideIcon; tone?: "pink" | "emerald" | "fuchsia" | "amber" }) {
  const colors = {
    pink: "bg-pink-50 text-[#ec008c]",
    emerald: "bg-emerald-50 text-emerald-600",
    fuchsia: "bg-fuchsia-50 text-fuchsia-600",
    amber: "bg-amber-50 text-amber-600",
  }[tone];
  return (
    <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colors}`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${colors.split(" ")[1]}`}>{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-400">{detail}</p>
    </div>
  );
}

function Panel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 ${className}`}>
      <h2 className="mb-4 text-lg font-extrabold text-slate-950">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-pink-50/50 p-4">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <span className="text-lg font-extrabold text-[#ec008c]">{value}</span>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm font-semibold text-slate-500">{text}</p>;
}
