"use client";

import { io, Socket } from "socket.io-client";
import { getApiUrl } from "@/lib/api";
import { getStoredSession } from "@/lib/auth";

let socket: Socket | null = null;

function getSocketUrl() {
  const apiUrl = new URL(getApiUrl());
  apiUrl.pathname = "";
  apiUrl.search = "";
  apiUrl.hash = "";
  return apiUrl.toString().replace(/\/$/, "");
}

export function getRealtimeSocket() {
  const token = getStoredSession()?.accessToken;
  if (!token) return null;

  if (socket?.connected || socket?.active) return socket;

  socket = io(getSocketUrl(), {
    transports: ["websocket", "polling"],
    auth: { token },
  });

  socket.on("connect", () => {
    console.info("[G-Medical realtime] connected", socket?.id);
  });
  socket.on("disconnect", (reason) => {
    console.info("[G-Medical realtime] disconnected", reason);
  });
  socket.on("connect_error", (error) => {
    console.warn("[G-Medical realtime] connection error", error.message);
  });

  return socket;
}

export function closeRealtimeSocket() {
  socket?.disconnect();
  socket = null;
}
