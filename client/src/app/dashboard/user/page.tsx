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
  Music,
  Coffee,
  PartyPopper,
} from "lucide-react";
import { SidebarUser } from "@/compenents/sidebarUser/page";

// Import the SidebarUser component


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

// Medications for dosage tracking
const medications = [
  { id: 1, name: "Paracétamol 500mg", patient: "Ahmed Benjelloun", dosage: "2 comprimés", time: "08:00", status: "pending", room: "A101" },
  { id: 2, name: "Amoxicilline 1g", patient: "Fatima El Mansouri", dosage: "1 comprimé", time: "09:00", status: "pending", room: "B205" },
  { id: 3, name: "Lisinopril 10mg", patient: "Mohamed Tazi", dosage: "1 comprimé", time: "10:00", status: "pending", room: "C312" },
  { id: 4, name: "Metformine 850mg", patient: "Khadija Alaoui", dosage: "2 comprimés", time: "08:30", status: "done", room: "A108" },
  { id: 5, name: "Ibuprofène 400mg", patient: "Youssef Berrada", dosage: "1 comprimé", time: "11:00", status: "pending", room: "B212" },
  { id: 6, name: "Salbutamol Inhalateur", patient: "Nadia Tazi", dosage: "2 bouffées", time: "09:30", status: "pending", room: "C305" },
];

// Messages
const messages = [
  { id: 1, sender: "Dr. Mohamed Amine Alaoui", role: "Médecin", message: "Pour le patient #4589, augmenter la dose de paracétamol à 1g", time: "10:25", read: false, avatar: "MA" },
  { id: 2, sender: "Inf. Rachid El Mansouri", role: "Infirmier", message: "Le stock de gants en salle B est presque vide", time: "09:15", read: true, avatar: "RM" },
  { id: 3, sender: "Dr. Fatima Zahra Benjelloun", role: "Médecin", message: "Préparer la salle pour l'urgence à 14h", time: "08:45", read: false, avatar: "FB" },
  { id: 4, sender: "Pharmacie Centrale", role: "Service", message: "Médicaments commandés disponibles pour retrait", time: "Hier", read: true, avatar: "PC" },
];

// Team members on same shift
const teamOnShift = [
  { name: "Dr. Fatima Zahra Benjelloun", role: "Médecin", shift: "Matin", status: "en ligne", avatar: "FB" },
  { name: "Inf. Rachid El Mansouri", role: "Infirmier", shift: "Matin", status: "en ligne", avatar: "RM" },
  { name: "Dr. Nadia El Fassi", role: "Médecin", shift: "Matin", status: "occupé", avatar: "NF" },
  { name: "Inf. Karim Idrissi", role: "Infirmier", shift: "Matin", status: "absent", avatar: "KI" },
  { name: "Dr. Hassan Bennani", role: "Médecin", shift: "Matin", status: "en ligne", avatar: "HB" },
];

// Special events for the day
const specialEvents = [
  { id: 1, title: "Journée de la Femme", date: "2025-03-08", type: "social", icon: Flower2, color: "bg-pink-100 text-pink-600" },
  { id: 2, title: "Campagne de Vaccination", date: "2025-03-10", type: "health", icon: Syringe, color: "bg-green-100 text-green-600" },
  { id: 3, title: "Staff Meeting", date: "2025-03-08", time: "13:00", type: "work", icon: Users, color: "bg-blue-100 text-blue-600" },
  { id: 4, title: "Aïd Al-Fitr", date: "2025-04-10", type: "holiday", icon: Gift, color: "bg-amber-100 text-amber-600" },
];

// Notifications
const notifications = [
  { title: "Rappel: Distribution médicaments 10h", time: "5min", read: false, icon: Pill },
  { title: "Nouveau message de Dr. Alaoui", time: "15min", read: false, icon: MessageCircle },
  { title: "Patient #4589 examens disponibles", time: "1h", read: true, icon: FileText },
  { title: "Réunion staff à 13h", time: "2h", read: true, icon: Calendar },
];

