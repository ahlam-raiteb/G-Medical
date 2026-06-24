"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Home,
  MessageCircle,
  CalendarDays,
  Activity,
  Award,
  AlertTriangle,
  UserCheck,
  LogIn,
  LogOut,
  Sun,
  Bell,
  Pill,
} from "lucide-react";
import { useAuthSession } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { getRealtimeSocket } from "@/lib/realtime";

type LiveNotification = {
  id: string;
  title: string;
  body: string;
  severity: string;
  readAt: string | null;
  createdAt: string;
};

type LiveChatMessage = {
  id: string;
  room: string;
  sender: { id: string };
};

interface SidebarUserProps {
  staffInfo?: {
    name: string;
    role: string;
    avatar: string;
    status: string;
    todayHours: string;
    shift: string;
  };
  shiftSchedule?: {
    date: string;
    startTime: string;
    endTime: string;
    breakTime: string;
  };
  checkInTime?: string | null;
  checkOutTime?: string | null;
  showCheckIn?: boolean;
  onCheckIn?: () => void;
  onCheckOut?: () => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  stats?: {
    lowStock?: number;
    totalThisWeek?: number;
  };
}

export function SidebarUser({
  staffInfo,
  shiftSchedule,
  checkInTime,
  checkOutTime,
  showCheckIn,
  onCheckIn,
  onCheckOut,
  onTabChange,
  stats = { lowStock: 3, totalThisWeek: 63 },
}: SidebarUserProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthSession();
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const [latestNotification, setLatestNotification] =
    useState<LiveNotification | null>(null);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const safeStaffInfo = staffInfo ?? {
    name: user ? `${user.firstName} ${user.lastName}` : "Membre médical",
    role: "Équipe médicale",
    avatar: "MM",
    status: "Connecté",
    todayHours: "—",
    shift: "Planning",
  };
  const safeShiftSchedule = shiftSchedule ?? {
    date: new Date().toLocaleDateString("fr-FR"),
    startTime: "—",
    endTime: "—",
    breakTime: "—",
  };
  const safeCheckInTime = checkInTime ?? null;
  const safeCheckOutTime = checkOutTime ?? null;
  const safeShowCheckIn = showCheckIn ?? true;
  const safeOnCheckIn = onCheckIn ?? (() => undefined);
  const safeOnCheckOut = onCheckOut ?? (() => undefined);
  const unreadCount = notifications.filter((item) => !item.readAt).length;

  useEffect(() => {
    if (pathname.startsWith("/user/chat")) setUnreadMessages(0);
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
      if (pathname.startsWith("/user/chat")) return;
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

  // Navigation items with their respective paths
  const navItems = [
    { 
      label: "Tableau de bord", 
      icon: Home, 
      path: "/dashboard/user",
      tab: "dashboard"
    },
    { 
      label: "Messages", 
      icon: MessageCircle, 
      path: "/user/chat",
      tab: "messages"
    },
    { 
      label: "Médicaments", 
      icon: Pill, 
      path: "/user/medicaments",
      tab: "medicaments"
    },
    { 
      label: "Événements", 
      icon: CalendarDays, 
      path: "/user/events",
      tab: "events"
    },
  ];

  // Check if a nav item is active based on current path
  const isActive = (path: string) => {
    if (path === "/dashboard/user") {
      return pathname === path;
    }
    return pathname.startsWith(path);
  };

  const handleNavigation = (path: string, tab: string) => {
    if (onTabChange) {
      onTabChange(tab);
    }
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-indigo-100 bg-white p-5 lg:block overflow-y-auto">
      {/* Logo - Clickable to go to dashboard */}
      <Link href="/dashboard/user" className="flex items-center gap-3 group">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-600 text-white shadow-lg shadow-indigo-200 transition-transform group-hover:scale-105">
          <Activity className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-950">
            MedCare<span className="text-indigo-600">Staff</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400">Espace Personnel</p>
        </div>
      </Link>

      {user && (
        <div className="mt-6 rounded-3xl border border-indigo-100 bg-indigo-50/70 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-sm font-extrabold text-indigo-600 shadow-sm">
              {user.firstName.charAt(0)}
              {user.lastName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-950">
                {user.firstName} {user.lastName}
              </p>
              <p className="truncate text-xs font-semibold text-slate-500">{user.email}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-indigo-600">
              Staff
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold text-slate-500 transition hover:bg-white hover:text-indigo-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Déconnexion
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="mt-6 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          
          return (
            <Link
              key={item.label}
              href={item.path}
              onClick={() => handleNavigation(item.path, item.tab)}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${
                active
                  ? "bg-gradient-to-r from-indigo-600 to-indigo-600 text-white shadow-lg shadow-indigo-200"
                  : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="min-w-0 flex-1">{item.label}</span>
              {item.tab === "messages" && unreadMessages > 0 && (
                <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold ${
                  active ? "bg-white text-indigo-600" : "bg-indigo-600 text-white"
                }`}>
                  {unreadMessages}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-indigo-100 bg-white px-4 py-3 text-xs font-extrabold">
        <span className="text-slate-500">Temps réel</span>
        <span className={isRealtimeConnected ? "text-emerald-600" : "text-amber-600"}>
          {isRealtimeConnected ? "Connecté" : "Connexion..."}
        </span>
      </div>

      {/* Shift Info - Clickable to go to schedule */}
      <Link 
        href="/user/schedule"
        className="mt-8 rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5 block transition hover:shadow-md hover:scale-[1.02]"
      >
        <div className="flex items-center gap-2 mb-3">
          <Award className="h-5 w-5 text-indigo-600" />
          <p className="text-xs font-semibold text-slate-500">Shift aujourd&apos;hui</p>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-extrabold text-indigo-600">{safeStaffInfo.shift}</p>
            <p className="text-xs text-slate-500 mt-1">{safeStaffInfo.todayHours}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-700">Présence</p>
            <p className="text-xs text-green-600">{safeCheckInTime ? `Check-in: ${safeCheckInTime}` : "Non pointé"}</p>
            {safeCheckOutTime && <p className="text-xs text-slate-500">Check-out: {safeCheckOutTime}</p>}
          </div>
        </div>
      </Link>

      {/* Stock Alerts - Clickable to go to stock page */}
      <Link 
        href="/user/stock"
        className="mt-6 rounded-3xl bg-indigo-50 p-4 block transition hover:bg-indigo-100 hover:shadow-md"
      >
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <p className="text-xs font-bold text-slate-700">Alertes stock</p>
        </div>
        <p className="text-2xl font-extrabold text-amber-600">{stats.lowStock}</p>
        <p className="text-xs text-slate-500">produits en stock faible</p>
        <div className="mt-3 pt-2 border-t border-indigo-200">
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Consommation semaine:</span>
            <span className="font-bold text-indigo-600">{stats.totalThisWeek} unités</span>
          </div>
        </div>
      </Link>

      {/* Presence Check Section (Mobile/Compact) */}
      <div className="mt-6 rounded-3xl border border-indigo-100 bg-white p-4 lg:hidden">
        <div className="flex items-center gap-2 mb-3">
          <UserCheck className="h-5 w-5 text-indigo-600" />
          <h3 className="font-extrabold text-slate-950 text-sm">Pointage présence</h3>
        </div>
        <div className="flex gap-3">
          {safeShowCheckIn ? (
            <button
              onClick={safeOnCheckIn}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-600 px-3 py-2 text-xs font-extrabold text-white shadow-md"
            >
              <LogIn className="h-3 w-3" />
              Check-in
            </button>
          ) : (
            <div className="flex-1 rounded-xl bg-green-50 p-2 text-center">
              <p className="text-xs font-bold text-green-600">✓ Pointé à {safeCheckInTime}</p>
            </div>
          )}
          {safeCheckInTime && !safeCheckOutTime && (
            <button
              onClick={safeOnCheckOut}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-extrabold text-indigo-600"
            >
              <LogOut className="h-3 w-3" />
              Check-out
            </button>
          )}
          {safeCheckOutTime && (
            <div className="flex-1 rounded-xl bg-slate-50 p-2 text-center">
              <p className="text-xs font-bold text-slate-600">Départ à {safeCheckOutTime}</p>
            </div>
          )}
        </div>
      </div>

      {/* Shift Status (Mobile/Compact) */}
      <div className="mt-4 rounded-3xl border border-indigo-100 bg-white p-4 lg:hidden">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-600" />
            <h3 className="font-extrabold text-slate-950 text-sm">Statut du shift</h3>
          </div>
          <div className="flex items-center gap-1">
            <Sun className="h-3 w-3 text-amber-500" />
            <span className="text-xs font-bold text-indigo-600">{safeStaffInfo.shift}</span>
          </div>
        </div>
        <div className="relative h-1.5 bg-indigo-100 rounded-full mb-3">
          <div className="absolute h-full w-[60%] bg-gradient-to-r from-indigo-500 to-indigo-500 rounded-full" />
        </div>
        <div className="flex justify-between text-xs">
          <div>
            <p className="text-slate-500">Début</p>
            <p className="font-bold text-slate-700">{safeShiftSchedule.startTime}</p>
          </div>
          <div className="text-center">
            <p className="text-slate-500">Pause</p>
            <p className="font-bold text-slate-700">{safeShiftSchedule.breakTime}</p>
          </div>
          <div className="text-right">
            <p className="text-slate-500">Fin</p>
            <p className="font-bold text-slate-700">{safeShiftSchedule.endTime}</p>
          </div>
        </div>
      </div>

      {/* Notification Bell - Clickable to go to notifications */}
      <Link 
        href="/user/notifications"
        className="mt-6 flex items-center justify-between rounded-3xl border border-indigo-100 bg-white p-4 transition hover:shadow-md hover:bg-indigo-50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
            <Bell className="h-4 w-4 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">Notifications</p>
            <p className="text-xs text-slate-400">Voir toutes les alertes</p>
          </div>
        </div>
        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
          {unreadCount}
        </div>
      </Link>

      {latestNotification && (
        <div className="fixed bottom-5 left-5 z-50 max-w-sm rounded-3xl border border-indigo-100 bg-white p-4 shadow-2xl shadow-indigo-100">
          <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-600">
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

export default SidebarUser;
