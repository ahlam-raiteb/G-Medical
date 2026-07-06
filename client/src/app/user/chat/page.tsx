"use client";

import SidebarUser from "@/compenents/sidebarUser/page";
import { ApiError, apiFetch } from "@/lib/api";
import { getStoredSession } from "@/lib/auth";
import { getRealtimeSocket } from "@/lib/realtime";
import { MessageCircle, MoreHorizontal, Plus, RefreshCw, Search, Send, Smile, Users } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type ChatMessage = {
  id: string;
  body: string;
  room: string;
  createdAt: string;
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    staffRole: string | null;
  };
};

type OnlineUser = {
  id: string;
  name: string;
  role: "ADMIN" | "MEMBER";
  roleLabel: string | null;
};

type ChatRoom = {
  id: string;
  name: string;
};

type Sticker = {
  id: string;
  label: string;
  emoji: string;
  tone: string;
};

type StickerPack = {
  id: string;
  name: string;
  subtitle: string;
  cover: string;
  gradient: string;
  stickers: Sticker[];
};

const defaultRooms: ChatRoom[] = [{ id: "general", name: "Canal général" }];
const stickerMessagePrefix = "__medcare_sticker__:";
const stickerPacks: StickerPack[] = [
  {
    id: "medical",
    name: "Urgences & soins",
    subtitle: "Réactions rapides",
    cover: "🚑",
    gradient: "from-indigo-500 via-purple-500 to-violet-600",
    stickers: [
      { id: "ambulance", label: "J'arrive", emoji: "🚑", tone: "bg-rose-50 text-rose-700" },
      { id: "pill", label: "Médicament prêt", emoji: "💊", tone: "bg-pink-50 text-pink-700" },
      { id: "check", label: "C'est fait", emoji: "✅", tone: "bg-emerald-50 text-emerald-700" },
      { id: "alert", label: "Attention", emoji: "⚠️", tone: "bg-amber-50 text-amber-700" },
    ],
  },
  {
    id: "team",
    name: "Équipe",
    subtitle: "Coordination",
    cover: "🩺",
    gradient: "from-slate-800 via-slate-700 to-indigo-500",
    stickers: [
      { id: "doctor", label: "Avec vous", emoji: "🩺", tone: "bg-slate-50 text-slate-700" },
      { id: "thanks", label: "Merci l'équipe", emoji: "🙏", tone: "bg-violet-50 text-violet-700" },
      { id: "heart", label: "Bien reçu", emoji: "❤️", tone: "bg-red-50 text-red-700" },
      { id: "strong", label: "On gère", emoji: "💪", tone: "bg-indigo-50 text-indigo-700" },
    ],
  },
  {
    id: "planning",
    name: "Planning",
    subtitle: "Shifts & rappels",
    cover: "📅",
    gradient: "from-cyan-500 via-blue-500 to-indigo-500",
    stickers: [
      { id: "calendar", label: "Shift confirmé", emoji: "📅", tone: "bg-blue-50 text-blue-700" },
      { id: "night", label: "Nuit OK", emoji: "🌙", tone: "bg-indigo-50 text-indigo-700" },
      { id: "clock", label: "J'arrive bientôt", emoji: "⏱️", tone: "bg-cyan-50 text-cyan-700" },
      { id: "swap", label: "Remplacement ?", emoji: "🔁", tone: "bg-teal-50 text-teal-700" },
    ],
  },
];

function createRoomId(name: string) {
  return `room-${name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "conversation"}-${Date.now()}`;
}

function encodeSticker(sticker: Sticker, packName: string) {
  return `${stickerMessagePrefix}${JSON.stringify({ ...sticker, packName })}`;
}

function decodeSticker(body: string): (Sticker & { packName?: string }) | null {
  if (!body.startsWith(stickerMessagePrefix)) return null;
  try {
    return JSON.parse(body.slice(stickerMessagePrefix.length)) as Sticker & { packName?: string };
  } catch {
    return null;
  }
}

