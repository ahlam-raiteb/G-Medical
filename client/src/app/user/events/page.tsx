"use client";

import { useState } from "react";
import {
  Calendar,
  CalendarDays,
  Clock,
  Users,
  MessageCircle,
  Plus,
  Search,
  Bell,
  Home,
  Activity,
  Award,
  AlertTriangle,
  UserCheck,
  LogIn,
  LogOut,
  Sun,
  ChevronRight,
  Filter,
  MapPin,
  User,
  ThumbsUp,
  MessageSquare,
  Lightbulb,
  Send,
  X,
  CheckCircle2,
  Eye,
  Star,
  TrendingUp,
  PartyPopper,
  Gift,
  Heart,
  Flower2,
  Syringe,
  Pill,
  Package,
  History,
  MoreVertical,
  Reply,
  Copy,
  Bookmark,
  Pin,
  Archive,
} from "lucide-react";
import { SidebarUser } from "@/compenents/sidebarUser/page";



// Types
interface EventSuggestion {
  id: number;
  authorId: number;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  title: string;
  description: string;
  createdAt: string;
  likes: number;
  likedBy: number[];
  comments: EventComment[];
  status: "pending" | "approved" | "rejected" | "under_review";
}

interface EventComment {
  id: number;
  authorId: number;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
  likes: number;
}

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  organizer: string;
  organizerRole: string;
  organizerAvatar: string;
  category: "meeting" | "training" | "social" | "medical" | "emergency";
  priority: "high" | "medium" | "low";
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  participants: number;
  maxParticipants?: number;
  image?: string;
  suggestions: EventSuggestion[];
  myIdeaSubmitted?: boolean;
}

// Mock data for staff
const staffInfo = {
  name: "Inf. Samira Belkacem",
  role: "Infirmière",
  department: "Soins Infirmiers",
  avatar: "SB",
  status: "En service",
  todayHours: "7h - 15h",
  shift: "Matin",
  experience: "5 ans",
  id: 1,
};

