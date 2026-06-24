"use client";

import SidebarUser from "@/compenents/sidebarUser/page";
import { ApiError, apiFetch } from "@/lib/api";
import { getRealtimeSocket } from "@/lib/realtime";
import { AlertTriangle, Bell, CalendarDays, CheckCircle2, ClipboardList, Pill, RefreshCw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  dueDate: string | null;
};

type Medication = {
  id: string;
  name: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  location: string | null;
  expiresAt: string | null;
};

type Shift = {
  id: string;
  type: string;
  startsAt: string;
  endsAt: string;
};

type MedicalEvent = {
  id: string;
  title: string;
  date: string;
  location: string | null;
};

type SystemNotification = {
  id: string;
  title: string;
  body: string;
  type: string;
  severity: string;
  readAt: string | null;
  createdAt: string;
};

function formatDate(value: string | null) {
  if (!value) return "Sans date";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function NotificationsPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stock, setStock] = useState<Medication[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [events, setEvents] = useState<MedicalEvent[]>([]);
  const [systemNotifications, setSystemNotifications] = useState<SystemNotification[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    setError("");

    try {
      const [taskData, stockData, shiftData, eventData] = await Promise.all([
        apiFetch<Task[]>("/tasks"),
        apiFetch<Medication[]>("/member/stock"),
        apiFetch<Shift[]>("/member/shifts"),
        apiFetch<MedicalEvent[]>("/member/events"),
        apiFetch<SystemNotification[]>("/notifications").then((items) => {
          setSystemNotifications(items);
          return items;
        }),
      ]);
      setTasks(taskData);
      setStock(stockData);
      setShifts(shiftData);
      setEvents(eventData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger les notifications");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    const socket = getRealtimeSocket();
    if (!socket) return;

    socket.emit("notification:join");
    const onNotification = (notification: SystemNotification) => {
      setSystemNotifications((current) => [
        notification,
        ...current.filter((item) => item.id !== notification.id),
      ]);
    };
    socket.on("notification:new", onNotification);
    return () => {
      socket.off("notification:new", onNotification);
    };
  }, []);

  const notifications = useMemo(() => {
    const lowStock = stock
      .filter((item) => item.quantity <= item.minQuantity)
      .map((item) => ({
        id: `stock-${item.id}`,
        title: `Stock bas: ${item.name}`,
        description: `${item.quantity} ${item.unit} restant(s), minimum ${item.minQuantity}. ${item.location ?? ""}`,
        date: null,
        icon: Pill,
        tone: "pink",
      }));

    const activeTasks = tasks
      .filter((task) => task.status !== "DONE" && task.status !== "CANCELLED")
      .map((task) => ({
        id: `task-${task.id}`,
        title: task.title,
        description: task.description ?? "Tâche assignée par l'administration.",
        date: task.dueDate,
        icon: ClipboardList,
        tone: task.status === "IN_PROGRESS" ? "indigo" : "amber",
      }));

    const upcomingShifts = shifts
      .filter((shift) => new Date(shift.startsAt).getTime() >= Date.now())
      .slice(0, 5)
      .map((shift) => ({
        id: `shift-${shift.id}`,
        title: "Shift à venir",
        description: `${formatDate(shift.startsAt)} → ${formatDate(shift.endsAt)}`,
        date: shift.startsAt,
        icon: CalendarDays,
        tone: "indigo",
      }));

    const upcomingEvents = events.slice(0, 5).map((event) => ({
      id: `event-${event.id}`,
      title: event.title,
      description: event.location ? `Lieu: ${event.location}` : "Événement médical à venir.",
      date: event.date,
      icon: Bell,
      tone: "emerald",
    }));

    const persisted = systemNotifications.map((notification) => ({
      id: `system-${notification.id}`,
      title: notification.title,
      description: notification.body,
      date: notification.createdAt,
      icon: Bell,
      tone:
        notification.severity === "CRITICAL"
          ? "pink"
          : notification.severity === "WARNING"
            ? "amber"
            : "indigo",
    }));

    return [...persisted, ...lowStock, ...activeTasks, ...upcomingShifts, ...upcomingEvents].sort((a, b) => {
      if (!a.date) return -1;
      if (!b.date) return 1;
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
  }, [events, shifts, stock, systemNotifications, tasks]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 text-slate-950">
      <SidebarUser activeTab="notifications" stats={{ lowStock: stock.filter((item) => item.quantity <= item.minQuantity).length, totalThisWeek: shifts.length }} />

      <main className="min-h-screen px-4 py-6 lg:pl-80 lg:pr-8">
        <div className="mx-auto max-w-6xl">
          <header className="mb-6 flex flex-col gap-4 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm shadow-indigo-50 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-indigo-100 px-4 py-2 text-xs font-extrabold text-indigo-700">
                Centre connecté
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                Notifications <span className="text-indigo-600">équipe</span>
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Alertes construites depuis les tâches, le stock, les shifts et les événements réels.
              </p>
            </div>

            <button onClick={() => void load()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-indigo-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-indigo-50 hover:text-indigo-700">
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
          </header>

          {error && (
            <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <SummaryCard label="Notifications" value={notifications.length} icon={Bell} />
            <SummaryCard label="Tâches actives" value={tasks.filter((task) => task.status !== "DONE" && task.status !== "CANCELLED").length} icon={ClipboardList} tone="indigo" />
            <SummaryCard label="Alertes envoyées" value={systemNotifications.filter((item) => !item.readAt).length} icon={AlertTriangle} tone="pink" />
            <SummaryCard label="À venir" value={shifts.filter((shift) => new Date(shift.startsAt).getTime() >= Date.now()).length} icon={CalendarDays} tone="emerald" />
          </section>

          <section className="mt-6 rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm shadow-indigo-50">
            {isLoading ? (
              <p className="rounded-2xl bg-slate-50 p-5 text-center text-sm font-semibold text-slate-500">
                Chargement des notifications...
              </p>
            ) : notifications.length === 0 ? (
              <div className="rounded-2xl bg-emerald-50 p-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h2 className="mt-3 text-lg font-extrabold text-slate-950">Tout est calme</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">Aucune alerte active pour le moment.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => {
                  const Icon = notification.icon;
                  const colors = getTone(notification.tone);

                  return (
                    <article key={notification.id} className="flex gap-4 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${colors.bg} ${colors.text}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                          <h2 className="font-extrabold text-slate-950">{notification.title}</h2>
                          <span className="text-xs font-bold text-slate-400">{formatDate(notification.date)}</span>
                        </div>
                        <p className="mt-1 text-sm font-semibold leading-6 text-slate-500">{notification.description}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon, tone = "indigo" }: { label: string; value: number; icon: LucideIcon; tone?: string }) {
  const colors = getTone(tone);
  return (
    <div className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm shadow-indigo-50">
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colors.bg} ${colors.text}`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${colors.text}`}>{value}</p>
    </div>
  );
}

function getTone(tone: string) {
  if (tone === "pink") return { bg: "bg-pink-50", text: "text-pink-600" };
  if (tone === "emerald") return { bg: "bg-emerald-50", text: "text-emerald-600" };
  if (tone === "amber") return { bg: "bg-amber-50", text: "text-amber-600" };
  return { bg: "bg-indigo-50", text: "text-indigo-600" };
}
