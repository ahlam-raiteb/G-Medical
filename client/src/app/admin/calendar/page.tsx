"use client";

import { useState } from "react";

import {
  CalendarDays,
  Search,
  Bell,
  Plus,
  Edit,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
  Heart,
  Globe,
  Flag,
  Sparkles,
  Gift,
  Star,
  Flower2,
  Shield,
  Droplet,
  Brain,
  Filter,
  Download,
  Eye,
  Calendar,
  CheckCircle,
  AlertCircle,
  Info,
  Crown,
  Moon,
  Sun,
  HandHeart,
  PartyPopper,
} from "lucide-react";
import Sidebar from "@/compenents/Sidebar/page";

// Event type definition
interface SpecialEvent {
  id: string;
  title: string;
  type: string;
  category: string;
  description: string;
  date: string;
  location: string;
  organizer: string;
  targetAudience: string;
  status: string;
  priority: string;
  activities: string[];
  color: string;
  year: number;
}

const initialEvents: SpecialEvent[] = [
  {
    id: "1",
    title: "Journée Internationale de la Femme",
    type: "Journée Mondiale",
    category: "Social",
    description: "Célébration des droits des femmes et organisation de campagnes de dépistage gratuites",
    date: "2025-03-08",
    location: "Tout l'établissement",
    organizer: "Direction Médicale",
    targetAudience: "Toutes les femmes du personnel et patientes",
    status: "À venir",
    priority: "Haute",
    activities: ["Dépistage gratuit du cancer du sein", "Conférence sur la santé de la femme", "Atelier bien-être"],
    color: "bg-pink-100 border-pink-200 text-pink-700",
    year: 2025,
  },
  {
    id: "2",
    title: "Fête des Mères",
    type: "Fête Religieuse",
    category: "Social",
    description: "Célébration spéciale pour toutes les mères du personnel et patientes",
    date: "2025-03-21",
    location: "Hall principal et maternité",
    organizer: "Comité Social",
    targetAudience: "Mères patientes et personnel féminin",
    status: "À venir",
    priority: "Haute",
    activities: ["Distribution de cadeaux", "Carte de vœux personnalisées", "Goûter spécial"],
    color: "bg-rose-100 border-rose-200 text-rose-700",
    year: 2025,
  },
  {
    id: "3",
    title: "Journée Mondiale de la Santé",
    type: "Journée Santé",
    category: "Santé",
    description: "Campagne de sensibilisation sur la santé universelle",
    date: "2025-04-07",
    location: "Espace événementiel",
    organizer: "OMS / Ministère de la Santé",
    targetAudience: "Public général",
    status: "À venir",
    priority: "Haute",
    activities: ["Consultations gratuites", "Ateliers éducatifs", "Distribution de brochures"],
    color: "bg-green-100 border-green-200 text-green-700",
    year: 2025,
  },
  {
    id: "4",
    title: "Journée Mondiale sans Tabac",
    type: "Journée Santé",
    category: "Santé",
    description: "Campagne de sensibilisation contre le tabagisme",
    date: "2025-05-31",
    location: "Hall principal",
    organizer: "Service de Pneumologie",
    targetAudience: "Personnel, patients, visiteurs",
    status: "À venir",
    priority: "Normale",
    activities: ["Consultations de sevrage tabagique", "Exposition sur les dangers du tabac", "Témoignages"],
    color: "bg-blue-100 border-blue-200 text-blue-700",
    year: 2025,
  },
  {
    id: "5",
    title: "Journée Mondiale du Don de Sang",
    type: "Campagne Sensibilisation",
    category: "Santé",
    description: "Campagne de sensibilisation et collecte de sang",
    date: "2025-06-14",
    location: "Salle de conférence",
    organizer: "Centre de Transfusion Sanguine",
    targetAudience: "Personnel, patients, public",
    status: "À venir",
    priority: "Haute",
    activities: ["Collecte de sang mobile", "Examens gratuits", "Certificats pour les donneurs"],
    color: "bg-red-100 border-red-200 text-red-700",
    year: 2025,
  },
  {
    id: "6",
    title: "Journée Mondiale de la Santé Mentale",
    type: "Journée Santé",
    category: "Santé",
    description: "Sensibilisation à la santé mentale",
    date: "2025-10-10",
    location: "Salle polyvalente",
    organizer: "Service de Psychiatrie",
    targetAudience: "Personnel et patients",
    status: "À venir",
    priority: "Haute",
    activities: ["Conférences", "Ateliers de gestion du stress", "Méditation guidée"],
    color: "bg-purple-100 border-purple-200 text-purple-700",
    year: 2025,
  },

  {
    id: "7",
    title: "Journée contre la Violence Faite aux Femmes",
    type: "Campagne Sensibilisation",
    category: "Social",
    description: "Campagne de sensibilisation",
    date: "2025-11-25",
    location: "Hall principal",
    organizer: "Comité Éthique",
    targetAudience: "Toutes les femmes",
    status: "À venir",
    priority: "Haute",
    activities: ["Conférence débat", "Numéro vert d'aide", "Distribution de rubans blancs"],
    color: "bg-orange-100 border-orange-200 text-orange-700",
    year: 2025,
  },

  {
    id: "8",
    title: "Journée Mondiale de Lutte contre le SIDA",
    type: "Journée Santé",
    category: "Santé",
    description: "Campagne de sensibilisation et dépistage",
    date: "2025-12-01",
    location: "Espace événementiel",
    organizer: "Service des Maladies Infectieuses",
    targetAudience: "Public général",
    status: "À venir",
    priority: "Haute",
    activities: ["Dépistage gratuit", "Distribution de préservatifs", "Conférence éducative"],
    color: "bg-red-100 border-red-200 text-red-700",
    year: 2025,
  },

];

