import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { getAdminUsers } from "../lib/api";
import { formatDateTime } from "../lib/utils";
import type { User } from "../types";

const AdminKanbanPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<{
    title: string;
    users: User[];
    audienceParam: string;
  } | null>(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    getAdminUsers()
      .then((data) => setUsers(data.filter((user) => user.role === "user")))
      .finally(() => setLoaded(true));
  }, []);

  const registered = users;
  const viewed = users.filter((user) => user.lastViewedAt);
  const downloaded = users.filter((user) => user.downloadsCount > 0);
  const active = users.filter((user) => user.downloadsCount >= 3);

  const columns = useMemo(
    () => [
      { title: "Зарегистрировался", users: registered },
      { title: "Посмотрел положения", users: viewed },
      { title: "Скачал положения", users: downloaded },
      { title: "Активный", users: active }
    ],
    [registered, viewed, downloaded, active]
  );

  const openGroup = (title: string, groupUsers: User[], audienceParam: string) => {
    setSelectedGroup({ title, users: groupUsers, audienceParam });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">CRM-Канбан</h2>
        <p className="text-sm text-slate-500">Сегментация пользователей по активности.</p>
      </div>

      {!loaded ? (
        <div className="rounded-2xl bg-white p-6 shadow-card">Загрузка...</div>
      ) : users.length === 0 ? (
        <EmptyState title="Пользователей пока нет" description="Регистрации появятся здесь." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title} className="rounded-2xl bg-white p-4 shadow-card">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-700">{column.title}</h3>
                <span className="text-xs text-slate-400">{column.users.length}</span>
              </div>
              <div className="mt-3 space-y-2">
                {column.users.slice(0, 5).map((user) => (
                  <div key={user.id} className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    <p className="font-medium text-slate-900">{user.name}</p>
                    <p>{user.email}</p>
                  </div>
                ))}
                {column.users.length === 0 && (
                  <p className="text-xs text-slate-400">Нет пользователей</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-4">
        <button
          className="rounded-2xl bg-white p-4 text-left shadow-card"
          onClick={() => openGroup("Активные пользователи", active, "active")}
        >
          <p className="text-xs uppercase text-slate-400">Активные</p>
          <p className="text-lg font-semibold text-slate-900">{active.length}</p>
        </button>
        <button
          className="rounded-2xl bg-white p-4 text-left shadow-card"
          onClick={() => openGroup("Скачивали", downloaded, "downloads")}
        >
          <p className="text-xs uppercase text-slate-400">Скачивали</p>
          <p className="text-lg font-semibold text-slate-900">{downloaded.length}</p>
        </button>
        <button
          className="rounded-2xl bg-white p-4 text-left shadow-card"
          onClick={() => openGroup("Смотрели положения", viewed, "viewed")}
        >
          <p className="text-xs uppercase text-slate-400">Смотрели</p>
          <p className="text-lg font-semibold text-slate-900">{viewed.length}</p>
        </button>
        <button
          className="rounded-2xl bg-white p-4 text-left shadow-card"
          onClick={() => openGroup("Зарегистрировались", registered, "all")}
        >
          <p className="text-xs uppercase text-slate-400">Все</p>
          <p className="text-lg font-semibold text-slate-900">{registered.length}</p>
        </button>
      </div>

      <Modal title={selectedGroup?.title ?? "Группа"} open={Boolean(selectedGroup)} onClose={() => setSelectedGroup(null)}>
        {selectedGroup && (
          <div className="space-y-4 text-sm text-slate-600">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>Пользователи: {selectedGroup.users.length}</p>
              <Button onClick={() => navigate(`/admin/broadcast?audience=${selectedGroup.audienceParam}`)}>
                Создать рассылку этой группе
              </Button>
            </div>
            <div className="max-h-72 space-y-2 overflow-y-auto pr-2">
              {selectedGroup.users.map((user) => (
                <div key={user.id} className="rounded-xl border border-slate-200 p-3">
                  <p className="font-medium text-slate-900">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                  <p className="text-xs text-slate-400">Последний просмотр: {formatDateTime(user.lastViewedAt)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminKanbanPage;
