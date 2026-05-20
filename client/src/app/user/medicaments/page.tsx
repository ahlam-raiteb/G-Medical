"use client";

import { useState, useEffect } from "react";
import {
  Home,
  Clock,
  CalendarDays,
  Search,
  Bell,
  AlertTriangle,
  CheckCircle2,
  Info,
  ChevronRight,
  Activity,
  UserRound,
  Syringe,
  Pill,
  Users,
  Plus,
  Calendar,
  MessageCircle,
  MapPin,
  Clock as ClockIcon,
  Star,
  Award,
  UserCheck,
  Moon,
  Sun,
  LogIn,
  LogOut,
  Send,
  Package,
  ClipboardList,
  Eye,
  X,
  Check,
  FileText,
  Gift,
  Heart,
  Flower2,
  Flag,
  PartyPopper,
  Save,
  History,
  Trash2,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  TrendingUp,
} from "lucide-react";
import { SidebarUser } from "@/compenents/sidebarUser/page";

// Import the SidebarUser component


// Types for medications
interface MedicationStock {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  unit: string;
  minStock: number;
  form: string;
}

interface DailyUsage {
  id: string;
  date: string;
  medicationId: string;
  medicationName: string;
  quantity: number;
  unit: string;
  patientName?: string;
  room?: string;
  time: string;
  shift: string;
}

// Mock data for staff dashboard
const staffInfo = {
  name: "Inf. Samira Belkacem",
  role: "Infirmière",
  department: "Soins Infirmiers",
  avatar: "SB",
  status: "En service",
  todayHours: "7h - 15h",
  shift: "Matin",
  experience: "5 ans",
};