function StatCard({ title, value, subtitle, icon: Icon, accent, bg }: any) {
  return (
    <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-100/70">
      <div className="flex items-center justify-between gap-4">
        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${bg}`}>
          <Icon className={`h-7 w-7 ${accent}`} />
        </div>
        <div className="h-10 w-20 rounded-full bg-gradient-to-r from-pink-100 via-fuchsia-200 to-pink-500 opacity-60" />
      </div>
      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-500">{title}</p>
        <h3 className={`mt-1 text-3xl font-extrabold ${accent}`}>{value}</h3>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function EventCard({ event, onEdit, onDelete }: any) {
  const getIcon = (type: string) => {
    const icons: Record<string, any> = {
      "Journée Mondiale": Globe,
      "Journée Santé": Heart,
      "Campagne Sensibilisation": Shield,
      "Événement Social": Users,
    };
    const Icon = icons[type] || CalendarDays;
    return <Icon className="h-5 w-5" />;
  };

  return (
    <div className={`rounded-2xl border p-4 transition hover:shadow-md ${event.color}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {getIcon(event.type)}
          <span className="text-xs font-bold px-2 py-1 rounded-full bg-white/50">{event.type}</span>
        </div>
        <div className="flex gap-1">
          <button onClick={() => onEdit(event)} className="rounded-lg p-1 hover:bg-white/50 transition">
            <Edit className="h-4 w-4" />
          </button>
          <button onClick={() => onDelete(event)} className="rounded-lg p-1 hover:bg-white/50 transition">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      <h3 className="font-extrabold text-slate-950 mb-2">{event.title}</h3>
      
      <div className="space-y-1 text-sm">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          <span>{new Date(event.date).toLocaleDateString("fr-FR")}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <span className="truncate">{event.location}</span>
        </div>
      </div>
      
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {event.priority === "Haute" && <AlertCircle className="h-4 w-4 text-red-500" />}
          {event.priority === "Normale" && <Info className="h-4 w-4 text-blue-500" />}
          <span className="text-xs font-semibold">{event.priority}</span>
        </div>
        <span className="text-xs font-bold px-2 py-1 rounded-full bg-white/50">
          {event.status}
        </span>
      </div>
    </div>
  );
}

