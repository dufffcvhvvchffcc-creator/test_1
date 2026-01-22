import type { Broadcast, Notification, Regulation, Session, User } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:54321/functions/v1/levelup";
const SESSION_KEY = "levelup_session";

export const getSession = (): Session | null => {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
};

export const setSession = (session: Session | null) => {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const session = getSession();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined)
  };
  if (session) {
    headers.Authorization = `Bearer ${session.userId}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed");
  }

  return response.json() as Promise<T>;
};

export const initApp = () => request<{ status: string }>("/init", { method: "POST" });

export const login = (email: string, password: string) =>
  request<{ session: Session }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });

export const getMe = () => request<User>("/user/me");

export const updateMe = (data: Partial<User>) =>
  request<User>("/user/me", {
    method: "PATCH",
    body: JSON.stringify(data)
  });

export const trackViewed = () =>
  request<User>("/track/viewed-regulations", { method: "POST" });

export const trackDownload = (regulationId: string) =>
  request<User>(`/track/download/${regulationId}`, { method: "POST" });

export const getNotifications = () => request<Notification[]>("/notifications");

export const markNotificationRead = (id: string) =>
  request<Notification>(`/notifications/${id}/read`, { method: "POST" });

export const getAdminUsers = () => request<User[]>("/admin/users");

export const getAdminRegulations = () => request<Regulation[]>("/admin/regulations");

export const createRegulation = (payload: Partial<Regulation>) =>
  request<Regulation>("/admin/regulations", {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const updateRegulation = (id: string, payload: Partial<Regulation>) =>
  request<Regulation>(`/admin/regulations/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });

export const deleteRegulation = (id: string) =>
  request<{ status: string }>(`/admin/regulations/${id}`, { method: "DELETE" });

export const createBroadcast = (payload: {
  type: string;
  title: string;
  message: string;
  audience: string;
  regulationId?: string | null;
}) =>
  request<Broadcast>("/admin/broadcast", {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const getBroadcasts = () => request<Broadcast[]>("/admin/broadcasts");

export const getBroadcast = (id: string) => request<Broadcast>(`/admin/broadcasts/${id}`);
