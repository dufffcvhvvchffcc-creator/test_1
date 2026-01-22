import React, { useEffect, useState } from "react";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { getAdminRegulations, trackDownload, trackViewed } from "../lib/api";
import { downloadDataUrl, formatDate } from "../lib/utils";
import type { Regulation } from "../types";

const UserRegulationsPage: React.FC = () => {
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [selected, setSelected] = useState<Regulation | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAdminRegulations();
      setRegulations(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openRegulation = async (regulation: Regulation) => {
    setSelected(regulation);
    try {
      await trackViewed();
    } catch {
      // ignore tracking error
    }
  };

  const handleDownload = async (regulation: Regulation) => {
    downloadDataUrl(regulation.file.dataUrl, regulation.file.name);
    try {
      await trackDownload(regulation.id);
    } catch {
      // ignore tracking error
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Положения</h2>
          <p className="text-sm text-slate-500">Доступные документы и регламенты.</p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-6 shadow-card">Загрузка...</div>
      ) : regulations.length === 0 ? (
        <EmptyState title="Положения не найдены" description="Администратор еще не загрузил документы." />
      ) : (
        <div className="grid gap-4">
          {regulations.map((regulation) => (
            <div key={regulation.id} className="rounded-2xl bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">{regulation.shortName}</p>
                  <h3 className="text-lg font-semibold text-slate-900">{regulation.fullName}</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {regulation.city} · {formatDate(regulation.date)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" onClick={() => openRegulation(regulation)}>
                    Открыть
                  </Button>
                  <Button onClick={() => handleDownload(regulation)}>Скачать</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        title={selected?.shortName ?? "Положение"}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        actions={
          selected ? (
            <Button onClick={() => handleDownload(selected)}>Скачать файл</Button>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-4 text-sm text-slate-600">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">Полное название</p>
              <p className="text-base font-medium text-slate-900">{selected.fullName}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Дата</p>
                <p className="font-medium text-slate-900">{formatDate(selected.date)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Город</p>
                <p className="font-medium text-slate-900">{selected.city}</p>
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">Файл</p>
              <p className="font-medium text-slate-900">{selected.file.name}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserRegulationsPage;
