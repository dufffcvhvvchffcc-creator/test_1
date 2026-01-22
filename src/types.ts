export type Role = "admin" | "user";

export interface Session {
  userId: string;
  role: Role;
  name: string;
  email: string;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  city: string;
  registeredAt: string;
  lastViewedAt?: string | null;
  viewedCount: number;
  downloadsCount: number;
}

export interface RegulationFile {
  name: string;
  mimeType: string;
  dataUrl: string;
}

export interface Regulation {
  id: string;
  fullName: string;
  shortName: string;
  date: string;
  city: string;
  file: RegulationFile;
  createdAt: string;
  updatedAt?: string | null;
}

export type NotificationType = "info" | "promo" | "important";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  regulationId?: string | null;
  createdAt: string;
  read: boolean;
  readAt?: string | null;
  broadcastId?: string | null;
}

export interface BroadcastRecipient {
  userId: string;
  name: string;
  email: string;
  phone: string;
  notificationId: string;
  deliveredAt: string;
  read: boolean;
  readAt?: string | null;
}

export interface Broadcast {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  audience: string;
  regulationId?: string | null;
  createdAt: string;
  recipients: BroadcastRecipient[];
}