const shiftSchedule = {
  date: new Date().toLocaleDateString("fr-FR", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
  startTime: "07:00",
  endTime: "15:00",
  totalHours: "8h",
  breakTime: "12:00 - 13:00",
  currentStatus: "En service",
};

const presenceLog = {
  checkIn: "07:00",
  checkOut: null,
  late: false,
  overtime: false,
};

// Mock events data with suggestions
const initialEvents: Event[] = [
  {
    id: 1,
    title: "Staff Meeting Hebdomadaire",
    description: "Réunion hebdomadaire pour discuter des cas critiques et des améliorations des protocoles de soins.",
    date: "2025-03-15",
    startTime: "14:00",
    endTime: "15:30",
    location: "Salle de Conférence A",
    organizer: "Dr. Mohamed Amine Alaoui",
    organizerRole: "Médecin Chef",
    organizerAvatar: "MA",
    category: "meeting",
    priority: "high",
    status: "upcoming",
    participants: 12,
    maxParticipants: 20,
    suggestions: [
      {
        id: 1,
        authorId: 2,
        authorName: "Inf. Rachid El Mansouri",
        authorRole: "Infirmier",
        authorAvatar: "RM",
        title: "Amélioration du système de distribution",
        description: "Proposer un nouveau système de distribution des médicaments pour réduire les erreurs",
        createdAt: "2025-03-10T10:30:00",
        likes: 5,
        likedBy: [1, 3],
        comments: [
          {
            id: 1,
            authorId: 1,
            authorName: "Inf. Samira Belkacem",
            authorRole: "Infirmière",
            authorAvatar: "SB",
            content: "Excellente idée! Je propose d'utiliser un code couleur par service",
            createdAt: "2025-03-10T11:00:00",
            likes: 2,
          }
        ],
        status: "under_review",
      },
      {
        id: 2,
        authorId: 3,
        authorName: "Dr. Fatima Zahra Benjelloun",
        authorRole: "Médecin Urgentiste",
        authorAvatar: "FB",
        title: "Protocole d'urgence amélioré",
        description: "Mettre en place un protocole rapide pour les urgences cardiaques",
        createdAt: "2025-03-11T09:15:00",
        likes: 8,
        likedBy: [1, 2, 4],
        comments: [],
        status: "approved",
      }
    ],
    myIdeaSubmitted: false,
  },
  {
    id: 2,
    title: "Formation: Nouveaux Équipements",
    description: "Session de formation sur l'utilisation des nouveaux moniteurs cardiaques",
    date: "2025-03-18",
    startTime: "09:00",
    endTime: "12:00",
    location: "Salle de Formation",
    organizer: "Inf. Samira Belkacem",
    organizerRole: "Infirmière",
    organizerAvatar: "SB",
    category: "training",
    priority: "medium",
    status: "upcoming",
    participants: 8,
    maxParticipants: 15,
    suggestions: [
      {
        id: 3,
        authorId: 4,
        authorName: "Inf. Karim Idrissi",
        authorRole: "Infirmier",
        authorAvatar: "KI",
        title: "Créer un manuel utilisateur",
        description: "Proposer un petit guide pratique à garder près des équipements",
        createdAt: "2025-03-12T14:20:00",
        likes: 3,
        likedBy: [1],
        comments: [],
        status: "pending",
      }
    ],
    myIdeaSubmitted: false,
  },
  {
    id: 3,
    title: "Journée Internationale de la Femme",
    description: "Célébration et reconnaissance du travail des femmes dans le milieu médical",
    date: "2025-03-08",
    startTime: "12:00",
    endTime: "14:00",
    location: "Espace Détente",
    organizer: "Comité Social",
    organizerRole: "Organisation",
    organizerAvatar: "CS",
    category: "social",
    priority: "low",
    status: "completed",
    participants: 25,
    suggestions: [
      {
        id: 4,
        authorId: 5,
        authorName: "Dr. Hassan Bennani",
        authorRole: "Médecin",
        authorAvatar: "HB",
        title: "Cadeaux personnalisés",
        description: "Offrir des petits cadeaux symboliques à toutes les femmes du service",
        createdAt: "2025-03-05T08:00:00",
        likes: 12,
        likedBy: [1, 2, 3, 4, 5],
        comments: [],
        status: "approved",
      }
    ],
    myIdeaSubmitted: true,
  },
  {
    id: 4,
    title: "Campagne de Vaccination",
    description: "Campagne annuelle de vaccination contre la grippe pour le personnel",
    date: "2025-03-20",
    startTime: "08:00",
    endTime: "16:00",
    location: "Centre de Vaccination",
    organizer: "Service Prévention",
    organizerRole: "Coordinateur",
    organizerAvatar: "SP",
    category: "medical",
    priority: "high",
    status: "upcoming",
    participants: 45,
    maxParticipants: 100,
    suggestions: [],
    myIdeaSubmitted: false,
  },
];

// Team members
const teamMembers = [
  { id: 1, name: "Inf. Samira Belkacem", role: "Infirmière", avatar: "SB", isOnline: true },
  { id: 2, name: "Dr. Mohamed Amine Alaoui", role: "Médecin Chef", avatar: "MA", isOnline: true },
  { id: 3, name: "Inf. Rachid El Mansouri", role: "Infirmier", avatar: "RM", isOnline: true },
  { id: 4, name: "Dr. Fatima Zahra Benjelloun", role: "Médecin Urgentiste", avatar: "FB", isOnline: false },
  { id: 5, name: "Inf. Karim Idrissi", role: "Infirmier", avatar: "KI", isOnline: false },
  { id: 6, name: "Dr. Hassan Bennani", role: "Médecin", avatar: "HB", isOnline: true },
];

function StatCard({ title, value, subtitle, icon: Icon, accent, bg }: any) {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm shadow-indigo-50 transition hover:-translate-y-1 hover:shadow-lg">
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

// Suggestion Card Component
function SuggestionCard({ 
  suggestion, 
  isOwner, 
  onLike, 
  onAddComment, 
  onStatusChange,
  currentUserId 
}: { 
  suggestion: EventSuggestion; 
  isOwner: boolean; 
  onLike: () => void; 
  onAddComment: (content: string) => void;
  onStatusChange?: (status: EventSuggestion["status"]) => void;
  currentUserId: number;
}) {
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [showActions, setShowActions] = useState(false);
  const isLiked = suggestion.likedBy.includes(currentUserId);

  const getStatusColor = (status: string) => {
    switch(status) {
      case "approved": return "bg-green-100 text-green-700";
      case "rejected": return "bg-red-100 text-red-700";
      case "under_review": return "bg-amber-100 text-amber-700";
      default: return "bg-slate-100 text-slate-600";
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case "approved": return "✓ Approuvée";
      case "rejected": return "✗ Refusée";
      case "under_review": return "En révision";
      default: return "En attente";
    }
  };

  return (
    <div className="bg-white rounded-xl border border-indigo-100 p-4 mb-3 hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-sm font-bold text-white">
            {suggestion.authorAvatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-extrabold text-slate-950">{suggestion.authorName}</p>
              <span className="text-[10px] text-slate-400">{suggestion.authorRole}</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Proposé le {new Date(suggestion.createdAt).toLocaleDateString("fr-FR")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${getStatusColor(suggestion.status)}`}>
            {getStatusText(suggestion.status)}
          </span>
          {isOwner && onStatusChange && (
            <div className="relative">
              <button onClick={() => setShowActions(!showActions)} className="p-1 hover:bg-indigo-50 rounded">
                <MoreVertical className="h-4 w-4 text-slate-400" />
              </button>
              {showActions && (
                <div className="absolute right-0 top-6 z-10 bg-white rounded-lg shadow-lg border border-indigo-100 p-1 min-w-[130px]">
                  <button onClick={() => { onStatusChange("approved"); setShowActions(false); }} className="flex items-center gap-2 w-full px-2 py-1 text-xs hover:bg-green-50 rounded text-green-700">
                    <CheckCircle2 className="h-3 w-3" /> Approuver
                  </button>
                  <button onClick={() => { onStatusChange("under_review"); setShowActions(false); }} className="flex items-center gap-2 w-full px-2 py-1 text-xs hover:bg-amber-50 rounded text-amber-700">
                    <Eye className="h-3 w-3" /> Mettre en révision
                  </button>
                  <button onClick={() => { onStatusChange("rejected"); setShowActions(false); }} className="flex items-center gap-2 w-full px-2 py-1 text-xs hover:bg-red-50 rounded text-red-700">
                    <X className="h-3 w-3" /> Refuser
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 ml-12">
        <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-amber-500" />
          {suggestion.title}
        </h4>
        <p className="text-xs text-slate-600 mt-1">{suggestion.description}</p>
        
        <div className="flex items-center gap-4 mt-3">
          <button 
            onClick={onLike}
            className={`flex items-center gap-1 text-xs transition ${isLiked ? "text-indigo-600" : "text-slate-500 hover:text-indigo-600"}`}
          >
            <ThumbsUp className={`h-3.5 w-3.5 ${isLiked ? "fill-indigo-600" : ""}`} />
            <span>{suggestion.likes}</span>
          </button>
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600 transition"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{suggestion.comments.length} commentaire{suggestion.comments.length !== 1 ? 's' : ''}</span>
          </button>
        </div>

        {showComments && (
          <div className="mt-3 pl-4 border-l-2 border-indigo-200">
            {suggestion.comments.map((comment) => (
              <div key={comment.id} className="mb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-indigo-500 text-[10px] font-bold text-white">
                    {comment.authorAvatar}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">{comment.authorName}</p>
                    <p className="text-[9px] text-slate-400">{comment.authorRole}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-1 ml-8">{comment.content}</p>
              </div>
            ))}
            
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Ajouter un commentaire..."
                className="flex-1 rounded-lg border border-indigo-100 px-2 py-1.5 text-xs outline-none focus:border-indigo-500"
              />
              <button
                onClick={() => {
                  if (newComment.trim()) {
                    onAddComment(newComment);
                    setNewComment("");
                  }
                }}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
              >
                <Send className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Event Card Component
function EventCard({ 
  event, 
  onViewDetails, 
  onProposeIdea,
  currentUserId 
}: { 
  event: Event; 
  onViewDetails: () => void; 
  onProposeIdea: () => void;
  currentUserId: number;
}) {
  const getCategoryColor = (category: string) => {
    switch(category) {
      case "meeting": return "bg-blue-100 text-blue-700";
      case "training": return "bg-purple-100 text-purple-700";
      case "social": return "bg-pink-100 text-pink-700";
      case "medical": return "bg-green-100 text-green-700";
      case "emergency": return "bg-red-100 text-red-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case "high": return "text-red-600 bg-red-50";
      case "medium": return "text-amber-600 bg-amber-50";
      case "low": return "text-green-600 bg-green-50";
      default: return "text-slate-600 bg-slate-50";
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "upcoming": return <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-600">À venir</span>;
      case "ongoing": return <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-600">En cours</span>;
      case "completed": return <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">Terminé</span>;
      case "cancelled": return <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-600">Annulé</span>;
      default: return null;
    }
  };

  return (
    <div className="rounded-2xl border border-indigo-100 bg-white shadow-sm hover:shadow-md transition-all cursor-pointer" onClick={onViewDetails}>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${getCategoryColor(event.category)}`}>
              {event.category === "meeting" ? "Réunion" : 
               event.category === "training" ? "Formation" :
               event.category === "social" ? "Social" :
               event.category === "medical" ? "Médical" : "Urgence"}
            </div>
            {getStatusBadge(event.status)}
          </div>
          <div className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${getPriorityColor(event.priority)}`}>
            {event.priority === "high" ? "Haute priorité" : 
             event.priority === "medium" ? "Priorité moyenne" : "Basse priorité"}
          </div>
        </div>

        <h3 className="text-base font-extrabold text-slate-950 mt-2">{event.title}</h3>
        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{event.description}</p>

        <div className="mt-3 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            <span>{new Date(event.date).toLocaleDateString("fr-FR", { weekday: 'long', day: 'numeric', month: 'long' })}</span>
            <Clock className="h-3.5 w-3.5 ml-2" />
            <span>{event.startTime} - {event.endTime}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5" />
            <span>{event.location}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <User className="h-3.5 w-3.5" />
            <span>Organisé par {event.organizer}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Users className="h-3.5 w-3.5" />
            <span>{event.participants} participant{event.participants !== 1 ? 's' : ''}</span>
            {event.maxParticipants && ` / ${event.maxParticipants} max`}
          </div>
        </div>

        {event.suggestions.length > 0 && (
          <div className="mt-3 pt-3 border-t border-indigo-50">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-[10px] font-semibold text-slate-600">
                {event.suggestions.length} idée{event.suggestions.length !== 1 ? 's' : ''} proposée{event.suggestions.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        )}

        <div className="mt-3 flex gap-2">
          {!event.myIdeaSubmitted && event.status === "upcoming" && (
            <button 
              onClick={(e) => { e.stopPropagation(); onProposeIdea(); }}
              className="flex-1 flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-bold text-white hover:scale-[1.02] transition"
            >
              <Lightbulb className="h-3 w-3" />
              Proposer une idée
            </button>
          )}
          <button 
            onClick={(e) => { e.stopPropagation(); onViewDetails(); }}
            className="flex-1 flex items-center justify-center gap-1 rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50 transition"
          >
            Voir détails
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Modal for proposing idea
function ProposeIdeaModal({ 
  eventTitle, 
  onClose, 
  onSubmit 
}: { 
  eventTitle: string; 
  onClose: () => void; 
  onSubmit: (title: string, description: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 mx-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <h3 className="text-lg font-extrabold text-slate-950">Proposer une idée</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mb-4">Pour: <span className="font-bold text-indigo-600">{eventTitle}</span></p>
        
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Titre de l'idée</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Amélioration du processus..."
              className="w-full rounded-lg border border-indigo-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez votre idée en détail..."
              rows={4}
              className="w-full rounded-lg border border-indigo-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              onClick={() => {
                if (title.trim() && description.trim()) {
                  onSubmit(title, description);
                }
              }}
              className="flex-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-bold text-white hover:scale-[1.02] transition"
            >
              Proposer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Modal for event details
function EventDetailsModal({ 
  event, 
  onClose, 
  onLikeSuggestion, 
  onAddComment,
  onProposeIdea,
  onStatusChange,
  currentUserId 
}: { 
  event: Event; 
  onClose: () => void; 
  onLikeSuggestion: (suggestionId: number) => void;
  onAddComment: (suggestionId: number, content: string) => void;
  onProposeIdea: () => void;
  onStatusChange?: (suggestionId: number, status: EventSuggestion["status"]) => void;
  currentUserId: number;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto m-4">
        <div className="sticky top-0 bg-white border-b border-indigo-100 p-4 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-950">{event.title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-6">
          {/* Event Info */}
          <div className="bg-indigo-50 rounded-xl p-4 mb-6">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] text-slate-500">Date</p>
                <p className="text-sm font-semibold text-slate-700">
                  {new Date(event.date).toLocaleDateString("fr-FR", { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Horaire</p>
                <p className="text-sm font-semibold text-slate-700">{event.startTime} - {event.endTime}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Lieu</p>
                <p className="text-sm font-semibold text-slate-700">{event.location}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Organisateur</p>
                <p className="text-sm font-semibold text-slate-700">{event.organizer}</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-indigo-200">
              <p className="text-xs text-slate-600">{event.description}</p>
            </div>
          </div>

          {/* Suggestions Section */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              <h4 className="font-extrabold text-slate-950">Idées proposées</h4>
              <span className="text-xs text-slate-400">({event.suggestions.length})</span>
            </div>
            {!event.myIdeaSubmitted && event.status === "upcoming" && (
              <button
                onClick={onProposeIdea}
                className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus className="h-3 w-3" />
                Proposer une idée
              </button>
            )}
          </div>

          {event.suggestions.length === 0 ? (
            <div className="text-center py-8 bg-slate-50 rounded-xl">
              <Lightbulb className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">Aucune idée proposée pour le moment</p>
              <p className="text-xs text-slate-400">Soyez le premier à proposer une idée !</p>
            </div>
          ) : (
            <div className="space-y-3">
              {event.suggestions.map((suggestion) => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  isOwner={suggestion.authorId === currentUserId}
                  onLike={() => onLikeSuggestion(suggestion.id)}
                  onAddComment={(content) => onAddComment(suggestion.id, content)}
                  onStatusChange={onStatusChange ? (status) => onStatusChange(suggestion.id, status) : undefined}
                  currentUserId={currentUserId}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EventsPage() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [checkInTime, setCheckInTime] = useState<string | null>(presenceLog.checkIn);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(presenceLog.checkOut);
  const [showCheckIn, setShowCheckIn] = useState(!presenceLog.checkIn);
  const [activeTab, setActiveTab] = useState("events");
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showProposeModal, setShowProposeModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = ["all", "meeting", "training", "social", "medical", "emergency"];
  const statuses = ["all", "upcoming", "ongoing", "completed"];

  const filteredEvents = events.filter(event => {
    const matchesCategory = filterCategory === "all" || event.category === filterCategory;
    const matchesStatus = filterStatus === "all" || event.status === filterStatus;
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          event.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const upcomingEvents = events.filter(e => e.status === "upcoming").length;
  const totalIdeas = events.reduce((sum, e) => sum + e.suggestions.length, 0);
  const myIdeas = events.filter(e => e.myIdeaSubmitted).length;

  const handleProposeIdea = (eventId: number, title: string, description: string) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    const newSuggestion: EventSuggestion = {
      id: Date.now(),
      authorId: staffInfo.id,
      authorName: staffInfo.name,
      authorRole: staffInfo.role,
      authorAvatar: staffInfo.avatar,
      title: title,
      description: description,
      createdAt: new Date().toISOString(),
      likes: 0,
      likedBy: [],
      comments: [],
      status: "pending",
    };

    const updatedEvents = events.map(e => {
      if (e.id === eventId) {
        return {
          ...e,
          suggestions: [newSuggestion, ...e.suggestions],
          myIdeaSubmitted: true,
        };
      }
      return e;
    });

    setEvents(updatedEvents);
    setShowProposeModal(false);
    if (selectedEvent?.id === eventId) {
      setSelectedEvent(updatedEvents.find(e => e.id === eventId) || null);
    }
  };

  const handleLikeSuggestion = (eventId: number, suggestionId: number) => {
    const updatedEvents = events.map(event => {
      if (event.id === eventId) {
        return {
          ...event,
          suggestions: event.suggestions.map(suggestion => {
            if (suggestion.id === suggestionId) {
              const isLiked = suggestion.likedBy.includes(staffInfo.id);
              return {
                ...suggestion,
                likes: isLiked ? suggestion.likes - 1 : suggestion.likes + 1,
                likedBy: isLiked 
                  ? suggestion.likedBy.filter(id => id !== staffInfo.id)
                  : [...suggestion.likedBy, staffInfo.id],
              };
            }
            return suggestion;
          }),
        };
      }
      return event;
    });
    setEvents(updatedEvents);
    if (selectedEvent?.id === eventId) {
      setSelectedEvent(updatedEvents.find(e => e.id === eventId) || null);
    }
  };

  const handleAddComment = (eventId: number, suggestionId: number, content: string) => {
    const newComment: EventComment = {
      id: Date.now(),
      authorId: staffInfo.id,
      authorName: staffInfo.name,
      authorRole: staffInfo.role,
      authorAvatar: staffInfo.avatar,
      content: content,
      createdAt: new Date().toISOString(),
      likes: 0,
    };

    const updatedEvents = events.map(event => {
      if (event.id === eventId) {
        return {
          ...event,
          suggestions: event.suggestions.map(suggestion => {
            if (suggestion.id === suggestionId) {
              return {
                ...suggestion,
                comments: [...suggestion.comments, newComment],
              };
            }
            return suggestion;
          }),
        };
      }
      return event;
    });
    setEvents(updatedEvents);
    if (selectedEvent?.id === eventId) {
      setSelectedEvent(updatedEvents.find(e => e.id === eventId) || null);
    }
  };

  const handleStatusChange = (eventId: number, suggestionId: number, status: EventSuggestion["status"]) => {
    const updatedEvents = events.map(event => {
      if (event.id === eventId) {
        return {
          ...event,
          suggestions: event.suggestions.map(suggestion => {
            if (suggestion.id === suggestionId) {
              return { ...suggestion, status };
            }
            return suggestion;
          }),
        };
      }
      return event;
    });
    setEvents(updatedEvents);
    if (selectedEvent?.id === eventId) {
      setSelectedEvent(updatedEvents.find(e => e.id === eventId) || null);
    }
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

  const onlineCount = teamMembers.filter(m => m.isOnline).length;

  // Stats for sidebar
  const sidebarStats = {
    lowStock: 3,
    totalThisWeek: 63,
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="flex min-h-screen">
        {/* SidebarUser Component */}
        <SidebarUser
          staffInfo={staffInfo}
          shiftSchedule={shiftSchedule}
          checkInTime={checkInTime}
          checkOutTime={checkOutTime}
          showCheckIn={showCheckIn}
          onCheckIn={handleCheckIn}
          onCheckOut={handleCheckOut}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          stats={sidebarStats}
        />

        {/* Main Content */}
        <main className="flex-1">
          {/* Header */}
          <header className="bg-white border-b border-indigo-100 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="mb-1 inline-flex rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-extrabold text-indigo-600">
                  {shiftSchedule.date}
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-950">
                  Événements et Idées
                </h2>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-bold text-green-600">{onlineCount} en ligne</span>
                </div>
                <button className="relative rounded-lg p-2 text-slate-600 hover:bg-indigo-50 transition">
                  <Bell className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-3 border-l border-indigo-100 pl-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-sm font-bold text-white">
                    {staffInfo.avatar}
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-extrabold text-slate-950">{staffInfo.name}</p>
                    <p className="text-[10px] text-green-600 font-bold">● En ligne</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Stats Cards */}
          <div className="p-6 pb-0">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-4 mb-6">
              <StatCard
                title="Événements à venir"
                value={upcomingEvents}
                subtitle="Cette semaine"
                icon={Calendar}
                accent="text-indigo-600"
                bg="bg-indigo-50"
              />
              <StatCard
                title="Idées proposées"
                value={totalIdeas}
                subtitle="Par l'équipe"
                icon={Lightbulb}
                accent="text-amber-600"
                bg="bg-amber-50"
              />
              <StatCard
                title="Mes idées"
                value={myIdeas}
                subtitle="Proposées par vous"
                icon={Star}
                accent="text-emerald-600"
                bg="bg-emerald-50"
              />
              <StatCard
                title="Participants"
                value="45"
                subtitle="Total cette semaine"
                icon={Users}
                accent="text-purple-600"
                bg="bg-purple-50"
              />
            </div>
          </div>

          {/* Filters and Search */}
          <div className="px-6 pb-4">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-semibold text-slate-500">Filtrer par:</span>
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="text-xs rounded-lg border border-indigo-200 px-2 py-1.5 bg-white outline-none focus:border-indigo-500"
                >
                  <option value="all">Toutes catégories</option>
                  <option value="meeting">Réunions</option>
                  <option value="training">Formations</option>
                  <option value="social">Sociaux</option>
                  <option value="medical">Médicaux</option>
                  <option value="emergency">Urgences</option>
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="text-xs rounded-lg border border-indigo-200 px-2 py-1.5 bg-white outline-none focus:border-indigo-500"
                >
                  <option value="all">Tous statuts</option>
                  <option value="upcoming">À venir</option>
                  <option value="ongoing">En cours</option>
                  <option value="completed">Terminés</option>
                </select>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un événement..."
                  className="rounded-lg border border-indigo-100 pl-9 pr-3 py-1.5 text-xs outline-none focus:border-indigo-500 w-64"
                />
              </div>
            </div>
          </div>

          {/* Events Grid */}
          <div className="p-6 pt-2">
            {filteredEvents.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-indigo-100">
                <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">Aucun événement trouvé</p>
                <p className="text-xs text-slate-400">Essayez de modifier les filtres</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onViewDetails={() => setSelectedEvent(event)}
                    onProposeIdea={() => {
                      setSelectedEvent(event);
                      setShowProposeModal(true);
                    }}
                    currentUserId={staffInfo.id}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && !showProposeModal && (
        <EventDetailsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onLikeSuggestion={(suggestionId) => handleLikeSuggestion(selectedEvent.id, suggestionId)}
          onAddComment={(suggestionId, content) => handleAddComment(selectedEvent.id, suggestionId, content)}
          onProposeIdea={() => setShowProposeModal(true)}
          onStatusChange={(suggestionId, status) => handleStatusChange(selectedEvent.id, suggestionId, status)}
          currentUserId={staffInfo.id}
        />
      )}

      {/* Propose Idea Modal */}
      {showProposeModal && selectedEvent && (
        <ProposeIdeaModal
          eventTitle={selectedEvent.title}
          onClose={() => {
            setShowProposeModal(false);
            setSelectedEvent(null);
          }}
          onSubmit={(title, description) => handleProposeIdea(selectedEvent.id, title, description)}
        />
      )}
    </div>
  );
}