export default function CalendarPage() {
  const [events, setEvents] = useState<SpecialEvent[]>(initialEvents);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SpecialEvent | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Filter events
  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "all" || event.type === selectedType;
    const matchesStatus = selectedStatus === "all" || event.status === selectedStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Group events by month
  const groupedEvents = filteredEvents.reduce((acc, event) => {
    const month = new Date(event.date).toLocaleDateString("fr-FR", { month: 'long', year: 'numeric' });
    if (!acc[month]) {
      acc[month] = [];
    }
    acc[month].push(event);
    return acc;
  }, {} as Record<string, SpecialEvent[]>);

  const stats = {
    total: events.length,
    upcoming: events.filter(e => e.status === "À venir").length,
    completed: events.filter(e => e.status === "Terminé").length,
  };

  const handleAddEvent = () => {
    setSelectedEvent(null);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleEditEvent = (event: SpecialEvent) => {
    setSelectedEvent(event);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDeleteEvent = (event: SpecialEvent) => {
    setSelectedEvent(event);
    setIsDeleteModalOpen(true);
  };

  const handleSaveEvent = (eventData: SpecialEvent) => {
    if (isEditing && selectedEvent) {
      setEvents(events.map(e => e.id === eventData.id ? eventData : e));
    } else {
      setEvents([...events, { ...eventData, id: Date.now().toString() }]);
    }
    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (selectedEvent) {
      setEvents(events.filter(e => e.id !== selectedEvent.id));
      setIsDeleteModalOpen(false);
      setSelectedEvent(null);
    }
  };

  const eventTypes = [ "Journée Mondiale", "Journée Santé", "Campagne Sensibilisation", "Événement Social"];
  const statuses = ["À venir", "Terminé"];

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <div className="flex min-h-screen">
        <Sidebar />

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {/* Header */}
          <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-pink-100 px-4 py-2 text-xs font-extrabold text-[#ec008c]">
                Événements Spéciaux & Jours de Sensibilisation
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
                Calendrier des <span className="text-[#ec008c]">événements</span>
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Gérez les fêtes nationales, journées mondiales et campagnes de santé.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-12 min-w-0 items-center gap-3 rounded-2xl border border-pink-100 bg-white px-4 shadow-sm sm:w-96">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  placeholder="Rechercher événement..."
                />
              </div>

              <button className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-100 bg-white text-slate-600 shadow-sm transition hover:text-[#ec008c]">
                <Bell className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#ec008c] text-xs font-bold text-white">
                  3
                </span>
              </button>

              <button
                onClick={handleAddEvent}
                className="flex h-12 items-center gap-2 rounded-2xl bg-[#ec008c] px-5 text-sm font-extrabold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-600"
              >
                <Plus className="h-4 w-4" />
                Nouvel événement
              </button>
            </div>
          </header>

          {/* Stats Cards */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total événements"
              value={stats.total}
              subtitle="Événements planifiés"
              icon={CalendarDays}
              accent="text-[#ec008c]"
              bg="bg-pink-50"
            />
            <StatCard
              title="À venir"
              value={stats.upcoming}
              subtitle="Événements futurs"
              icon={Sparkles}
              accent="text-blue-600"
              bg="bg-blue-50"
            />
            <StatCard
              title="Terminés"
              value={stats.completed}
              subtitle="Événements passés"
              icon={CheckCircle}
              accent="text-emerald-600"
              bg="bg-emerald-50"
            />
            <StatCard
              title="Cette année"
              value="2025"
              subtitle="Année en cours"
              icon={Calendar}
              accent="text-purple-600"
              bg="bg-purple-50"
            />
          </section>

          {/* Filters */}
          <section className="mt-6 flex flex-wrap gap-3">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="rounded-2xl border border-pink-100 bg-white px-4 py-2 text-sm font-semibold text-slate-600 outline-none focus:border-[#ec008c]"
            >
              <option value="all">Tous les types</option>
              {eventTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-2xl border border-pink-100 bg-white px-4 py-2 text-sm font-semibold text-slate-600 outline-none focus:border-[#ec008c]"
            >
              <option value="all">Tous les statuts</option>
              {statuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>

            <button className="flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-pink-50">
              <Filter className="h-4 w-4" />
              Filtres
            </button>
          </section>

          {/* View Mode Toggle */}
          <section className="mt-4 flex justify-end">
            <div className="flex rounded-2xl border border-pink-100 bg-white p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${viewMode === "grid" ? "bg-[#ec008c] text-white" : "text-slate-600 hover:bg-pink-50"}`}
              >
                Grille
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${viewMode === "list" ? "bg-[#ec008c] text-white" : "text-slate-600 hover:bg-pink-50"}`}
              >
                Liste
              </button>
            </div>
          </section>

          {/* Events Display */}
          <section className="mt-6">
            {viewMode === "grid" ? (
              <div className="space-y-8">
                {Object.entries(groupedEvents).map(([month, monthEvents]) => (
                  <div key={month} className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 overflow-hidden">
                    <div className="bg-gradient-to-r from-pink-50 to-white px-6 py-4 border-b border-pink-100">
                      <h3 className="text-xl font-extrabold text-slate-950 capitalize">{month}</h3>
                      <p className="text-sm text-slate-500 mt-1">{monthEvents.length} événement(s)</p>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {monthEvents.map((event) => (
                          <EventCard
                            key={event.id}
                            event={event}
                            onEdit={handleEditEvent}
                            onDelete={handleDeleteEvent}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                {Object.keys(groupedEvents).length === 0 && (
                  <div className="rounded-3xl border border-pink-100 bg-white p-12 text-center">
                    <CalendarDays className="mx-auto h-16 w-16 text-slate-300" />
                    <p className="mt-4 text-lg font-semibold text-slate-500">Aucun événement trouvé</p>
                    <button
                      onClick={handleAddEvent}
                      className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#ec008c] px-6 py-3 font-bold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-600"
                    >
                      <Plus className="h-4 w-4" />
                      Créer un événement
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-pink-50/70 text-slate-500">
                      <tr>
                        <th className="px-5 py-4 text-left font-extrabold">Événement</th>
                        <th className="px-5 py-4 text-left font-extrabold">Type</th>
                        <th className="px-5 py-4 text-left font-extrabold">Date</th>
                        <th className="px-5 py-4 text-left font-extrabold">Lieu</th>
                        <th className="px-5 py-4 text-center font-extrabold">Statut</th>
                        <th className="px-5 py-4 text-center font-extrabold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pink-50">
                      {filteredEvents.map((event) => (
                        <tr key={event.id} className="hover:bg-pink-50/40 transition">
                          <td className="px-5 py-4">
                            <div>
                              <p className="font-extrabold text-slate-950">{event.title}</p>
                              <p className="text-xs text-slate-500 truncate max-w-[200px]">{event.description}</p>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${event.color.split(' ')[0]}`}>
                              {event.type}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-sm text-slate-700">
                              {new Date(event.date).toLocaleDateString("fr-FR")}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-sm text-slate-700">{event.location}</span>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${
                              event.status === "À venir" ? "bg-blue-50 text-blue-700" : "bg-green-50 text-green-700"
                            }`}>
                              {event.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleEditEvent(event)}
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-pink-50 hover:text-[#ec008c]"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteEvent(event)}
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredEvents.length === 0 && (
                  <div className="py-12 text-center">
                    <CalendarDays className="mx-auto h-12 w-12 text-slate-300" />
                    <p className="mt-4 text-slate-500">Aucun événement trouvé</p>
                  </div>
                )}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Simple Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-pink-50 hover:text-[#ec008c]"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-xl font-extrabold text-slate-950 mb-4">
              {isEditing ? "Modifier l'événement" : "Ajouter un événement"}
            </h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Titre"
                className="w-full rounded-2xl border border-pink-100 px-4 py-2"
              />
              <input
                type="date"
                className="w-full rounded-2xl border border-pink-100 px-4 py-2"
              />
              <input
                type="text"
                placeholder="Lieu"
                className="w-full rounded-2xl border border-pink-100 px-4 py-2"
              />
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-full rounded-2xl bg-[#ec008c] px-4 py-2 font-bold text-white"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h2 className="text-xl font-extrabold text-slate-950 mb-4">Confirmer la suppression</h2>
            <p className="text-slate-600 mb-6">
              Êtes-vous sûr de vouloir supprimer cet événement ?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 rounded-2xl border border-pink-100 px-4 py-2 font-bold text-slate-600"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 rounded-2xl bg-red-600 px-4 py-2 font-bold text-white"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}