"use client";

import SidebarUser from "@/compenents/sidebarUser/page";
import { ApiError, apiFetch } from "@/lib/api";
import { CalendarDays, ClipboardList, MessageCircle, Package, RefreshCw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

type Medication = { id: string; name: string; quantity: number; reste: number; minQuantity: number; unit: string };
type Shift = { id: string; type: string; startsAt: string; endsAt: string };
type Task = { id: string; title: string; status: string; dueDate: string | null };
type ChatMessage = { id: string; body: string; createdAt: string; sender: { firstName: string; lastName: string } };

function formatDate(value: string | null) {
  if (!value) return "Sans date";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function UserDashboardPage() {
  const [stock, setStock] = useState<Medication[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    setError("");
    try {
      const [stockData, shiftData, taskData, messageData] = await Promise.all([
        apiFetch<Medication[]>("/member/stock"),
        apiFetch<Shift[]>("/member/shifts"),
        apiFetch<Task[]>("/tasks"),
        apiFetch<ChatMessage[]>("/chat/messages?limit=5"),
      ]);
      setStock(stockData);
      setShifts(shiftData);
      setTasks(taskData);
      setMessages(messageData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger le tableau de bord");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const lowStock = stock.filter((item) => item.reste <= item.minQuantity);
  const upcomingShifts = shifts.filter((shift) => new Date(shift.startsAt).getTime() >= Date.now()).slice(0, 5);
  const activeTasks = tasks.filter((task) => task.status !== "DONE" && task.status !== "CANCELLED");

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 text-slate-950">
      <SidebarUser activeTab="dashboard" stats={{ lowStock: lowStock.length, totalThisWeek: shifts.length }} />

      <main className="h-screen overflow-y-auto px-4 py-6 lg:pl-80 lg:pr-8">
        <div className="mx-auto max-w-7xl">
          <header className="mb-6 flex flex-col gap-4 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm shadow-indigo-50 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-indigo-100 px-4 py-2 text-xs font-extrabold text-indigo-700">
                Espace connecté
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                Tableau de bord <span className="text-indigo-600">membre</span>
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Vos tâches, shifts, messages et alertes de stock en direct.
              </p>
            </div>
            <button onClick={() => void load()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-indigo-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-indigo-50 hover:text-indigo-700">
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
          </header>

          {error && <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

          <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <StatCard label="Tâches actives" value={activeTasks.length} icon={ClipboardList} />
            <StatCard label="Shifts à venir" value={upcomingShifts.length} icon={CalendarDays} tone="emerald" />
            <StatCard label="Stock bas" value={lowStock.length} icon={Package} tone="pink" />
            <StatCard label="Messages" value={messages.length} icon={MessageCircle} tone="purple" />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Panel title="Mes tâches">
              {isLoading ? <Empty text="Chargement..." /> : activeTasks.length === 0 ? <Empty text="Aucune tâche active." /> : activeTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="rounded-2xl bg-indigo-50/60 p-4">
                  <p className="font-extrabold text-slate-950">{task.title}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">{task.status} • {formatDate(task.dueDate)}</p>
                </div>
              ))}
            </Panel>

            <Panel title="Mes prochains shifts">
              {isLoading ? <Empty text="Chargement..." /> : upcomingShifts.length === 0 ? <Empty text="Aucun shift à venir." /> : upcomingShifts.map((shift) => (
                <div key={shift.id} className="rounded-2xl bg-indigo-50/60 p-4">
                  <p className="font-extrabold text-slate-950">{shift.type}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">{formatDate(shift.startsAt)} → {formatDate(shift.endsAt)}</p>
                </div>
              ))}
            </Panel>

            <Panel title="Messages récents">
              {isLoading ? <Empty text="Chargement..." /> : messages.length === 0 ? <Empty text="Aucun message." /> : messages.map((message) => (
                <div key={message.id} className="rounded-2xl bg-indigo-50/60 p-4">
                  <p className="text-sm font-extrabold text-slate-950">{message.sender.firstName} {message.sender.lastName}</p>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-500">{message.body}</p>
                </div>
              ))}
            </Panel>
          </section>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone = "indigo" }: { label: string; value: number; icon: LucideIcon; tone?: "indigo" | "emerald" | "pink" | "purple" }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    pink: "bg-pink-50 text-pink-600",
    purple: "bg-purple-50 text-purple-600",
  }[tone];
  return (
    <div className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm shadow-indigo-50">
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colors}`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${colors.split(" ")[1]}`}>{value}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm shadow-indigo-50">
      <h2 className="mb-4 text-lg font-extrabold text-slate-950">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm font-semibold text-slate-500">{text}</p>;
}