function StatCard({ title, value, subtitle, icon: Icon, accent, bg }: any) {
  return (
    <div className="rounded-3xl border border-purple-100 bg-white p-5 shadow-sm shadow-purple-50 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-purple-100/70">
      <div className="flex items-center justify-between gap-4">
        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${bg}`}>
          <Icon className={`h-7 w-7 ${accent}`} />
        </div>
        <div className="h-10 w-20 rounded-full bg-gradient-to-r from-purple-100 via-violet-200 to-purple-500 opacity-60" />
      </div>
      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-500">{title}</p>
        <h3 className={`mt-1 text-3xl font-extrabold ${accent}`}>{value}</h3>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function MedicationCard({ medication, onComplete }: any) {
  return (
    <div className={`flex items-center justify-between p-3 rounded-2xl transition ${
      medication.status === "done" ? "bg-green-50" : "hover:bg-purple-50/50"
    }`}>
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
            <Pill className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <p className="font-extrabold text-slate-950">{medication.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-slate-500">{medication.patient}</span>
              <span className="text-xs text-purple-600">•</span>
              <span className="text-xs font-bold text-purple-600">{medication.dosage}</span>
              <span className="text-xs text-slate-400">• Salle {medication.room}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-purple-600">{medication.time}</span>
        {medication.status === "pending" ? (
          <button
            onClick={() => onComplete(medication.id)}
            className="rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-700"
          >
            Administrer
          </button>
        ) : (
          <span className="flex items-center gap-1 text-xs font-bold text-green-600">
            <Check className="h-4 w-4" /> Administré
          </span>
        )}
      </div>
    </div>
  );
}

function MessageItem({ message, onReply }: any) {
  return (
    <div className={`flex gap-3 p-3 rounded-2xl transition ${!message.read ? "bg-purple-50" : "hover:bg-purple-50/50"}`}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-violet-600 text-sm font-bold text-white">
        {message.avatar}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <p className={`text-sm ${!message.read ? "font-extrabold text-slate-950" : "text-slate-700"}`}>
            {message.sender}
          </p>
          <span className="text-xs text-slate-400">{message.time}</span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">{message.role}</p>
        <p className="text-sm text-slate-600 mt-1">{message.message}</p>
        <button className="mt-2 text-xs font-bold text-purple-600 hover:text-purple-700">
          Répondre
        </button>
      </div>
      {!message.read && <div className="h-2 w-2 rounded-full bg-purple-600 mt-2" />}
    </div>
  );
}

function TeamMemberCard({ name, role, shift, status, avatar }: any) {
  const statusColor = status === "en ligne" ? "bg-green-500" : status === "occupé" ? "bg-amber-500" : "bg-slate-400";
  
  return (
    <div className="flex items-center gap-3 p-2 rounded-2xl hover:bg-purple-50/60 transition">
      <div className="relative">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-violet-600 text-sm font-bold text-white">
          {avatar}
        </div>
        <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ${statusColor} ring-2 ring-white`} />
      </div>
      <div className="flex-1">
        <p className="text-sm font-extrabold text-slate-950">{name}</p>
        <div className="flex items-center gap-2">
          <p className="text-xs text-slate-500">{role}</p>
          <span className="text-xs text-purple-600">•</span>
          <span className="text-xs font-semibold text-purple-600">{shift}</span>
        </div>
      </div>
      <button className="rounded-xl p-2 text-purple-600 hover:bg-purple-100">
        <MessageCircle className="h-4 w-4" />
      </button>
    </div>
  );
}

