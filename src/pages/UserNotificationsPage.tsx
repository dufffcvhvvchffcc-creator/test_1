import React, { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { getNotifications, markNotificationRead } from "../lib/api";
import { formatDateTime } from "../lib/utils";
import type { Notification } from "../types";

const badgeStyles: Record<string, string> = {
  info: "bg-blue-100 text-blue-700",
  promo: "bg-emerald-100 text-emerald-700",
  important: "bg-rose-100 text-rose-700"
};

const UserNotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selected, setSelected] = useState<Notification | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getNotifications();
      setNotifications(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNotification = async (notification: Notification) => {
    setSelected(notification);
    if (!notification.read) {
      try {
        const updated = await markNotificationRead(notification.id);
        setNotifications((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Уведомления</h2>
        <p className="text-sm text-slate-500">Ваши рассылки и важные сообщения.</p>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-6 shadow-card">Загрузка...</div>
      ) : notifications.length === 0 ? (
        <EmptyState title="Нет уведомлений" description="Новые рассылки появятся здесь." />
      ) : (
        <div className="grid gap-4">
          {notifications.map((notification) => (
            <button
              key={notification.id}
              onClick={() => openNotification(notification)}
              className="flex w-full flex-col gap-3 rounded-2xl bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeStyles[notification.type]}`}
                >
                  {notification.type === "info"
                    ? "Инфо"
                    : notification.type === "promo"
                    ? "Акция"
                    : "Важно"}
                </span>
                <span className="text-xs text-slate-400">{formatDateTime(notification.createdAt)}</span>
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">{notification.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
              </div>
              <div className="text-xs text-slate-400">
                {notification.read ? "Прочитано" : "Не прочитано"}
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal title="Уведомление" open={Boolean(selected)} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-3 text-sm text-slate-600">
            <h3 className="text-lg font-semibold text-slate-900">{selected.title}</h3>
            <p>{selected.message}</p>
            <div className="text-xs text-slate-400">{formatDateTime(selected.createdAt)}</div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserNotificationsPage;
