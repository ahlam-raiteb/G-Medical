"use client";

import { useState } from "react";
import {
  Home,
  Clock,
  CalendarDays,
  Search,
  Bell,
  AlertTriangle,
  Activity,
  Users,
  MessageCircle,
  Award,
  UserCheck,
  LogIn,
  LogOut,
  Send,
  Paperclip,
  Smile,
  X,
  Reply,
  Copy,
  Forward,
  Bookmark,
  Archive,
  Pin,
  CheckCircle2,
  ChevronRight,
  Plus,
  Crown,
  MoreVertical,
  Package,
  History,
  Calendar,
  Sun,
  Pill,
  Syringe,
  Flower2,
} from "lucide-react";
import { SidebarUser } from "@/compenents/sidebarUser/page";

// Import the SidebarUser component


// Types
interface Message {
  id: number;
  sender: string;
  role: string;
  message: string;
  time: string;
  read: boolean;
  avatar: string;
  isOwn?: boolean;
  replyTo?: Message | null;
  isImportant?: boolean;
}

interface Conversation {
  id: number;
  name: string;
  type: "individual" | "group";
  role?: string;
  avatar: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline?: boolean;
  members?: TeamMember[];
  messages: Message[];
}

interface TeamMember {
  id: number;
  name: string;
  role: string;
  avatar: string;
  isOnline: boolean;
  isTyping?: boolean;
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

// Current user
const currentUser = {
  id: 0,
  name: "Inf. Samira Belkacem",
  role: "Infirmière",
  avatar: "SB",
};

// Team members for group chat
const teamMembers: TeamMember[] = [
  { id: 1, name: "Dr. Mohamed Amine Alaoui", role: "Médecin Chef", avatar: "MA", isOnline: true },
  { id: 2, name: "Inf. Rachid El Mansouri", role: "Infirmier", avatar: "RM", isOnline: true },
  { id: 3, name: "Dr. Fatima Zahra Benjelloun", role: "Médecin Urgentiste", avatar: "FB", isOnline: false },
  { id: 4, name: "Inf. Karim Idrissi", role: "Infirmier", avatar: "KI", isOnline: false },
  { id: 5, name: "Dr. Hassan Bennani", role: "Médecin", avatar: "HB", isOnline: true },
  { id: 6, name: "Inf. Nadia Tazi", role: "Infirmière", avatar: "NT", isOnline: true },
  { id: 7, name: "Dr. Yasmine El Fassi", role: "Pédiatre", avatar: "YF", isOnline: false },
];

const initialConversations: Conversation[] = [
  {
    id: 1,
    name: "Équipe Médicale - Unité Soins",
    type: "group",
    avatar: "TEAM",
    lastMessage: "Dr. Alaoui: Réunion à 14h en salle de conférence",
    lastMessageTime: "10:30",
    unreadCount: 3,
    members: teamMembers,
    messages: [
      { 
        id: 1, 
        sender: "Dr. Mohamed Amine Alaoui", 
        role: "Médecin Chef", 
        message: "Bonjour à toute l'équipe ! Comment ça se passe ce matin ?", 
        time: "08:00", 
        read: true, 
        avatar: "MA" 
      },
      { 
        id: 2, 
        sender: "Inf. Samira Belkacem", 
        role: "Infirmière", 
        message: "Bonjour docteur ! Tout va bien, les soins du matin sont presque terminés", 
        time: "08:05", 
        read: true, 
        avatar: "SB", 
        isOwn: true 
      },
      { 
        id: 3, 
        sender: "Inf. Rachid El Mansouri", 
        role: "Infirmier", 
        message: "Le stock de gants en salle B est presque vide, il faut commander", 
        time: "09:15", 
        read: true, 
        avatar: "RM" 
      },
      { 
        id: 4, 
        sender: "Dr. Fatima Zahra Benjelloun", 
        role: "Médecin Urgentiste", 
        message: "⚠️ URGENCE: Préparer la salle pour un patient critique à 14h", 
        time: "09:30", 
        read: false, 
        avatar: "FB",
        isImportant: true 
      },
      { 
        id: 5, 
        sender: "Dr. Mohamed Amine Alaoui", 
        role: "Médecin Chef", 
        message: "Réunion importante à 14h en salle de conférence pour discuter du nouveau protocole", 
        time: "10:30", 
        read: false, 
        avatar: "MA" 
      },
    ],
  },
  {
    id: 2,
    name: "Dr. Mohamed Amine Alaoui",
    type: "individual",
    role: "Médecin Chef",
    avatar: "MA",
    lastMessage: "Pour le patient #4589, augmenter la dose de paracétamol à 1g",
    lastMessageTime: "10:25",
    unreadCount: 2,
    isOnline: true,
    messages: [
      { id: 6, sender: "Dr. Mohamed Amine Alaoui", role: "Médecin Chef", message: "Bonjour Samira, comment allez-vous aujourd'hui?", time: "09:30", read: true, avatar: "MA" },
      { id: 7, sender: "Dr. Mohamed Amine Alaoui", role: "Médecin Chef", message: "Pour le patient #4589, augmenter la dose de paracétamol à 1g", time: "09:32", read: false, avatar: "MA" },
      { id: 8, sender: "Inf. Samira Belkacem", role: "Infirmière", message: "D'accord docteur, je m'en occupe tout de suite", time: "09:35", read: true, avatar: "SB", isOwn: true },
      { id: 9, sender: "Dr. Mohamed Amine Alaoui", role: "Médecin Chef", message: "Merci. Aussi, pouvez-vous vérifier les signes vitaux du patient en A101?", time: "10:25", read: false, avatar: "MA" },
    ],
  },
  {
    id: 3,
    name: "Inf. Rachid El Mansouri",
    type: "individual",
    role: "Infirmier",
    avatar: "RM",
    lastMessage: "Le stock de gants en salle B est presque vide",
    lastMessageTime: "09:15",
    unreadCount: 0,
    isOnline: true,
    messages: [
      { id: 10, sender: "Inf. Rachid El Mansouri", role: "Infirmier", message: "Salut Samira, le stock de gants en salle B est presque vide", time: "09:15", read: true, avatar: "RM" },
      { id: 11, sender: "Inf. Samira Belkacem", role: "Infirmière", message: "Merci de me prévenir, je vais commander", time: "09:18", read: true, avatar: "SB", isOwn: true },
    ],
  },
];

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

// Message Item Component
function MessageItem({ message, onReply, isGroupChat = false }: { message: Message; onReply: (msg: Message) => void; isGroupChat?: boolean }) {
  const [showActions, setShowActions] = useState(false);
  const isOwn = message.isOwn || message.sender === currentUser.name;
  
  return (
    <div className={`flex gap-3 p-3 rounded-xl transition group ${!message.read && !isOwn ? "bg-indigo-50" : "hover:bg-indigo-50/30"} ${isOwn ? "flex-row-reverse" : ""}`}>
      {!isOwn && (
        <div className="relative">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-sm font-bold text-white">
            {message.avatar}
          </div>
          {message.isImportant && (
            <div className="absolute -top-1 -right-1">
              <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />
            </div>
          )}
        </div>
      )}
      <div className={`flex-1 ${isOwn ? "text-right" : ""}`}>
        <div className="flex items-center justify-between gap-2">
          <div className={`flex items-center gap-2 ${isOwn ? "flex-row-reverse" : ""}`}>
            {isGroupChat && !isOwn && (
              <p className="text-[10px] font-bold text-indigo-600">{message.sender.split(" ").slice(0, 2).join(" ")}</p>
            )}
            <p className={`text-xs ${!message.read && !isOwn ? "font-extrabold text-slate-950" : "text-slate-700"}`}>
              {!isGroupChat && message.sender}
            </p>
            <span className="text-[10px] text-slate-400">{message.time}</span>
            {isOwn && message.read && (
              <CheckCircle2 className="h-3 w-3 text-indigo-500" />
            )}
          </div>
          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              className="opacity-0 group-hover:opacity-100 rounded-lg p-1 hover:bg-indigo-100 transition"
            >
              <MoreVertical className="h-3 w-3 text-slate-400" />
            </button>
            {showActions && (
              <div className="absolute right-0 top-5 z-10 bg-white rounded-lg shadow-lg border border-indigo-100 p-1 min-w-[120px]">
                <button onClick={() => onReply(message)} className="flex items-center gap-2 w-full px-2 py-1 text-xs hover:bg-indigo-50 rounded">
                  <Reply className="h-3 w-3" /> Répondre
                </button>
                <button className="flex items-center gap-2 w-full px-2 py-1 text-xs hover:bg-indigo-50 rounded">
                  <Copy className="h-3 w-3" /> Copier
                </button>
                <button className="flex items-center gap-2 w-full px-2 py-1 text-xs hover:bg-indigo-50 rounded">
                  <Forward className="h-3 w-3" /> Transférer
                </button>
                <button className="flex items-center gap-2 w-full px-2 py-1 text-xs hover:bg-indigo-50 rounded">
                  <Bookmark className="h-3 w-3" /> Épingler
                </button>
              </div>
            )}
          </div>
        </div>
        {isGroupChat && !isOwn && (
          <p className="text-[10px] text-slate-400 mt-0.5">{message.role}</p>
        )}
        <div className={`mt-1 inline-block ${!isOwn ? (message.isImportant ? "bg-red-50 border border-red-200" : "bg-indigo-50") : "bg-indigo-600 text-white"} rounded-xl px-3 py-1.5 max-w-[80%] ${isOwn ? "ml-auto" : ""}`}>
          <p className="text-xs">{message.message}</p>
        </div>
        {message.replyTo && (
          <div className="mt-1 text-[10px] text-slate-400 border-l-2 border-indigo-300 pl-2 ml-2">
            En réponse à: "{message.replyTo.message.substring(0, 50)}..."
          </div>
        )}
      </div>
      {isOwn && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-indigo-700 text-sm font-bold text-white">
          {currentUser.avatar}
        </div>
      )}
      {!message.read && !isOwn && <div className="h-1.5 w-1.5 rounded-full bg-indigo-600 mt-1" />}
    </div>
  );
}

