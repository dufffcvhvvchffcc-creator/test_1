import React, { useEffect, useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import Input from "../components/Input";
import Modal from "../components/Modal";
import { getAdminUsers } from "../lib/api";
import { formatDateTime } from "../lib/utils";
import type { User } from "../types";

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState<User | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminUsers()
      .then((data) => setUsers(data.filter((user) => user.role === "user")))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return users.filter((user) =>
      [user.name, user.email, user.phone, user.city].some((value) => value.toLowerCase().includes(q))
    );
  }, [users, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Пользователи</h2>
          <p className="text-sm text-slate-500">Поиск, карточки и метрики активности.</p>
        </div>
        <div className="w-full sm:w-72">
          <Input
            placeholder="Поиск по имени, email, телефону, городу"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-6 shadow-card">Загрузка...</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="Пользователи не найдены" description="Попробуйте изменить запрос." />
      ) : (
        <div className="grid gap-4">
          {filtered.map((user) => (
            <button
              key={user.id}
              onClick={() => setSelected(user)}
              className="w-full rounded-2xl bg-white p-5 text-left shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">{user.email}</p>
                  <h3 className="text-lg font-semibold text-slate-900">{user.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{user.city || "Город не указан"}</p>
                </div>
                <div className="text-sm text-slate-600">
                  Скачивания: <span className="font-semibold text-slate-900">{user.downloadsCount}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal title="Карточка пользователя" open={Boolean(selected)} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-4 text-sm text-slate-600">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">Имя</p>
              <p className="text-base font-semibold text-slate-900">{selected.name}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Email</p>
                <p className="font-medium text-slate-900">{selected.email}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Телефон</p>
                <p className="font-medium text-slate-900">{selected.phone || "—"}</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Город</p>
                <p className="font-medium text-slate-900">{selected.city || "—"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Дата регистрации</p>
                <p className="font-medium text-slate-900">{formatDateTime(selected.registeredAt)}</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Последний просмотр</p>
                <p className="font-medium text-slate-900">{formatDateTime(selected.lastViewedAt)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Скачивания</p>
                <p className="font-medium text-slate-900">{selected.downloadsCount}</p>
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">Просмотры положений</p>
              <p className="font-medium text-slate-900">{selected.viewedCount}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminUsersPage;
