"use client";

import Sidebar from "@/compenents/Sidebar/page";
import { ApiError, apiFetch } from "@/lib/api";
import { getRealtimeSocket } from "@/lib/realtime";
import { AlertTriangle, Bell, CheckCircle2, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

type Notification = {
  id: string;
  title: string;
  body: string;
  type: string;
  severity: string;
  readAt: string | null;
  createdAt: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);

  const load = async () => {
    setIsLoading(true);
    setError("");
    try {
      setNotifications(await apiFetch<Notification[]>("/notifications"));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger les notifications");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
    const socket = getRealtimeSocket();
    if (!socket) return;

    setIsRealtimeConnected(socket.connected);
    const onConnect = () => setIsRealtimeConnected(true);
    const onDisconnect = () => setIsRealtimeConnected(false);
    const onNotification = (notification: Notification) => {
      setNotifications((current) => [notification, ...current.filter((item) => item.id !== notification.id)]);
    };

    socket.emit("notification:join");
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("notification:new", onNotification);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("notification:new", onNotification);
    };
  }, []);

  const markRead = async (notification: Notification) => {
    await apiFetch(`/notifications/${notification.id}/read`, { method: "PATCH" });
    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id ? { ...item, readAt: new Date().toISOString() } : item,
      ),
    );
  };

  const unread = notifications.filter((item) => !item.readAt).length;

  return (
    <div className="h-screen overflow-hidden bg-white text-slate-950">
      <div className="flex h-screen overflow-hidden">
        <Sidebar activePage="Notifications" />

        <main className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <header className="mb-6 flex flex-col gap-4 rounded-3xl border border-pink-100 bg-white p-6 shadow-sm shadow-pink-50 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-pink-100 px-4 py-2 text-xs font-extrabold text-[#ec008c]">
                Centre d&apos;alertes
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                Notifications <span className="text-[#ec008c]">admin</span>
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Alertes stock/expiration envoyées par le checker et WebSocket.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-4 py-2 text-xs font-extrabold ${isRealtimeConnected ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                {isRealtimeConnected ? "Temps réel connecté" : "Connexion temps réel..."}
              </span>
              <button onClick={() => void load()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]">
                <RefreshCw className="h-4 w-4" />
                Actualiser
              </button>
            </div>
          </header>

          {error && <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

          <section className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Summary label="Total" value={notifications.length} icon={Bell} />
            <Summary label="Non lues" value={unread} icon={AlertTriangle} />
            <Summary label="Lues" value={notifications.length - unread} icon={CheckCircle2} />
          </section>

          <section className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50">
            {isLoading ? (
              <p className="m-4 rounded-2xl bg-slate-50 p-5 text-center text-sm font-semibold text-slate-500">Chargement...</p>
            ) : notifications.length === 0 ? (
              <p className="m-4 rounded-2xl bg-slate-50 p-5 text-center text-sm font-semibold text-slate-500">Aucune notification.</p>
            ) : (
              <div className="divide-y divide-pink-50">
                {notifications.map((notification) => (
                  <article
                    key={notification.id}
                    className={`flex items-center gap-3 px-4 py-3 transition hover:bg-pink-50/40 ${
                      notification.readAt ? "bg-white" : "bg-pink-50/40"
                    }`}
                  >
                    <div className={`h-2.5 w-2.5 shrink-0 rounded-full ${notification.readAt ? "bg-slate-200" : "bg-[#ec008c]"}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-pink-50 px-2.5 py-1 text-[10px] font-extrabold text-[#ec008c]">{notification.type}</span>
                        <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-extrabold text-slate-500">{notification.severity}</span>
                        <span className="text-xs font-bold text-slate-400">{formatDate(notification.createdAt)}</span>
                      </div>
                      <div className="mt-1 flex min-w-0 flex-col gap-1 lg:flex-row lg:items-center">
                        <h2 className="shrink-0 font-extrabold text-slate-950">{notification.title}</h2>
                        <p className="min-w-0 truncate text-sm font-semibold text-slate-500 lg:pl-2">{notification.body}</p>
                      </div>
                    </div>
                    {!notification.readAt && (
                      <button
                        onClick={() => void markRead(notification)}
                        className="shrink-0 rounded-xl bg-[#ec008c] px-3 py-2 text-xs font-extrabold text-white shadow-sm shadow-pink-200"
                      >
                        Lu
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

function Summary({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Bell }) {
  return (
    <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-[#ec008c]">
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-[#ec008c]">{value}</p>
    </div>
  );
}
