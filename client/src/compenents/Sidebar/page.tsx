"use client";

import {
  Home,
  Package,
  ClipboardList,
  Users,
  Clock,
  CalendarDays,
  ShieldCheck,
  Activity,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

const sidebarItems = [
  { label: "Dashboard", icon: Home, path: "/dashboard/admin" },
  { label: "Stock", icon: Package, path: "/admin/stock" },
  { label: "Employés", icon: Users, path: "/admin/employees" },
  { label: "Shifts", icon: Clock, path: "/admin/shifts" },
  { label: "Calendrier", icon: CalendarDays, path: "/admin/calendar" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (path: string) => {
    return pathname === path;
  };

  const handleNavigation = (path: string) => {
    router.push(path);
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
          const active = isActive(item.path);
          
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
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="mt-12 rounded-3xl border border-pink-100 bg-gradient-to-br from-pink-50 to-white p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#ec008c] shadow-sm">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h3 className="mt-5 text-lg font-extrabold text-slate-950">Sécurité patient</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Suivez le stock, les shifts et les tâches avec une interface simple et centralisée.
        </p>
      </div>
    </aside>
  );
}