// Conversation List Component
function ConversationList({ 
  conversations, 
  selectedId, 
  onSelectConversation,
  searchQuery,
}: any) {
  const filteredConversations = conversations.filter((conv: Conversation) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-1">
      {filteredConversations.map((conv: Conversation) => (
        <button
          key={conv.id}
          onClick={() => onSelectConversation(conv.id)}
          className={`w-full flex items-center gap-3 p-3 rounded-xl transition ${
            selectedId === conv.id 
              ? "bg-indigo-100" 
              : "hover:bg-indigo-50"
          }`}
        >
          <div className="relative">
            <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white ${
              conv.type === "group" 
                ? "bg-gradient-to-br from-emerald-500 to-teal-600" 
                : "bg-gradient-to-br from-indigo-500 to-indigo-600"
            }`}>
              {conv.type === "group" ? <Users className="h-5 w-5" /> : conv.avatar}
            </div>
            {conv.type === "individual" && conv.isOnline && (
              <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 ring-2 ring-white" />
            )}
          </div>
          <div className="flex-1 text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <p className="text-xs font-extrabold text-slate-950">{conv.name}</p>
                {conv.type === "group" && (
                  <Users className="h-3 w-3 text-emerald-500" />
                )}
              </div>
              <span className="text-[9px] text-slate-400">{conv.lastMessageTime}</span>
            </div>
            {conv.type === "individual" && (
              <p className="text-[10px] text-slate-500">{conv.role}</p>
            )}
            {conv.type === "group" && conv.members && (
              <p className="text-[9px] text-slate-400">{conv.members.length} membres</p>
            )}
            <p className="text-[10px] text-slate-600 mt-0.5 truncate">{conv.lastMessage}</p>
          </div>
          {conv.unreadCount > 0 && (
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[9px] font-bold text-white">
              {conv.unreadCount}
            </div>
          )}
        </button>
      ))}
    </div>
  );
}

// Team Members List Component for Group Chat
function TeamMembersList({ members, onClose }: { members: TeamMember[]; onClose: () => void }) {
  const [showAll, setShowAll] = useState(false);
  const displayedMembers = showAll ? members : members.slice(0, 5);
  
  return (
    <div className="absolute right-0 top-12 w-64 bg-white rounded-xl shadow-lg border border-indigo-100 z-20">
      <div className="p-3 border-b border-indigo-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-indigo-600" />
          <h4 className="text-xs font-extrabold text-slate-950">Membres ({members.length})</h4>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <X className="h-3 w-3" />
        </button>
      </div>
      <div className="p-2 max-h-64 overflow-y-auto">
        {displayedMembers.map((member) => (
          <div key={member.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-indigo-50">
            <div className="relative">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-xs font-bold text-white">
                {member.avatar}
              </div>
              {member.isOnline && (
                <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-500 ring-1 ring-white" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-slate-700">{member.name}</p>
              <p className="text-[9px] text-slate-400">{member.role}</p>
            </div>
            {member.role.includes("Chef") && (
              <Crown className="h-3 w-3 text-amber-500" />
            )}
          </div>
        ))}
        {members.length > 5 && !showAll && (
          <button
            onClick={() => setShowAll(true)}
            className="w-full text-center text-[10px] text-indigo-600 py-2 hover:bg-indigo-50 rounded-lg"
          >
            Voir tous les {members.length} membres
          </button>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [checkInTime, setCheckInTime] = useState<string | null>(presenceLog.checkIn);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(presenceLog.checkOut);
  const [showCheckIn, setShowCheckIn] = useState(!presenceLog.checkIn);
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [selectedConversationId, setSelectedConversationId] = useState<number>(1);
  const [newMessage, setNewMessage] = useState("");
  const [replyToMessage, setReplyToMessage] = useState<Message | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMembers, setShowMembers] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("messages");

  const selectedConversation = conversations.find(c => c.id === selectedConversationId);
  const totalUnread = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
  const isGroupChat = selectedConversation?.type === "group";
  const onlineCount = teamMembers.filter(m => m.isOnline).length;

  const teamOnShift = [
    { name: "Dr. Fatima Zahra Benjelloun", role: "Médecin", shift: "Matin", status: "en ligne", avatar: "FB" },
    { name: "Inf. Rachid El Mansouri", role: "Infirmier", shift: "Matin", status: "en ligne", avatar: "RM" },
    { name: "Dr. Nadia El Fassi", role: "Médecin", shift: "Matin", status: "occupé", avatar: "NF" },
    { name: "Inf. Karim Idrissi", role: "Infirmier", shift: "Matin", status: "absent", avatar: "KI" },
    { name: "Dr. Hassan Bennani", role: "Médecin", shift: "Matin", status: "en ligne", avatar: "HB" },
  ];

  const specialEvents = [
    { id: 1, title: "Journée de la Femme", date: "2025-03-08", icon: Flower2, color: "bg-pink-100 text-pink-600" },
    { id: 2, title: "Campagne de Vaccination", date: "2025-03-10", icon: Syringe, color: "bg-green-100 text-green-600" },
    { id: 3, title: "Staff Meeting", date: "2025-03-08", time: "13:00", icon: Users, color: "bg-blue-100 text-blue-600" },
  ];

  const handleSendMessage = () => {
    if (newMessage.trim() && selectedConversation) {
      const newMsg: Message = {
        id: Date.now(),
        sender: currentUser.name,
        role: currentUser.role,
        message: newMessage,
        time: "À l'instant",
        read: true,
        avatar: currentUser.avatar,
        isOwn: true,
        replyTo: replyToMessage,
      };
      
      const updatedConversations = conversations.map(conv => {
        if (conv.id === selectedConversationId) {
          return {
            ...conv,
            messages: [...conv.messages, newMsg],
            lastMessage: newMessage,
            lastMessageTime: "À l'instant",
          };
        }
        return conv;
      });
      
      setConversations(updatedConversations);
      setNewMessage("");
      setReplyToMessage(null);
      
      setTimeout(() => {
        setTypingUsers(["Dr. Mohamed Amine Alaoui"]);
        setTimeout(() => {
          setTypingUsers([]);
        }, 3000);
      }, 1000);
    }
  };

  const handleReply = (message: Message) => {
    setReplyToMessage(message);
  };

  const handleSelectConversation = (id: number) => {
    setSelectedConversationId(id);
    setShowMembers(false);
    const updatedConversations = conversations.map(conv => {
      if (conv.id === id) {
        return {
          ...conv,
          unreadCount: 0,
          messages: conv.messages.map(msg => ({ ...msg, read: true })),
        };
      }
      return conv;
    });
    setConversations(updatedConversations);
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

  const stats = {
    lowStock: 3,
    totalThisWeek: 63,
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
          stats={stats}
        />

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          {/* Header */}
          <header className="bg-white border-b border-indigo-100 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowSidebar(!showSidebar)}
                  className="lg:hidden rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                >
                  <Users className="h-5 w-5" />
                </button>
                <div>
                  <div className="mb-1 inline-flex rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-extrabold text-indigo-600">
                    {shiftSchedule.date}
                  </div>
                  <h2 className="text-xl font-extrabold tracking-tight text-slate-950">
                    {activeTab === "messages" ? "Messagerie" : activeTab === "team" ? "Équipe Médicale" : activeTab === "events" ? "Événements" : "Tableau de bord"}
                  </h2>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-bold text-green-600">{onlineCount} en ligne</span>
                </div>
                <button className="relative rounded-lg p-2 text-slate-600 hover:bg-indigo-50 transition">
                  <Bell className="h-5 w-5" />
                  {totalUnread > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[9px] font-bold text-white">
                      {totalUnread}
                    </span>
                  )}
                </button>
                <div className="flex items-center gap-3 border-l border-indigo-100 pl-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-sm font-bold text-white">
                    {currentUser.avatar}
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-extrabold text-slate-950">{currentUser.name}</p>
                    <p className="text-[10px] text-green-600 font-bold">● En ligne</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Presence Check Section for Dashboard Tab */}
          {activeTab === "dashboard" && (
            <div className="p-4 md:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 mb-6">
                <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <UserCheck className="h-5 w-5 text-indigo-600" />
                    <h3 className="font-extrabold text-slate-950 text-sm">Pointage présence</h3>
                  </div>
                  <div className="flex gap-3">
                    {showCheckIn ? (
                      <button
                        onClick={handleCheckIn}
                        className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-600 px-3 py-2 text-xs font-extrabold text-white shadow-md"
                      >
                        <LogIn className="h-3 w-3" />
                        Check-in
                      </button>
                    ) : (
                      <div className="flex-1 rounded-xl bg-green-50 p-2 text-center">
                        <p className="text-xs font-bold text-green-600">✓ Pointé à {checkInTime}</p>
                      </div>
                    )}
                    {checkInTime && !checkOutTime && (
                      <button
                        onClick={handleCheckOut}
                        className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-extrabold text-indigo-600"
                      >
                        <LogOut className="h-3 w-3" />
                        Check-out
                      </button>
                    )}
                    {checkOutTime && (
                      <div className="flex-1 rounded-xl bg-slate-50 p-2 text-center">
                        <p className="text-xs font-bold text-slate-600">Départ à {checkOutTime}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm shadow-indigo-50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-indigo-600" />
                      <h3 className="font-extrabold text-slate-950 text-sm">Statut du shift</h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <Sun className="h-3 w-3 text-amber-500" />
                      <span className="text-xs font-bold text-indigo-600">Matin</span>
                    </div>
                  </div>
                  <div className="relative h-1.5 bg-indigo-100 rounded-full mb-3">
                    <div className="absolute h-full w-[60%] bg-gradient-to-r from-indigo-500 to-indigo-500 rounded-full" />
                  </div>
                  <div className="flex justify-between text-xs">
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
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-4 mb-6">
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
                  value={totalUnread}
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
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-indigo-100 bg-white p-4">
                  <h3 className="font-extrabold text-slate-950 text-sm mb-3 flex items-center gap-2">
                    <Package className="h-4 w-4 text-indigo-600" />
                    Stock critique
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 bg-red-50 rounded-lg">
                      <span className="text-xs font-medium">Amoxicilline 500mg</span>
                      <span className="text-xs font-bold text-red-600">Stock: 12</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-amber-50 rounded-lg">
                      <span className="text-xs font-medium">Insuline Rapide</span>
                      <span className="text-xs font-bold text-amber-600">Stock: 28</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-indigo-100 bg-white p-4">
                  <h3 className="font-extrabold text-slate-950 text-sm mb-3 flex items-center gap-2">
                    <History className="h-4 w-4 text-indigo-600" />
                    Activité récente
                  </h3>
                  <div className="space-y-2">
                    <div className="text-xs text-slate-600">• 10:30 - Dr. Alaoui a envoyé un message</div>
                    <div className="text-xs text-slate-600">• 09:30 - Urgence préparée par Dr. Benjelloun</div>
                    <div className="text-xs text-slate-600">• 08:45 - Samira a pointé son arrivée</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Messages Tab - Full Chat Interface */}
          {activeTab === "messages" && (
            <div className="flex-1 flex bg-white">
              {/* Chat Sidebar - Conversations List */}
              <div className={`${showSidebar ? 'w-80' : 'w-0'} border-r border-indigo-100 bg-white flex flex-col transition-all duration-300 overflow-hidden`}>
                <div className="p-4 border-b border-indigo-100">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Rechercher une conversation..."
                      className="w-full rounded-lg border border-indigo-100 pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3">
                  <ConversationList
                    conversations={conversations}
                    selectedId={selectedConversationId}
                    onSelectConversation={handleSelectConversation}
                    searchQuery={searchQuery}
                  />
                </div>

                <div className="p-4 border-t border-indigo-100">
                  <button className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-sm font-bold text-white transition hover:scale-[1.02]">
                    <Users className="h-4 w-4" />
                    Créer un groupe
                  </button>
                </div>
              </div>

              {/* Chat Area */}
              <div className="flex-1 flex flex-col">
                {selectedConversation ? (
                  <>
                    {/* Chat Header */}
                    <div className="flex items-center justify-between p-4 border-b border-indigo-100 bg-white">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setShowSidebar(true)}
                          className="lg:hidden rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                        >
                          <Users className="h-5 w-5" />
                        </button>
                        <div className="relative">
                          <div className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white ${
                            isGroupChat 
                              ? "bg-gradient-to-br from-emerald-500 to-teal-600" 
                              : "bg-gradient-to-br from-indigo-500 to-indigo-600"
                          }`}>
                            {isGroupChat ? <Users className="h-6 w-6" /> : selectedConversation.avatar}
                          </div>
                          {!isGroupChat && selectedConversation.isOnline && (
                            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-green-500 ring-2 ring-white" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-base font-extrabold text-slate-950">{selectedConversation.name}</p>
                            {isGroupChat && (
                              <button
                                onClick={() => setShowMembers(!showMembers)}
                                className="relative"
                              >
                                <Users className="h-4 w-4 text-emerald-500 hover:text-emerald-600" />
                              </button>
                            )}
                          </div>
                          {isGroupChat && selectedConversation.members ? (
                            <div className="flex items-center gap-2">
                              <p className="text-xs text-slate-500">
                                {selectedConversation.members.length} membres • {onlineCount} en ligne
                              </p>
                              <div className="flex -space-x-1">
                                {selectedConversation.members.slice(0, 3).map((member) => (
                                  <div
                                    key={member.id}
                                    className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-indigo-500 text-[8px] font-bold text-white ring-1 ring-white"
                                  >
                                    {member.avatar}
                                  </div>
                                ))}
                                {selectedConversation.members.length > 3 && (
                                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[8px] font-bold text-slate-600 ring-1 ring-white">
                                    +{selectedConversation.members.length - 3}
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs text-slate-500">
                              {selectedConversation.isOnline ? "En ligne" : "Hors ligne"} • {selectedConversation.role}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 transition">
                          <Archive className="h-5 w-5" />
                        </button>
                        <button className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 transition">
                          <Pin className="h-5 w-5" />
                        </button>
                        <button className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 transition">
                          <MoreVertical className="h-5 w-5" />
                        </button>
                      </div>
                      
                      {showMembers && isGroupChat && selectedConversation.members && (
                        <TeamMembersList 
                          members={selectedConversation.members} 
                          onClose={() => setShowMembers(false)} 
                        />
                      )}
                    </div>

                    {/* Messages List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50/30">
                      {selectedConversation.messages.map((msg) => (
                        <MessageItem
                          key={msg.id}
                          message={msg}
                          onReply={handleReply}
                          isGroupChat={isGroupChat}
                        />
                      ))}
                      
                      {typingUsers.length > 0 && (
                        <div className="flex items-center gap-2 p-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-indigo-500 text-xs font-bold text-white">
                            {typingUsers[0].charAt(0)}
                          </div>
                          <div className="bg-indigo-50 rounded-full px-3 py-1.5">
                            <div className="flex gap-1">
                              <span className="text-xs text-indigo-600">{typingUsers[0]} est en train d'écrire</span>
                              <span className="flex gap-0.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Reply Indicator */}
                    {replyToMessage && (
                      <div className="px-4 pt-2">
                        <div className="flex items-center justify-between bg-indigo-50 rounded-lg px-3 py-2">
                          <div className="flex items-center gap-2">
                            <Reply className="h-3.5 w-3.5 text-indigo-600" />
                            <span className="text-xs text-indigo-600">
                              Réponse à: "{replyToMessage.message.substring(0, 60)}..."
                            </span>
                          </div>
                          <button
                            onClick={() => setReplyToMessage(null)}
                            className="text-slate-400 hover:text-slate-600 transition"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Message Input */}
                    <div className="p-4 border-t border-indigo-100 bg-white">
                      <div className="flex gap-2">
                        <button className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 transition">
                          <Paperclip className="h-5 w-5" />
                        </button>
                        <button className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 transition">
                          <Smile className="h-5 w-5" />
                        </button>
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder={isGroupChat ? "Message à l'équipe..." : "Écrire un message..."}
                          className="flex-1 rounded-lg border border-indigo-100 px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        <button
                          onClick={handleSendMessage}
                          className="rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-600 px-5 py-2 text-white transition hover:scale-105 flex items-center gap-2 font-bold"
                        >
                          <Send className="h-4 w-4" />
                          Envoyer
                        </button>
                      </div>
                      {isGroupChat && (
                        <p className="text-[9px] text-slate-400 mt-2 text-center">
                          Ce message sera visible par tous les membres de l'équipe
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <div className="mx-auto h-20 w-20 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
                        <MessageCircle className="h-10 w-10 text-indigo-400" />
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-700">Aucune conversation sélectionnée</h3>
                      <p className="text-sm text-slate-500 mt-1">Choisissez une conversation pour commencer à discuter</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Team Tab */}
          {activeTab === "team" && (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {teamMembers.map((member) => (
                  <div key={member.id} className="rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-lg font-bold text-white">
                          {member.avatar}
                        </div>
                        <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ${member.isOnline ? "bg-green-500" : "bg-slate-400"} ring-2 ring-white`} />
                      </div>
                      <div className="flex-1">
                        <p className="font-extrabold text-slate-950">{member.name}</p>
                        <p className="text-xs text-slate-500">{member.role}</p>
                      </div>
                      <button 
                        onClick={() => {
                          setActiveTab("messages");
                          const conv = conversations.find(c => c.type === "individual" && c.name === member.name);
                          if (conv) handleSelectConversation(conv.id);
                        }}
                        className="rounded-lg bg-indigo-50 p-2 text-indigo-600 hover:bg-indigo-100"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Events Tab */}
          {activeTab === "events" && (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {specialEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}