// Shift schedule
const shiftSchedule = {
  date: new Date().toLocaleDateString("fr-FR", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
  startTime: "07:00",
  endTime: "15:00",
  totalHours: "8h",
  breakTime: "12:00 - 13:00",
  currentStatus: "En service",
};

// Presence tracking
const presenceLog = {
  checkIn: "07:00",
  checkOut: null,
  late: false,
  overtime: false,
};

// Stock Data
const initialStock: MedicationStock[] = [
  { id: "M001", name: "Paracétamol 500mg", category: "Antalgique", currentStock: 500, unit: "comprimés", minStock: 100, form: "Comprimé" },
  { id: "M002", name: "Paracétamol 1g", category: "Antalgique", currentStock: 300, unit: "comprimés", minStock: 80, form: "Comprimé" },
  { id: "M003", name: "Amoxicilline 500mg", category: "Antibiotique", currentStock: 250, unit: "gélules", minStock: 50, form: "Gélule" },
  { id: "M004", name: "Amoxicilline 1g", category: "Antibiotique", currentStock: 180, unit: "comprimés", minStock: 40, form: "Comprimé" },
  { id: "M005", name: "Ibuprofène 400mg", category: "Anti-inflammatoire", currentStock: 200, unit: "comprimés", minStock: 60, form: "Comprimé" },
  { id: "M006", name: "Ibuprofène 600mg", category: "Anti-inflammatoire", currentStock: 150, unit: "comprimés", minStock: 40, form: "Comprimé" },
  { id: "M007", name: "Lisinopril 10mg", category: "Antihypertenseur", currentStock: 120, unit: "comprimés", minStock: 30, form: "Comprimé" },
  { id: "M008", name: "Metformine 850mg", category: "Antidiabétique", currentStock: 180, unit: "comprimés", minStock: 50, form: "Comprimé" },
  { id: "M009", name: "Salbutamol Inhalateur", category: "Bronchodilatateur", currentStock: 45, unit: "inhalations", minStock: 10, form: "Inhalateur" },
  { id: "M010", name: "Insuline Rapide", category: "Antidiabétique", currentStock: 28, unit: "flacons", minStock: 5, form: "Injection" },
  { id: "M011", name: "Oméprazole 20mg", category: "Antiulcéreux", currentStock: 200, unit: "gélules", minStock: 50, form: "Gélule" },
  { id: "M012", name: "Diclofénac Gel", category: "Anti-inflammatoire", currentStock: 35, unit: "tubes", minStock: 10, form: "Pommade" },
  { id: "M013", name: "Sérum Physiologique", category: "Soluté", currentStock: 80, unit: "flacons", minStock: 20, form: "Solution" },
  { id: "M014", name: "Gants Stériles", category: "Consommable", currentStock: 450, unit: "paires", minStock: 100, form: "Accessoire" },
  { id: "M015", name: "Seringues 5ml", category: "Consommable", currentStock: 350, unit: "unités", minStock: 100, form: "Accessoire" },
  { id: "M016", name: "Seringues 10ml", category: "Consommable", currentStock: 280, unit: "unités", minStock: 80, form: "Accessoire" },
];

// Sample Weekly Usage History
const initialWeeklyUsage: DailyUsage[] = [
  { id: "U001", date: "2025-03-10", medicationId: "M001", medicationName: "Paracétamol 500mg", quantity: 25, unit: "comprimés", patientName: "Ahmed Benjelloun", room: "A101", time: "08:30", shift: "Matin" },
  { id: "U002", date: "2025-03-10", medicationId: "M003", medicationName: "Amoxicilline 500mg", quantity: 12, unit: "gélules", patientName: "Fatima Mansouri", room: "B205", time: "09:15", shift: "Matin" },
  { id: "U003", date: "2025-03-11", medicationId: "M007", medicationName: "Lisinopril 10mg", quantity: 5, unit: "comprimés", patientName: "Khadija Alaoui", room: "A108", time: "08:00", shift: "Matin" },
  { id: "U004", date: "2025-03-11", medicationId: "M008", medicationName: "Metformine 850mg", quantity: 6, unit: "comprimés", patientName: "Youssef Berrada", room: "B212", time: "08:30", shift: "Matin" },
  { id: "U005", date: "2025-03-12", medicationId: "M001", medicationName: "Paracétamol 500mg", quantity: 15, unit: "comprimés", patientName: "Nadia Tazi", room: "C305", time: "09:00", shift: "Matin" },
];

// Messages
const messages = [
  { id: 1, sender: "Dr. Mohamed Amine Alaoui", role: "Médecin", message: "Pour le patient #4589, augmenter la dose de paracétamol à 1g", time: "10:25", read: false, avatar: "MA" },
  { id: 2, sender: "Inf. Rachid El Mansouri", role: "Infirmier", message: "Le stock de gants en salle B est presque vide", time: "09:15", read: true, avatar: "RM" },
  { id: 3, sender: "Dr. Fatima Zahra Benjelloun", role: "Médecin", message: "Préparer la salle pour l'urgence à 14h", time: "08:45", read: false, avatar: "FB" },
];

// Team members on same shift
const teamOnShift = [
  { name: "Dr. Fatima Zahra Benjelloun", role: "Médecin", shift: "Matin", status: "en ligne", avatar: "FB" },
  { name: "Inf. Rachid El Mansouri", role: "Infirmier", shift: "Matin", status: "en ligne", avatar: "RM" },
  { name: "Dr. Nadia El Fassi", role: "Médecin", shift: "Matin", status: "occupé", avatar: "NF" },
  { name: "Inf. Karim Idrissi", role: "Infirmier", shift: "Matin", status: "absent", avatar: "KI" },
  { name: "Dr. Hassan Bennani", role: "Médecin", shift: "Matin", status: "en ligne", avatar: "HB" },
];

// Special events
const specialEvents = [
  { id: 1, title: "Journée de la Femme", date: "2025-03-08", icon: Flower2, color: "bg-pink-100 text-pink-600" },
  { id: 2, title: "Campagne de Vaccination", date: "2025-03-10", icon: Syringe, color: "bg-green-100 text-green-600" },
  { id: 3, title: "Staff Meeting", date: "2025-03-08", time: "13:00", icon: Users, color: "bg-blue-100 text-blue-600" },
];

// Notifications
const notifications = [
  { title: "Rappel: Distribution médicaments 10h", time: "5min", read: false, icon: Pill },
  { title: "Nouveau message de Dr. Alaoui", time: "15min", read: false, icon: MessageCircle },
  { title: "Réunion staff à 13h", time: "2h", read: true, icon: Calendar },
];

// Daily Usage Row Component
function DailyUsageRow({ usage, index, onUpdate, onRemove, medications }: any) {
  return (
    <div className="flex flex-wrap items-center gap-2 p-2 bg-indigo-50/30 rounded-xl mb-2">
      <div className="w-6 text-center">
        <span className="text-xs font-bold text-indigo-600">{index + 1}</span>
      </div>
      
      <div className="flex-1 min-w-[150px]">
        <select
          value={usage.medicationId}
          onChange={(e) => onUpdate(index, "medicationId", e.target.value)}
          className="w-full rounded-lg border border-indigo-200 px-2 py-1.5 text-xs outline-none focus:border-indigo-500 bg-white"
        >
          <option value="">Sélectionner</option>
          {medications.map((med: MedicationStock) => (
            <option key={med.id} value={med.id}>
              {med.name} ({med.currentStock})
            </option>
          ))}
        </select>
      </div>

      <div className="w-14">
        <input
          type="number"
          value={usage.quantity}
          onChange={(e) => onUpdate(index, "quantity", parseInt(e.target.value) || 0)}
          placeholder="Qté"
          className="w-full rounded-lg border border-indigo-200 px-1 py-1.5 text-xs text-center outline-none focus:border-indigo-500"
          min="1"
        />
      </div>

      <div className="w-24">
        <input
          type="text"
          value={usage.patientName}
          onChange={(e) => onUpdate(index, "patientName", e.target.value)}
          placeholder="Patient"
          className="w-full rounded-lg border border-indigo-200 px-2 py-1.5 text-xs outline-none focus:border-indigo-500"
        />
      </div>

      <div className="w-14">
        <input
          type="text"
          value={usage.room}
          onChange={(e) => onUpdate(index, "room", e.target.value)}
          placeholder="Chambre"
          className="w-full rounded-lg border border-indigo-200 px-1 py-1.5 text-xs outline-none focus:border-indigo-500"
        />
      </div>

      <div className="w-20">
        <input
          type="time"
          value={usage.time}
          onChange={(e) => onUpdate(index, "time", e.target.value)}
          className="w-full rounded-lg border border-indigo-200 px-1 py-1.5 text-xs outline-none focus:border-indigo-500"
        />
      </div>

      <button
        onClick={() => onRemove(index)}
        className="rounded-lg bg-red-100 p-1.5 text-red-600 transition hover:bg-red-200"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, accent, bg }: any) {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm shadow-indigo-50 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-100/70">
      <div className="flex items-center justify-between gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${bg}`}>
          <Icon className={`h-6 w-6 ${accent}`} />
        </div>
        <div className="h-8 w-16 rounded-full bg-gradient-to-r from-indigo-100 via-indigo-200 to-indigo-500 opacity-60" />
      </div>
      <div className="mt-3">
        <p className="text-xs font-semibold text-slate-500">{title}</p>
        <h3 className={`mt-1 text-2xl font-extrabold ${accent}`}>{value}</h3>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function MessageItem({ message }: any) {
  return (
    <div className={`flex gap-3 p-3 rounded-xl transition ${!message.read ? "bg-indigo-50" : "hover:bg-indigo-50/50"}`}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-sm font-bold text-white">
        {message.avatar}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <p className={`text-xs ${!message.read ? "font-extrabold text-slate-950" : "text-slate-700"}`}>
            {message.sender}
          </p>
          <span className="text-[10px] text-slate-400">{message.time}</span>
        </div>
        <p className="text-[10px] text-slate-500 mt-0.5">{message.role}</p>
        <p className="text-xs text-slate-600 mt-1">{message.message}</p>
      </div>
      {!message.read && <div className="h-1.5 w-1.5 rounded-full bg-indigo-600 mt-1" />}
    </div>
  );
}

function TeamMemberCard({ name, role, shift, status, avatar }: any) {
  const statusColor = status === "en ligne" ? "bg-green-500" : status === "occupé" ? "bg-amber-500" : "bg-slate-400";
  
  return (
    <div className="flex items-center gap-2 p-2 rounded-xl hover:bg-indigo-50/60 transition">
      <div className="relative">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-xs font-bold text-white">
          {avatar}
        </div>
        <div className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ${statusColor} ring-1 ring-white`} />
      </div>
      <div className="flex-1">
        <p className="text-xs font-extrabold text-slate-950">{name}</p>
        <div className="flex items-center gap-1">
          <p className="text-[10px] text-slate-500">{role}</p>
          <span className="text-[10px] text-indigo-600">•</span>
          <span className="text-[10px] font-semibold text-indigo-600">{shift}</span>
        </div>
      </div>
      <button className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-100">
        <MessageCircle className="h-3 w-3" />
      </button>
    </div>
  );
}

function EventCard({ event }: any) {
  const Icon = event.icon;
  return (
    <div className={`flex items-center gap-2 p-2 rounded-lg ${event.color} bg-opacity-20`}>
      <div className={`flex h-7 w-7 items-center justify-center rounded-full ${event.color} bg-opacity-30`}>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1">
        <p className="text-xs font-extrabold text-slate-950">{event.title}</p>
        <p className="text-[10px] text-slate-500">{event.date}{event.time && ` à ${event.time}`}</p>
      </div>
      <ChevronRight className="h-3 w-3 text-slate-400" />
    </div>
  );
}

export default function StaffDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [checkInTime, setCheckInTime] = useState<string | null>(presenceLog.checkIn);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(presenceLog.checkOut);
  const [showCheckIn, setShowCheckIn] = useState(!presenceLog.checkIn);
  const [newMessage, setNewMessage] = useState("");
  const [messagesList, setMessagesList] = useState(messages);
  const [activeTab, setActiveTab] = useState("dashboard");
  
  // Medication states
  const [stock, setStock] = useState<MedicationStock[]>(initialStock);
  const [weeklyUsage, setWeeklyUsage] = useState<DailyUsage[]>(initialWeeklyUsage);
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split("T")[0]);
  const [shiftName, setShiftName] = useState("Matin");
  const [dailyUsages, setDailyUsages] = useState<any[]>([
    { id: Date.now().toString(), medicationId: "", quantity: 1, patientName: "", room: "", time: new Date().toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [successMessage, setSuccessMessage] = useState("");
  const [searchStock, setSearchStock] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tous");

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Get current week range
  const getWeekRange = () => {
    const today = new Date(currentDate);
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    return { start: startOfWeek, end: endOfWeek };
  };

  const weekRange = getWeekRange();
  const currentWeekUsages = weeklyUsage.filter((usage) => {
    const usageDate = new Date(usage.date);
    return usageDate >= weekRange.start && usageDate <= weekRange.end;
  });

  // Filter stock
  const categories = ["Tous", "Antalgique", "Antibiotique", "Anti-inflammatoire", "Antihypertenseur", "Antidiabétique", "Bronchodilatateur", "Antiulcéreux", "Soluté", "Consommable"];
  const filteredStock = stock.filter((med) => {
    const matchesSearch = med.name.toLowerCase().includes(searchStock.toLowerCase());
    const matchesCategory = selectedCategory === "Tous" || med.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    lowStock: stock.filter((s) => s.currentStock <= s.minStock).length,
    totalThisWeek: currentWeekUsages.reduce((sum, u) => sum + u.quantity, 0),
  };

  // Add new usage row
  const addDailyUsageRow = () => {
    setDailyUsages([
      ...dailyUsages,
      { id: Date.now().toString(), medicationId: "", quantity: 1, patientName: "", room: "", time: new Date().toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' }) }
    ]);
  };

  // Update daily usage row
  const updateDailyUsageRow = (index: number, field: string, value: any) => {
    const updated = [...dailyUsages];
    updated[index][field] = value;
    
    if (field === "medicationId" && value) {
      const med = stock.find((m) => m.id === value);
      if (med) {
        updated[index].medicationName = med.name;
        updated[index].unit = med.unit;
      }
    }
    
    setDailyUsages(updated);
  };

  // Remove daily usage row
  const removeDailyUsageRow = (index: number) => {
    if (dailyUsages.length > 1) {
      setDailyUsages(dailyUsages.filter((_, i) => i !== index));
    }
  };

  // Save daily usages
  const saveDailyUsages = () => {
    const invalidRows = dailyUsages.filter((u) => !u.medicationId || u.quantity <= 0);
    if (invalidRows.length > 0) {
      alert("Veuillez remplir tous les médicaments et quantités");
      return;
    }

    const newUsages: DailyUsage[] = dailyUsages.map((usage, index) => ({
      id: `${Date.now()}-${index}`,
      date: currentDate,
      medicationId: usage.medicationId,
      medicationName: usage.medicationName,
      quantity: usage.quantity,
      unit: usage.unit || "unités",
      patientName: usage.patientName || "Non spécifié",
      room: usage.room || "N/A",
      time: usage.time,
      shift: shiftName,
    }));

    // Update stock
    const updatedStock = [...stock];
    newUsages.forEach((usage) => {
      const stockIndex = updatedStock.findIndex((s) => s.id === usage.medicationId);
      if (stockIndex !== -1) {
        updatedStock[stockIndex].currentStock -= usage.quantity;
      }
    });
    setStock(updatedStock);
    setWeeklyUsage([...newUsages, ...weeklyUsage]);

    setDailyUsages([
      { id: Date.now().toString(), medicationId: "", quantity: 1, patientName: "", room: "", time: new Date().toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' }) }
    ]);

    setSuccessMessage("✓ Utilisations enregistrées !");
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  const navigateWeek = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate);
    if (direction === "prev") {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    setCurrentDate(newDate.toISOString().split("T")[0]);
  };

  const handleCheckIn = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' });
    setCheckInTime(timeStr);
    setShowCheckIn(false);
  };

  const handleCheckOut = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' });
    setCheckOutTime(timeStr);
  };

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const newMsg = {
        id: messagesList.length + 1,
        sender: "Inf. Samira Belkacem",
        role: "Infirmière",
        message: newMessage,
        time: "À l'instant",
        read: true,
        avatar: "SB"
      };
      setMessagesList([newMsg, ...messagesList]);
      setNewMessage("");
    }
  };

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock <= minStock) return "text-red-600 bg-red-100";
    if (stock <= minStock * 2) return "text-amber-600 bg-amber-100";
    return "text-emerald-600 bg-emerald-100";
  };

  // Stats for sidebar
  const sidebarStats = {
    lowStock: stats.lowStock,
    totalThisWeek: stats.totalThisWeek,
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="flex min-h-screen">
        {/* SidebarUser Component */}
        <SidebarUser
          staffInfo={{
            name: staffInfo.name,
            role: staffInfo.role,
            avatar: staffInfo.avatar,
            status: staffInfo.status,
            todayHours: staffInfo.todayHours,
            shift: staffInfo.shift,
          }}
          shiftSchedule={{
            date: shiftSchedule.date,
            startTime: shiftSchedule.startTime,
            endTime: shiftSchedule.endTime,
            breakTime: shiftSchedule.breakTime,
          }}
          checkInTime={checkInTime}
          checkOutTime={checkOutTime}
          showCheckIn={showCheckIn}
          onCheckIn={handleCheckIn}
          onCheckOut={handleCheckOut}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          stats={sidebarStats}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {/* Header */}
          <header className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-2 inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-600">
                {shiftSchedule.date}
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 md:text-3xl">
                Bonjour <span className="text-indigo-600">{staffInfo.name.split(" ")[1]}</span>
              </h2>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                Shift: {shiftSchedule.startTime} - {shiftSchedule.endTime} • Pause: {shiftSchedule.breakTime}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-10 min-w-0 items-center gap-2 rounded-xl border border-indigo-100 bg-white px-3 shadow-sm sm:w-80">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
                  placeholder="Rechercher patient, médicament..."
                />
              </div>

              <button className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-white text-slate-600 shadow-sm transition hover:text-indigo-600">
                <Bell className="h-4 w-4" />
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[9px] font-bold text-white">
                  2
                </span>
              </button>
            </div>
          </header>

          {/* Success Message */}
          {successMessage && (
            <div className="mb-4 rounded-xl bg-green-50 border border-green-200 p-2 flex items-center gap-2 text-xs">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-green-700">{successMessage}</span>
            </div>
          )}

          {/* Stats Cards Row */}
          <section className="grid grid-cols-1 gap-3 md:grid-cols-4 mb-6">
            <StatCard
              title="Shift en cours"
              value={staffInfo.shift}
              subtitle={`${shiftSchedule.startTime} - ${shiftSchedule.endTime}`}
              icon={Clock}
              accent="text-indigo-600"
              bg="bg-indigo-50"
            />
            <StatCard
              title="Stock faible"
              value={stats.lowStock}
              subtitle="À réapprovisionner"
              icon={AlertTriangle}
              accent="text-amber-600"
              bg="bg-amber-50"
            />
            <StatCard
              title="Messages non lus"
              value={messagesList.filter((m) => !m.read).length}
              subtitle="Nouveaux messages"
              icon={MessageCircle}
              accent="text-indigo-600"
              bg="bg-indigo-50"
            />
            <StatCard
              title="Équipe en service"
              value={teamOnShift.filter((m) => m.status === "en ligne").length}
              subtitle={`${teamOnShift.length} au total`}
              icon={Users}
              accent="text-indigo-600"
              bg="bg-indigo-50"
            />
          </section>

          {/* Main Content - 2 Columns for Daily Usage and Weekly History */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 mb-6">
            
            {/* Left Column: Daily Usage Form */}
            <div className="rounded-2xl border border-indigo-100 bg-white shadow-sm shadow-indigo-50">
              <div className="bg-gradient-to-r from-indigo-50 to-white px-4 py-3 border-b border-indigo-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-indigo-600" />
                    <h3 className="font-extrabold text-slate-950 text-sm">Utilisation quotidienne</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={currentDate}
                      onChange={(e) => setCurrentDate(e.target.value)}
                      className="text-xs rounded-lg border border-indigo-200 px-2 py-1"
                    />
                    <select
                      value={shiftName}
                      onChange={(e) => setShiftName(e.target.value)}
                      className="text-xs rounded-lg border border-indigo-200 px-2 py-1 bg-white"
                    >
                      <option>Matin</option>
                      <option>Après-midi</option>
                      <option>Nuit</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-4">
                <div className="max-h-[280px] overflow-y-auto space-y-2 pr-1">
                  {dailyUsages.map((usage, index) => (
                    <DailyUsageRow
                      key={usage.id}
                      usage={usage}
                      index={index}
                      onUpdate={updateDailyUsageRow}
                      onRemove={removeDailyUsageRow}
                      medications={stock}
                    />
                  ))}
                </div>

                <button
                  onClick={addDailyUsageRow}
                  className="mt-3 w-full flex items-center justify-center gap-1 rounded-lg border-2 border-dashed border-indigo-200 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
                >
                  <Plus className="h-3 w-3" />
                  Ajouter un médicament
                </button>

                <button
                  onClick={saveDailyUsages}
                  className="mt-3 w-full rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-600 py-2 text-xs font-bold text-white shadow-md transition hover:scale-[1.01] flex items-center justify-center gap-2"
                >
                  <Save className="h-3 w-3" />
                  Enregistrer les utilisations
                </button>
              </div>
            </div>

            {/* Right Column: Weekly Usage History */}
            <div className="rounded-2xl border border-indigo-100 bg-white shadow-sm shadow-indigo-50">
              <div className="bg-gradient-to-r from-indigo-50 to-white px-4 py-3 border-b border-indigo-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-indigo-600" />
                    <h3 className="font-extrabold text-slate-950 text-sm">Historique hebdomadaire</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => navigateWeek("prev")} className="rounded-lg border border-indigo-200 p-1">
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                    <span className="text-[9px] font-bold text-indigo-600 px-1">
                      {weekRange.start.toLocaleDateString("fr-FR", { day: '2-digit', month: '2-digit' })} - {weekRange.end.toLocaleDateString("fr-FR", { day: '2-digit', month: '2-digit' })}
                    </span>
                    <button onClick={() => navigateWeek("next")} className="rounded-lg border border-indigo-200 p-1">
                      <ChevronRightIcon className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4">
                {currentWeekUsages.length === 0 ? (
                  <div className="text-center py-6">
                    <History className="mx-auto h-6 w-6 text-slate-300" />
                    <p className="text-xs text-slate-500 mt-2">Aucune utilisation cette semaine</p>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1">
                        <Package className="h-3 w-3 text-indigo-600" />
                        <span className="text-[10px] font-bold text-indigo-600">Total: {stats.totalThisWeek} unités</span>
                      </div>
                      <div className="flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1">
                        <Users className="h-3 w-3 text-blue-600" />
                        <span className="text-[10px] font-bold text-blue-600">{new Set(currentWeekUsages.map((u) => u.patientName)).size} patients</span>
                      </div>
                    </div>

                    <div className="max-h-[280px] overflow-y-auto space-y-2">
                      {currentWeekUsages.map((usage) => (
                        <div key={usage.id} className="flex items-center justify-between p-2 rounded-lg bg-indigo-50/30">
                          <div className="w-12">
                            <span className="text-[10px] text-slate-500">{new Date(usage.date).toLocaleDateString("fr-FR", { day: '2-digit', month: '2-digit' })}</span>
                          </div>
                          <div className="flex-1 px-2">
                            <p className="text-xs font-semibold text-slate-700">{usage.medicationName}</p>
                            <p className="text-[10px] text-slate-400">{usage.patientName}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold text-indigo-600">{usage.quantity} {usage.unit}</p>
                            <p className="text-[10px] text-slate-400">{usage.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Section: Stock Table */}
          <div className="rounded-2xl border border-indigo-100 bg-white shadow-sm shadow-indigo-50">
            <div className="bg-gradient-to-r from-indigo-50 to-white px-4 py-3 border-b border-indigo-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-indigo-600" />
                  <h3 className="font-extrabold text-slate-950 text-sm">Stock médicaments</h3>
                </div>
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchStock}
                    onChange={(e) => setSearchStock(e.target.value)}
                    placeholder="Rechercher..."
                    className="rounded-lg border border-indigo-100 pl-7 pr-2 py-1 text-xs outline-none focus:border-indigo-500 w-40"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {categories.slice(0, 6).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                      selectedCategory === cat ? "bg-indigo-600 text-white" : "bg-indigo-100 text-indigo-600"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 max-h-[320px] overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-indigo-50/50 text-slate-500 sticky top-0">
                  <tr>
                    <th className="px-2 py-1.5 text-left font-bold">Médicament</th>
                    <th className="px-2 py-1.5 text-center font-bold w-14">Stock</th>
                    <th className="px-2 py-1.5 text-center font-bold w-14">Min</th>
                    <th className="px-2 py-1.5 text-center font-bold w-16">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-50">
                  {filteredStock.slice(0, 8).map((med) => {
                    const statusColor = getStockStatus(med.currentStock, med.minStock);
                    const statusText = med.currentStock <= med.minStock ? "Critique" : med.currentStock <= med.minStock * 2 ? "Faible" : "OK";
                    return (
                      <tr key={med.id} className="hover:bg-indigo-50/40">
                        <td className="px-2 py-1.5">
                          <div className="flex items-center gap-1">
                            <Pill className="h-3 w-3 text-indigo-500" />
                            <span className="font-medium text-slate-700 text-[11px]">{med.name.split(" ")[0]}</span>
                          </div>
                         </td>
                        <td className="px-2 py-1.5 text-center font-bold text-slate-700">{med.currentStock}</td>
                        <td className="px-2 py-1.5 text-center text-slate-400">{med.minStock}</td>
                        <td className="px-2 py-1.5 text-center">
                          <span className={`inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold ${statusColor}`}>
                            {statusText}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredStock.length > 8 && (
                <button className="w-full mt-2 text-center text-[10px] font-bold text-indigo-600 hover:text-indigo-700">
                  Voir plus...
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}