function loadStoredRooms() {
  if (typeof window === "undefined") return defaultRooms;
  try {
    const stored = window.localStorage.getItem("medcare.chat.rooms");
    if (!stored) return defaultRooms;
    const parsed = JSON.parse(stored) as ChatRoom[];
    return parsed.some((room) => room.id === "general") ? parsed : defaultRooms;
  } catch {
    return defaultRooms;
  }
}

function formatMessageTime(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function UserChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [body, setBody] = useState("");
  const [rooms, setRooms] = useState<ChatRoom[]>(loadStoredRooms);
  const [room, setRoom] = useState("general");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [participantSearch, setParticipantSearch] = useState("");
  const [messageSearch, setMessageSearch] = useState("");
  const [showStickers, setShowStickers] = useState(false);
  const [activeStickerPack, setActiveStickerPack] = useState(stickerPacks[0].id);
  const [stickerSearch, setStickerSearch] = useState("");
  const [isConversationModalOpen, setIsConversationModalOpen] = useState(false);
  const [newConversationName, setNewConversationName] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const session = getStoredSession();

  const currentUserId = session?.user.id;
  const currentRoom = rooms.find((item) => item.id === room) ?? defaultRooms[0];

  const orderedMessages = useMemo(
    () => [...messages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [messages],
  );

  const loadMessages = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setError("");

    try {
      const data = await apiFetch<ChatMessage[]>(`/chat/messages?room=${encodeURIComponent(room)}&limit=80`);
      setMessages(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger les messages");
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  const loadRooms = async () => {
    try {
      const data = await apiFetch<ChatRoom[]>("/chat/rooms");
      setRooms(data.length > 0 ? data : defaultRooms);
    } catch {
      setRooms((current) => (current.length > 0 ? current : defaultRooms));
    }
  };

  const selectRoom = async (nextRoom: ChatRoom) => {
    setRoom(nextRoom.id);
    setMessageSearch("");
    setShowStickers(false);
    setIsLoading(true);
    setError("");
    const socket = getRealtimeSocket();
    socket?.emit("chat:join", nextRoom.id);
    try {
      setMessages(await apiFetch<ChatMessage[]>(`/chat/messages?room=${encodeURIComponent(nextRoom.id)}&limit=80`));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger la conversation");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadMessages();
    const socket = getRealtimeSocket();
    if (!socket) return;

    socket.emit("chat:join", room);
    setIsRealtimeConnected(socket.connected);
    const onConnect = () => setIsRealtimeConnected(true);
    const onDisconnect = () => setIsRealtimeConnected(false);
    const onMessage = (message: ChatMessage) => {
      if (message.room !== room) return;
      setMessages((current) => [
        message,
        ...current.filter((item) => item.id !== message.id),
      ]);
    };
    const onPresence = (payload: { room: string; users: OnlineUser[] }) => {
      if (payload.room === room) setOnlineUsers(payload.users);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("chat:message", onMessage);
    socket.on("presence:list", onPresence);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("chat:message", onMessage);
      socket.off("presence:list", onPresence);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room]);

  useEffect(() => {
    void loadRooms();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [orderedMessages.length]);

  useEffect(() => {
    window.localStorage.setItem("medcare.chat.rooms", JSON.stringify(rooms));
  }, [rooms]);

  const sendMessage = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;

    setIsSending(true);
    setError("");

    try {
      const created = await apiFetch<ChatMessage>("/chat/messages", {
        method: "POST",
        body: JSON.stringify({ body: trimmed, room }),
      });
      setMessages((current) => [
        created,
        ...current.filter((item) => item.id !== created.id),
      ]);
      setBody("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Message non envoyé");
    } finally {
      setIsSending(false);
    }
  };

  const sendSticker = async (sticker: Sticker, packName: string) => {
    setIsSending(true);
    setError("");

    try {
      const created = await apiFetch<ChatMessage>("/chat/messages", {
        method: "POST",
        body: JSON.stringify({ body: encodeSticker(sticker, packName), room }),
      });
      setMessages((current) => [
        created,
        ...current.filter((item) => item.id !== created.id),
      ]);
      setShowStickers(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sticker non envoyé");
    } finally {
      setIsSending(false);
    }
  };

  const createConversation = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = newConversationName.trim();
    if (!trimmed) return;

    const newRoom = { id: createRoomId(trimmed), name: trimmed };
    try {
      const created = await apiFetch<ChatMessage>("/chat/messages", {
        method: "POST",
        body: JSON.stringify({ body: `📌 Conversation créée : ${trimmed}`, room: newRoom.id }),
      });
      setRooms((current) => [...current.filter((item) => item.id !== newRoom.id), newRoom]);
      setRoom(newRoom.id);
      setMessages([created]);
      setParticipantSearch("");
      setMessageSearch("");
      setNewConversationName("");
      setIsConversationModalOpen(false);
      await loadRooms();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de créer la conversation");
    }
  };

  const participantsFromMessages = new Map(
    messages.map((message) => [
      message.sender.id,
      `${message.sender.firstName} ${message.sender.lastName}`,
    ]),
  );
  const visibleParticipants =
    onlineUsers.length > 0
      ? onlineUsers
      : [...participantsFromMessages.entries()].map(([id, name]) => ({
          id,
          name,
          role: "MEMBER" as const,
          roleLabel: null,
        }));
  const filteredParticipants = visibleParticipants.filter((participant) =>
    participant.name.toLowerCase().includes(participantSearch.toLowerCase()),
  );
  const filteredMessages = orderedMessages.filter((message) => {
    const sticker = decodeSticker(message.body);
    const haystack = `${sticker ? `${sticker.label} ${sticker.packName ?? ""}` : message.body} ${message.sender.firstName} ${message.sender.lastName}`.toLowerCase();
    return haystack.includes(messageSearch.toLowerCase());
  });
  const visibleStickerPacks = stickerPacks.filter((pack) =>
    `${pack.name} ${pack.subtitle} ${pack.stickers.map((sticker) => sticker.label).join(" ")}`
      .toLowerCase()
      .includes(stickerSearch.toLowerCase()),
  );
  const activePack = stickerPacks.find((pack) => pack.id === activeStickerPack) ?? stickerPacks[0];
  const visibleStickers = activePack.stickers.filter((sticker) =>
    sticker.label.toLowerCase().includes(stickerSearch.toLowerCase()),
  );

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 text-slate-950">
      <SidebarUser activeTab="messages" />

      <main className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden px-4 py-6 lg:pl-80 lg:pr-8">
        <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-4">
          <header className="shrink-0 rounded-3xl border border-indigo-100 bg-white p-4 shadow-sm shadow-indigo-50">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-2 inline-flex rounded-full bg-indigo-100 px-4 py-2 text-xs font-extrabold text-indigo-700">
                Messagerie connectée
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">
                Chat de l&apos;<span className="text-indigo-600">équipe</span>
              </h1>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                Messages enregistrés dans PostgreSQL et partagés avec l&apos;équipe.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className={`inline-flex h-10 items-center justify-center rounded-full px-4 text-xs font-extrabold ${
                isRealtimeConnected ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              }`}>
                {isRealtimeConnected ? `${onlineUsers.length} en ligne` : "Connexion temps réel..."}
              </span>
              <button
                onClick={() => void loadMessages()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-indigo-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-indigo-50 hover:text-indigo-700"
              >
                <RefreshCw className="h-4 w-4" />
                Actualiser
              </button>
            </div>
            </div>
          </header>

          {error && (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <section className="grid min-h-0 flex-1 grid-cols-1 gap-5 xl:grid-cols-12">
            <aside className="flex min-h-0 flex-col rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm shadow-indigo-50 xl:col-span-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-extrabold text-slate-950">{currentRoom.name}</h2>
                  <p className="text-xs font-semibold text-slate-500">
                    {visibleParticipants.length} participant(s) • {onlineUsers.length} en ligne
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-indigo-100 px-3 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  value={participantSearch}
                  onChange={(event) => setParticipantSearch(event.target.value)}
                  placeholder="Chercher..."
                  className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm font-semibold outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-0"
                  style={{ boxShadow: "none" }}
                />
              </div>

              <button
                type="button"
                onClick={() => setIsConversationModalOpen(true)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-200"
              >
                <Plus className="h-4 w-4" />
                Nouvelle conversation
              </button>

              <div className="mt-4 space-y-2">
                <p className="text-xs font-extrabold text-slate-400">Canaux</p>
                {rooms.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void selectRoom(item)}
                    className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm font-extrabold transition ${
                      item.id === room ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-indigo-50/60 text-slate-700 hover:bg-indigo-100"
                    }`}
                  >
                    <span className="truncate">{item.name}</span>
                    {item.id === room && <span className="h-2 w-2 rounded-full bg-white" />}
                  </button>
                ))}
              </div>

              <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
                {filteredParticipants.map((participant) => {
                  const online = onlineUsers.some((user) => user.id === participant.id);
                  return (
                  <div key={participant.id} className="flex items-center gap-3 rounded-2xl bg-indigo-50/60 p-3">
                    <div className="relative">
                      <Avatar label={participant.name} mine={participant.id === currentUserId} />
                      <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${online ? "bg-emerald-500" : "bg-slate-300"}`} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-slate-950">{participant.name}</p>
                      <p className="text-xs font-semibold text-slate-500">
                        {participant.id === currentUserId ? "Vous" : participant.roleLabel ?? "Équipe médicale"} • {online ? "En ligne" : "Hors ligne"}
                      </p>
                    </div>
                  </div>
                )})}
                {filteredParticipants.length === 0 && (
                  <p className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-500">
                    Aucun participant trouvé.
                  </p>
                )}
              </div>
            </aside>

            <div className="flex min-h-0 flex-col rounded-3xl border border-indigo-100 bg-white shadow-sm shadow-indigo-50 xl:col-span-9">
              <div className="flex shrink-0 flex-col gap-3 border-b border-indigo-50 p-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-slate-950">Messages en direct</h2>
                    <p className="text-xs font-semibold text-slate-500">WebSocket actif avec sauvegarde PostgreSQL</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-10 items-center gap-2 rounded-2xl border border-indigo-100 px-3">
                    <Search className="h-4 w-4 text-slate-400" />
                    <input
                      value={messageSearch}
                      onChange={(event) => setMessageSearch(event.target.value)}
                      placeholder="Rechercher message..."
                      className="w-48 border-0 bg-transparent p-0 text-sm font-semibold outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-0"
                      style={{ boxShadow: "none" }}
                    />
                  </div>
                  <button className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700">
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
                {isLoading ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm font-semibold text-slate-500">
                    Chargement des messages...
                  </p>
                ) : filteredMessages.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm font-semibold text-slate-500">
                    Aucun message trouvé.
                  </p>
                ) : (
                  filteredMessages.map((message) => {
                    const mine = message.sender.id === currentUserId;
                    const name = `${message.sender.firstName} ${message.sender.lastName}`;
                    const sticker = decodeSticker(message.body);

                    return (
                      <div key={message.id} className={`flex gap-3 ${mine ? "justify-end" : "justify-start"}`}>
                        {!mine && <Avatar label={name} />}
                        <div className={`max-w-[78%] rounded-3xl px-4 py-3 ${sticker ? "border border-indigo-100 bg-white shadow-sm shadow-indigo-50" : mine ? "bg-indigo-600 text-white" : "bg-slate-50 text-slate-800"}`}>
                          <div className="mb-1 flex items-center gap-2 text-xs font-extrabold opacity-80">
                            <span>{mine ? "Vous" : name}</span>
                            <span>•</span>
                            <span>{formatMessageTime(message.createdAt)}</span>
                          </div>
                          {sticker ? (
                            <div className={`mt-2 flex min-w-40 items-center gap-3 rounded-3xl p-3 ${sticker.tone}`}>
                              <span className="text-5xl leading-none">{sticker.emoji}</span>
                              <div>
                                <p className="text-sm font-black text-slate-950">{sticker.label}</p>
                                <p className="text-xs font-bold opacity-70">{sticker.packName ?? "Sticker"}</p>
                              </div>
                            </div>
                          ) : (
                            <p className="whitespace-pre-wrap text-sm font-medium leading-6">{message.body}</p>
                          )}
                        </div>
                        {mine && <Avatar label={name} mine />}
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={sendMessage} className="relative flex shrink-0 gap-3 border-t border-indigo-50 p-4">
                {showStickers && (
                  <div className="absolute bottom-20 left-4 z-20 w-[520px] max-w-[calc(100vw-3rem)] rounded-[2rem] border border-indigo-100 bg-white p-4 shadow-2xl shadow-indigo-100">
                    <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-2">
                      <Search className="h-4 w-4 text-slate-400" />
                      <input
                        value={stickerSearch}
                        onChange={(event) => setStickerSearch(event.target.value)}
                        placeholder="Rechercher un pack ou sticker..."
                        className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm font-bold outline-none placeholder:text-slate-400 focus:ring-0"
                      />
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      {visibleStickerPacks.map((pack) => (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => setActiveStickerPack(pack.id)}
                          className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${pack.gradient} p-4 text-left text-white shadow-sm transition hover:scale-[1.02] ${
                            activePack.id === pack.id ? "ring-2 ring-indigo-600 ring-offset-2" : ""
                          }`}
                        >
                          <span className="text-4xl">{pack.cover}</span>
                          <p className="mt-5 text-sm font-black drop-shadow">{pack.name}</p>
                          <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">{pack.subtitle}</p>
                        </button>
                      ))}
                    </div>
                    <div className="mt-4 grid grid-cols-4 gap-2">
                      {visibleStickers.map((sticker) => (
                        <button
                          key={sticker.id}
                          type="button"
                          onClick={() => void sendSticker(sticker, activePack.name)}
                          className={`flex flex-col items-center justify-center rounded-3xl p-3 text-center transition hover:scale-105 ${sticker.tone}`}
                        >
                          <span className="text-4xl leading-none">{sticker.emoji}</span>
                          <span className="mt-2 text-[11px] font-black">{sticker.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setShowStickers((current) => !current)}
                  className="inline-flex items-center justify-center rounded-2xl border border-indigo-100 px-4 text-indigo-600 hover:bg-indigo-50"
                >
                  <Smile className="h-5 w-5" />
                </button>
                <input
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  placeholder="Écrire un message..."
                  className="min-w-0 flex-1 rounded-2xl border border-indigo-100 px-4 py-3 text-sm font-semibold outline-none focus:border-indigo-500 focus:ring-0"
                  maxLength={2000}
                />
                <button
                  disabled={isSending || !body.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  Envoyer
                </button>
              </form>
            </div>
          </section>
        </div>
      </main>
      {isConversationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4 backdrop-blur-sm">
          <form onSubmit={createConversation} className="w-full max-w-md rounded-[2rem] border border-indigo-100 bg-white p-5 shadow-2xl shadow-indigo-100">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Plus className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-xl font-black text-slate-950">Nouvelle conversation</h3>
            <p className="mt-1 text-sm font-semibold text-slate-500">
              Créez un canal clair pour un sujet, un shift ou une urgence.
            </p>
            <input
              autoFocus
              value={newConversationName}
              onChange={(event) => setNewConversationName(event.target.value)}
              placeholder="Ex: Urgences nuit, Stock pharmacie..."
              className="mt-5 w-full rounded-2xl border border-indigo-100 px-4 py-3 text-sm font-bold outline-none focus:border-indigo-600 focus:ring-0"
              maxLength={50}
            />
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsConversationModalOpen(false);
                  setNewConversationName("");
                }}
                className="rounded-2xl border border-indigo-100 px-4 py-3 text-sm font-black text-slate-600 hover:bg-indigo-50"
              >
                Annuler
              </button>
              <button
                disabled={!newConversationName.trim()}
                className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-indigo-200 disabled:opacity-50"
              >
                Créer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Avatar({ label, mine = false }: { label: string; mine?: boolean }) {
  const initials = label
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm ${mine ? "bg-indigo-700" : "bg-gradient-to-br from-indigo-500 to-purple-600"}`}>
      {initials}
    </div>
  );
}