function EventCard({ event }: any) {
  const Icon = event.icon;
  return (
    <div className={`flex items-center gap-3 p-2 rounded-xl ${event.color} bg-opacity-20`}>
      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${event.color} bg-opacity-30`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-extrabold text-slate-950">{event.title}</p>
        <p className="text-xs text-slate-500">{event.date}{event.time && ` à ${event.time}`}</p>
      </div>
      <ChevronRight className="h-4 w-4 text-slate-400" />
    </div>
  );
}

export default function StaffDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [meds, setMeds] = useState(medications);
  const [checkInTime, setCheckInTime] = useState<string | null>(presenceLog.checkIn);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(presenceLog.checkOut);
  const [showCheckIn, setShowCheckIn] = useState(!presenceLog.checkIn);
  const [newMessage, setNewMessage] = useState("");
  const [messagesList, setMessagesList] = useState(messages);
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleMedicationComplete = (id: number) => {
    setMeds(meds.map(med => 
      med.id === id ? { ...med, status: "done" } : med
    ));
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

  const pendingMedsCount = meds.filter(m => m.status === "pending").length;

  // Stats for sidebar
  const sidebarStats = {
    lowStock: 3,
    totalThisWeek: 63,
  };

  return (
    <div className="min-h-screen bg-white text-slate-950">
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
          <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-purple-100 px-4 py-2 text-xs font-extrabold text-purple-600">
                {shiftSchedule.date}
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
                Bonjour <span className="text-purple-600">{staffInfo.name.split(" ")[1]}</span>
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Shift: {shiftSchedule.startTime} - {shiftSchedule.endTime} • Pause: {shiftSchedule.breakTime}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-12 min-w-0 items-center gap-3 rounded-2xl border border-purple-100 bg-white px-4 shadow-sm sm:w-96">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  placeholder="Rechercher patient, médicament..."
                />
              </div>

              <button className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-100 bg-white text-slate-600 shadow-sm transition hover:text-purple-600">
                <Bell className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                  {notifications.filter(n => !n.read).length}
                </span>
              </button>
            </div>
          </header>

          {/* Stats Cards */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Shift en cours"
              value={staffInfo.shift}
              subtitle={`${shiftSchedule.startTime} - ${shiftSchedule.endTime}`}
              icon={Clock}
              accent="text-purple-600"
              bg="bg-purple-50"
            />
            <StatCard
              title="Médicaments à administrer"
              value={pendingMedsCount}
              subtitle="En attente"
              icon={Pill}
              accent="text-purple-600"
              bg="bg-purple-50"
            />
            <StatCard
              title="Messages non lus"
              value={messagesList.filter(m => !m.read).length}
              subtitle="Nouveaux messages"
              icon={MessageCircle}
              accent="text-violet-600"
              bg="bg-violet-50"
            />
            <StatCard
              title="Équipe en service"
              value={teamOnShift.filter(m => m.status === "en ligne").length}
              subtitle={`${teamOnShift.length} au total`}
              icon={Users}
              accent="text-indigo-600"
              bg="bg-indigo-50"
            />
          </section>

          {/* Presence Check Section */}
          <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-purple-100 bg-gradient-to-br from-purple-50 to-white p-6">
              <div className="flex items-center gap-3 mb-4">
                <UserCheck className="h-6 w-6 text-purple-600" />
                <h3 className="font-extrabold text-slate-950">Pointage présence</h3>
              </div>
              <div className="flex gap-4">
                {showCheckIn ? (
                  <button
                    onClick={handleCheckIn}
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-violet-600 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-purple-200"
                  >
                    <LogIn className="h-4 w-4" />
                    Check-in
                  </button>
                ) : (
                  <div className="flex-1 rounded-2xl bg-green-50 p-3 text-center">
                    <p className="text-sm font-bold text-green-600">✓ Pointé à {checkInTime}</p>
                  </div>
                )}
                {checkInTime && !checkOutTime && (
                  <button
                    onClick={handleCheckOut}
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl border border-purple-200 bg-white px-4 py-3 text-sm font-extrabold text-purple-600"
                  >
                    <LogOut className="h-4 w-4" />
                    Check-out
                  </button>
                )}
                {checkOutTime && (
                  <div className="flex-1 rounded-2xl bg-slate-50 p-3 text-center">
                    <p className="text-sm font-bold text-slate-600">Départ à {checkOutTime}</p>
                  </div>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-purple-100">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Heures travaillées aujourd'hui</span>
                  <span className="font-bold text-purple-600">
                    {checkInTime ? (
                      checkOutTime ? "8h" : "En cours"
                    ) : "Non pointé"}
                  </span>
                </div>
              </div>
            </div>

            {/* Current Shift Status */}
            <div className="rounded-3xl border border-purple-100 bg-white p-6 shadow-sm shadow-purple-50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-purple-600" />
                  <h3 className="font-extrabold text-slate-950">Statut du shift</h3>
                </div>
                <div className="flex items-center gap-1">
                  <Sun className="h-4 w-4 text-amber-500" />
                  <span className="text-xs font-bold text-purple-600">Matin</span>
                </div>
              </div>
              <div className="relative h-2 bg-purple-100 rounded-full mb-4">
                <div className="absolute h-full w-[60%] bg-gradient-to-r from-purple-500 to-violet-500 rounded-full" />
              </div>
              <div className="flex justify-between text-sm">
                <div>
                  <p className="text-slate-500">Début</p>
                  <p className="font-bold text-slate-700">{shiftSchedule.startTime}</p>
                </div>
                <div className="text-center">
                  <p className="text-slate-500">Pause</p>
                  <p className="font-bold text-slate-700">{shiftSchedule.breakTime}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500">Fin</p>
                  <p className="font-bold text-slate-700">{shiftSchedule.endTime}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Main Content Grid */}
          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Medications Section */}
            <div className="xl:col-span-5">
              <div className="rounded-3xl border border-purple-100 bg-white shadow-sm shadow-purple-50">
                <div className="flex items-center justify-between border-b border-purple-50 p-5">
                  <div className="flex items-center gap-2">
                    <Pill className="h-5 w-5 text-purple-600" />
                    <h3 className="font-extrabold text-slate-950">Administration médicaments</h3>
                  </div>
                  <span className="text-sm font-bold text-purple-600">{pendingMedsCount} en attente</span>
                </div>

                <div className="divide-y divide-purple-50 max-h-[400px] overflow-y-auto">
                  {meds.map((med) => (
                    <MedicationCard key={med.id} medication={med} onComplete={handleMedicationComplete} />
                  ))}
                </div>

                <div className="p-4 border-t border-purple-50">
                  <button className="w-full rounded-2xl bg-purple-100 px-4 py-2.5 text-sm font-extrabold text-purple-600 transition hover:bg-purple-200">
                    Voir tous les médicaments
                  </button>
                </div>
              </div>
            </div>

            {/* Messages Section */}
            <div className="xl:col-span-4">
              <div className="rounded-3xl border border-purple-100 bg-white shadow-sm shadow-purple-50">
                <div className="flex items-center justify-between border-b border-purple-50 p-5">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-purple-600" />
                    <h3 className="font-extrabold text-slate-950">Messages</h3>
                  </div>
                  <button className="text-sm font-extrabold text-purple-600">Voir tout</button>
                </div>

                <div className="divide-y divide-purple-50 max-h-[400px] overflow-y-auto">
                  {messagesList.map((msg) => (
                    <MessageItem key={msg.id} message={msg} />
                  ))}
                </div>

                <div className="p-4 border-t border-purple-50">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Écrire un message..."
                      className="flex-1 rounded-2xl border border-purple-100 px-4 py-2 text-sm outline-none focus:border-purple-500"
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <button
                      onClick={handleSendMessage}
                      className="rounded-2xl bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Team & Events Section */}
            <div className="xl:col-span-3 space-y-6">
              {/* Team on same shift */}
              <div className="rounded-3xl border border-purple-100 bg-white p-5 shadow-sm shadow-purple-50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-purple-600" />
                    <h3 className="font-extrabold text-slate-950">Équipe {staffInfo.shift}</h3>
                  </div>
                  <span className="text-xs font-bold text-purple-600">{teamOnShift.filter(m => m.status === "en ligne").length}/5</span>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {teamOnShift.map((member, index) => (
                    <TeamMemberCard key={index} {...member} />
                  ))}
                </div>
              </div>

              {/* Special Events */}
              <div className="rounded-3xl border border-purple-100 bg-white p-5 shadow-sm shadow-purple-50">
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="h-5 w-5 text-purple-600" />
                  <h3 className="font-extrabold text-slate-950">Événements à venir</h3>
                </div>

                <div className="space-y-2">
                  {specialEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>

                <button className="mt-4 w-full rounded-2xl bg-purple-50 px-4 py-2.5 text-sm font-extrabold text-purple-600 transition hover:bg-purple-100">
                  Voir calendrier
                </button>
              </div>

              {/* Quick Notifications */}
              <div className="rounded-3xl border border-purple-100 bg-white p-5 shadow-sm shadow-purple-50">
                <div className="flex items-center gap-2 mb-4">
                  <Bell className="h-5 w-5 text-purple-600" />
                  <h3 className="font-extrabold text-slate-950">Notifications</h3>
                </div>

                <div className="space-y-3">
                  {notifications.slice(0, 3).map((notif, index) => {
                    const Icon = notif.icon;
                    return (
                      <div key={index} className={`flex gap-3 p-2 rounded-xl ${!notif.read ? "bg-purple-50" : ""}`}>
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100">
                          <Icon className="h-4 w-4 text-purple-600" />
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm ${!notif.read ? "font-bold" : ""} text-slate-700`}>{notif.title}</p>
                          <p className="text-xs text-slate-400">{notif.time}</p>
                        </div>
                        {!notif.read && <div className="h-2 w-2 rounded-full bg-purple-600 mt-2" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}