"use client";

import Sidebar from "@/compenents/Sidebar/page";
import { ApiError, apiFetch } from "@/lib/api";
import { getStoredSession } from "@/lib/auth";
import { getRealtimeSocket } from "@/lib/realtime";
import { MessageCircle, RefreshCw, Send, Users } from "lucide-react";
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

function formatMessageTime(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function AdminChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [body, setBody] = useState("");
  const [room] = useState("general");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const currentUserId = getStoredSession()?.user.id;

  const orderedMessages = useMemo(
    () => [...messages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [messages],
  );

  const loadMessages = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setError("");
    try {
      setMessages(await apiFetch<ChatMessage[]>(`/chat/messages?room=${encodeURIComponent(room)}&limit=80`));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger les messages");
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadMessages();
    const socket = getRealtimeSocket();
    if (!socket) return;

    setIsRealtimeConnected(socket.connected);
    const onConnect = () => setIsRealtimeConnected(true);
    const onDisconnect = () => setIsRealtimeConnected(false);
    const onMessage = (message: ChatMessage) => {
      if (message.room !== room) return;
      setMessages((current) => [message, ...current.filter((item) => item.id !== message.id)]);
    };
    const onPresence = (payload: { room: string; users: OnlineUser[] }) => {
      if (payload.room === room) setOnlineUsers(payload.users);
    };

    socket.emit("chat:join", room);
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
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [orderedMessages.length]);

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
      setMessages((current) => [created, ...current.filter((item) => item.id !== created.id)]);
      setBody("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Message non envoyé");
    } finally {
      setIsSending(false);
    }
  };

  const participantsFromMessages = new Map(
    messages.map((message) => [message.sender.id, `${message.sender.firstName} ${message.sender.lastName}`]),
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

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <div className="flex min-h-screen">
        <Sidebar activePage="Chat" />

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <header className="mb-6 flex flex-col gap-4 rounded-3xl border border-pink-100 bg-white p-6 shadow-sm shadow-pink-50 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-pink-100 px-4 py-2 text-xs font-extrabold text-[#ec008c]">
                Messagerie admin
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                Chat avec l&apos;<span className="text-[#ec008c]">équipe</span>
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Canal général en WebSocket avec sauvegarde PostgreSQL.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-4 py-2 text-xs font-extrabold ${isRealtimeConnected ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                {isRealtimeConnected ? `${onlineUsers.length} en ligne` : "Connexion temps réel..."}
              </span>
              <button onClick={() => void loadMessages()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]">
                <RefreshCw className="h-4 w-4" />
                Actualiser
              </button>
            </div>
          </header>

          {error && <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

          <section className="grid min-h-[650px] grid-cols-1 gap-6 xl:grid-cols-12">
            <aside className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 xl:col-span-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-[#ec008c]">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-extrabold text-slate-950">Canal général</h2>
                  <p className="text-xs font-semibold text-slate-500">
                    {visibleParticipants.length} participant(s) • {onlineUsers.length} en ligne
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {visibleParticipants.map((participant) => {
                  const online = onlineUsers.some((user) => user.id === participant.id);
                  return (
                  <div key={participant.id} className="flex items-center gap-3 rounded-2xl bg-pink-50/60 p-3">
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
              </div>
            </aside>

            <div className="flex flex-col rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 xl:col-span-9">
              <div className="flex items-center gap-3 border-b border-pink-50 p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ec008c] text-white">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-extrabold text-slate-950">Messages en direct</h2>
                  <p className="text-xs font-semibold text-slate-500">Visible par admin et staff</p>
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {isLoading ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm font-semibold text-slate-500">Chargement...</p>
                ) : orderedMessages.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm font-semibold text-slate-500">Aucun message.</p>
                ) : orderedMessages.map((message) => {
                  const mine = message.sender.id === currentUserId;
                  const name = `${message.sender.firstName} ${message.sender.lastName}`;
                  return (
                    <div key={message.id} className={`flex gap-3 ${mine ? "justify-end" : "justify-start"}`}>
                      {!mine && <Avatar label={name} />}
                      <div className={`max-w-[78%] rounded-3xl px-4 py-3 ${mine ? "bg-[#ec008c] text-white" : "bg-slate-50 text-slate-800"}`}>
                        <div className="mb-1 flex items-center gap-2 text-xs font-extrabold opacity-80">
                          <span>{mine ? "Vous" : name}</span>
                          <span>•</span>
                          <span>{formatMessageTime(message.createdAt)}</span>
                        </div>
                        <p className="whitespace-pre-wrap text-sm font-medium leading-6">{message.body}</p>
                      </div>
                      {mine && <Avatar label={name} mine />}
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={sendMessage} className="flex gap-3 border-t border-pink-50 p-5">
                <input
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  placeholder="Écrire un message à l'équipe..."
                  className="min-w-0 flex-1 rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]"
                  maxLength={2000}
                />
                <button disabled={isSending || !body.trim()} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#ec008c] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 disabled:cursor-not-allowed disabled:opacity-60">
                  <Send className="h-4 w-4" />
                  Envoyer
                </button>
              </form>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function Avatar({ label, mine = false }: { label: string; mine?: boolean }) {
  const initials = label.split(" ").map((part) => part.charAt(0)).slice(0, 2).join("").toUpperCase();
  return (
    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm ${mine ? "bg-[#ec008c]" : "bg-gradient-to-br from-pink-500 to-fuchsia-600"}`}>
      {initials}
    </div>
  );
}
