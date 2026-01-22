import React, { useEffect, useState } from "react";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import Input from "../components/Input";
import Modal from "../components/Modal";
import { createRegulation, deleteRegulation, getAdminRegulations, updateRegulation } from "../lib/api";
import { formatDate, toDataUrl } from "../lib/utils";
import type { Regulation, RegulationFile } from "../types";

const emptyForm = {
  fullName: "",
  shortName: "",
  date: "",
  city: "",
  file: null as RegulationFile | null
};

const AdminRegulationsPage: React.FC = () => {
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Regulation | null>(null);
  const [form, setForm] = useState(emptyForm);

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

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpenForm(true);
  };

  const openEdit = (regulation: Regulation) => {
    setEditing(regulation);
    setForm({
      fullName: regulation.fullName,
      shortName: regulation.shortName,
      date: regulation.date,
      city: regulation.city,
      file: regulation.file
    });
    setOpenForm(true);
  };

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    const result = await toDataUrl(file);
    setForm((prev) => ({ ...prev, file: result }));
  };

  const handleSubmit = async () => {
    if (!form.file) return;
    if (editing) {
      await updateRegulation(editing.id, { ...form, file: form.file });
    } else {
      await createRegulation({ ...form, file: form.file });
    }
    setOpenForm(false);
    await loadData();
  };

  const handleDelete = async (regulation: Regulation) => {
    await deleteRegulation(regulation.id);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Положения</h2>
          <p className="text-sm text-slate-500">Создавайте и обновляйте документы.</p>
        </div>
        <Button onClick={openCreate}>Создать положение</Button>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-6 shadow-card">Загрузка...</div>
      ) : regulations.length === 0 ? (
        <EmptyState title="Положений пока нет" description="Создайте первое положение для пользователей." />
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
                  <Button variant="secondary" onClick={() => openEdit(regulation)}>
                    Редактировать
                  </Button>
                  <Button variant="ghost" onClick={() => handleDelete(regulation)}>
                    Удалить
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        title={editing ? "Редактировать положение" : "Новое положение"}
        open={openForm}
        onClose={() => setOpenForm(false)}
        actions={
          <Button onClick={handleSubmit} disabled={!form.file}>
            {editing ? "Сохранить" : "Создать"}
          </Button>
        }
      >
        <div className="grid gap-4">
          <Input
            label="Полное название"
            value={form.fullName}
            onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
          />
          <Input
            label="Короткое название"
            value={form.shortName}
            onChange={(e) => setForm((prev) => ({ ...prev, shortName: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Дата"
              type="date"
              value={form.date}
              onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
            />
            <Input
              label="Город"
              value={form.city}
              onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
            />
          </div>
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            Файл (pdf/doc)
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 py-2"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            {form.file && <span className="text-xs text-slate-500">{form.file.name}</span>}
          </label>
        </div>
      </Modal>
    </div>
  );
};

export default AdminRegulationsPage;
