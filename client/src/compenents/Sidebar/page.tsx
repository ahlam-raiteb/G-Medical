"use client";

import {
  Home,
  Package,
  Users,
  Clock,
  CalendarDays,
  MessageCircle,
  Bell,
  ShieldCheck,
  Activity,
  LogOut,
  UserRound,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthSession } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { getRealtimeSocket } from "@/lib/realtime";

type LiveNotification = {
  id: string;
  title: string;
  body: string;
  severity: string;
  readAt: string | null;
};

type LiveChatMessage = {
  id: string;
  room: string;
  sender: { id: string };
};

const sidebarItems = [
  { label: "Dashboard", icon: Home, path: "/dashboard/admin" },
  { label: "Stock", icon: Package, path: "/admin/stock" },
  { label: "Employés", icon: Users, path: "/admin/employees" },
  { label: "Shifts", icon: Clock, path: "/admin/shifts" },
  { label: "Calendrier", icon: CalendarDays, path: "/admin/calendar" },
  { label: "Chat", icon: MessageCircle, path: "/admin/chat" },
  { label: "Notifications", icon: Bell, path: "/admin/notifications" },
];

type SidebarProps = {
  activePage?: string;
};

export default function Sidebar({ activePage }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthSession();
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const [latestNotification, setLatestNotification] =
    useState<LiveNotification | null>(null);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const unreadCount = notifications.filter((item) => !item.readAt).length;

  useEffect(() => {
    if (pathname.startsWith("/admin/chat")) setUnreadMessages(0);
  }, [pathname]);

  useEffect(() => {
    if (!user) return;

    let mounted = true;
    void apiFetch<LiveNotification[]>("/notifications")
      .then((items) => {
        if (mounted) setNotifications(items);
      })
      .catch(() => undefined);

    const socket = getRealtimeSocket();
    if (!socket) return () => {
      mounted = false;
    };

    setIsRealtimeConnected(socket.connected);
    const onConnect = () => setIsRealtimeConnected(true);
    const onDisconnect = () => setIsRealtimeConnected(false);
    socket.emit("notification:join");
    const onNotification = (notification: LiveNotification) => {
      setNotifications((current) => [
        notification,
        ...current.filter((item) => item.id !== notification.id),
      ]);
      setLatestNotification(notification);
      window.setTimeout(() => {
        setLatestNotification((current) =>
          current?.id === notification.id ? null : current,
        );
      }, 5500);
    };
    const onChatMessage = (message: LiveChatMessage) => {
      if (message.sender.id === user.id) return;
      if (pathname.startsWith("/admin/chat")) return;
      setUnreadMessages((count) => count + 1);
    };

    socket.emit("chat:join", "general");
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("notification:new", onNotification);
    socket.on("chat:message", onChatMessage);
    return () => {
      mounted = false;
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("notification:new", onNotification);
      socket.off("chat:message", onChatMessage);
    };
  }, [pathname, user]);

  const isActive = (path: string, label: string) => {
    return pathname === path || activePage === label;
  };

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <aside className="hidden w-72 shrink-0 border-r border-pink-100 bg-white p-5 lg:block">
      <div className="flex items-center gap-3">
        <div 
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-[#ec008c] text-white shadow-lg shadow-pink-200 transition hover:scale-105"
          onClick={() => handleNavigation("/dashboard/admin")}
        >
          <Activity className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-950">
            MedCare<span className="text-[#ec008c]">Admin</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400">Solution Médicale</p>
        </div>
      </div>

      <nav className="mt-10 space-y-2">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path, item.label);
          
          return (
            <button
              key={item.label}
              onClick={() => handleNavigation(item.path)}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${
                active
                  ? "bg-[#ec008c] text-white shadow-lg shadow-pink-200"
                  : "text-slate-600 hover:bg-pink-50 hover:text-[#ec008c]"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="min-w-0 flex-1">{item.label}</span>
              {item.label === "Chat" && unreadMessages > 0 && (
                <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold ${
                  active ? "bg-white text-[#ec008c]" : "bg-[#ec008c] text-white"
                }`}>
                  {unreadMessages}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <button
        onClick={() => handleNavigation("/admin/notifications")}
        className="mt-6 w-full rounded-3xl border border-pink-100 bg-white p-4 text-left shadow-sm transition hover:bg-pink-50"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-slate-950">Notifications</p>
            <p className="text-xs font-semibold text-slate-400">Alertes stock en direct</p>
          </div>
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#ec008c] px-2 text-xs font-extrabold text-white">
            {unreadCount}
          </span>
        </div>
      </button>

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-pink-100 bg-white px-4 py-3 text-xs font-extrabold">
        <span className="text-slate-500">Temps réel</span>
        <span className={isRealtimeConnected ? "text-emerald-600" : "text-amber-600"}>
          {isRealtimeConnected ? "Connecté" : "Connexion..."}
        </span>
      </div>

      {user && (
        <div className="mt-8 rounded-3xl border border-pink-100 bg-pink-50/60 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#ec008c] shadow-sm">
              <UserRound className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-950">
                {user.firstName} {user.lastName}
              </p>
              <p className="truncate text-xs font-semibold text-slate-500">{user.email}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#ec008c]">
              Admin
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold text-slate-500 transition hover:bg-white hover:text-[#ec008c]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Déconnexion
            </button>
          </div>
        </div>
      )}

      <div className="mt-12 rounded-3xl border border-pink-100 bg-gradient-to-br from-pink-50 to-white p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#ec008c] shadow-sm">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h3 className="mt-5 text-lg font-extrabold text-slate-950">Sécurité patient</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Suivez le stock, les shifts et les tâches avec une interface simple et centralisée.
        </p>
      </div>

      {latestNotification && (
        <div className="fixed bottom-5 left-5 z-50 max-w-sm rounded-3xl border border-pink-100 bg-white p-4 shadow-2xl shadow-pink-100">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#ec008c]">
            Nouvelle alerte
          </p>
          <p className="mt-1 text-sm font-extrabold text-slate-950">
            {latestNotification.title}
          </p>
          <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">
            {latestNotification.body}
          </p>
        </div>
      )}
    </aside>
  );
}
