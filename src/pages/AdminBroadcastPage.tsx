import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import Input from "../components/Input";
import Modal from "../components/Modal";
import Textarea from "../components/Textarea";
import { createBroadcast, getAdminRegulations, getBroadcast, getBroadcasts } from "../lib/api";
import { formatDateTime } from "../lib/utils";
import type { Broadcast, Regulation } from "../types";

const segments = [
  "Все пользователи",
  "Зарегистрировались",
  "Смотрели положения",
  "Скачивали хоть раз",
  "Не скачивали",
  "Скачивали конкретное положение",
  "Новые за 7 дней",
  "Активные"
];

const AdminBroadcastPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [selected, setSelected] = useState<Broadcast | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    type: "info",
    title: "",
    message: "",
    audience: segments[0],
    regulationId: ""
  });
  const [filter, setFilter] = useState<"all" | "read" | "unread">("all");

  useEffect(() => {
    const preset = searchParams.get("audience");
    if (preset) {
      const mapped =
        preset === "active"
          ? "Активные"
          : preset === "downloads"
          ? "Скачивали хоть раз"
          : preset === "viewed"
          ? "Смотрели положения"
          : preset === "all"
          ? "Все пользователи"
          : null;
      if (mapped) {
        setForm((prev) => ({ ...prev, audience: mapped }));
      }
    }
  }, [searchParams]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [regs, history] = await Promise.all([getAdminRegulations(), getBroadcasts()]);
      setRegulations(regs);
      setBroadcasts(history);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async () => {
    await createBroadcast({
      type: form.type,
      title: form.title,
      message: form.message,
      audience: form.audience,
      regulationId: form.regulationId || null
    });
    setForm({ type: "info", title: "", message: "", audience: segments[0], regulationId: "" });
    await loadData();
  };

  const openBroadcast = async (broadcast: Broadcast) => {
    const full = await getBroadcast(broadcast.id);
    setSelected(full);
    setFilter("all");
  };

  const recipients = useMemo(() => {
    if (!selected) return [];
    if (filter === "read") return selected.recipients.filter((rec) => rec.read);
    if (filter === "unread") return selected.recipients.filter((rec) => !rec.read);
    return selected.recipients;
  }, [selected, filter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Рассылка</h2>
        <p className="text-sm text-slate-500">Создавайте уведомления и следите за прочтениями.</p>
      </div>

      <div className="grid gap-6 rounded-2xl bg-white p-6 shadow-card">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            Тип
            <select
              className="h-11 rounded-xl border border-slate-200 bg-white px-3"
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
            >
              <option value="info">Инфо</option>
              <option value="promo">Акция</option>
              <option value="important">Важно</option>
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            Аудитория
            <select
              className="h-11 rounded-xl border border-slate-200 bg-white px-3"
              value={form.audience}
              onChange={(e) => setForm((prev) => ({ ...prev, audience: e.target.value }))}
            >
              {segments.map((segment) => (
                <option key={segment} value={segment}>
                  {segment}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Input
          label="Заголовок"
          value={form.title}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
        />
        <Textarea
          label="Сообщение"
          value={form.message}
          onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
        />
        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
          Привязка к положению (необязательно)
          <select
            className="h-11 rounded-xl border border-slate-200 bg-white px-3"
            value={form.regulationId}
            onChange={(e) => setForm((prev) => ({ ...prev, regulationId: e.target.value }))}
          >
            <option value="">Без привязки</option>
            {regulations.map((regulation) => (
              <option key={regulation.id} value={regulation.id}>
                {regulation.shortName}
              </option>
            ))}
          </select>
        </label>
        <Button onClick={handleCreate} disabled={!form.title || !form.message}>
          Отправить рассылку
        </Button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">История рассылок</h3>
        {loading ? (
          <div className="rounded-2xl bg-white p-6 shadow-card">Загрузка...</div>
        ) : broadcasts.length === 0 ? (
          <EmptyState title="История пуста" description="Первая рассылка появится здесь." />
        ) : (
          <div className="grid gap-4">
            {broadcasts.map((broadcast) => (
              <button
                key={broadcast.id}
                onClick={() => openBroadcast(broadcast)}
                className="rounded-2xl bg-white p-5 text-left shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-500">{broadcast.audience}</p>
                    <h4 className="text-lg font-semibold text-slate-900">{broadcast.title}</h4>
                    <p className="mt-1 text-sm text-slate-500">{formatDateTime(broadcast.createdAt)}</p>
                  </div>
                  <div className="text-sm text-slate-600">
                    Отправлено <span className="font-semibold text-slate-900">{broadcast.recipients.length}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <Modal title="Детали рассылки" open={Boolean(selected)} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-4 text-sm text-slate-600">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">{selected.title}</h3>
              <p className="mt-2 whitespace-pre-line">{selected.message}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs uppercase text-slate-400">Отправлено</p>
                <p className="text-base font-semibold text-slate-900">{selected.recipients.length}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs uppercase text-slate-400">Прочитано</p>
                <p className="text-base font-semibold text-slate-900">
                  {selected.recipients.filter((rec) => rec.read).length}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs uppercase text-slate-400">Не прочитано</p>
                <p className="text-base font-semibold text-slate-900">
                  {selected.recipients.filter((rec) => !rec.read).length}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant={filter === "all" ? "primary" : "secondary"} onClick={() => setFilter("all")}>
                Все
              </Button>
              <Button variant={filter === "read" ? "primary" : "secondary"} onClick={() => setFilter("read")}>
                Прочитали
              </Button>
              <Button
                variant={filter === "unread" ? "primary" : "secondary"}
                onClick={() => setFilter("unread")}
              >
                Не прочитали
              </Button>
            </div>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-2">
              {recipients.map((recipient) => (
                <div key={recipient.notificationId} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-slate-900">{recipient.name}</p>
                      <p className="text-xs text-slate-500">{recipient.email}</p>
                    </div>
                    <div className="text-xs text-slate-500">
                      {recipient.read ? `Прочитано: ${formatDateTime(recipient.readAt)}` : "Не прочитано"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminBroadcastPage;
