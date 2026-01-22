import React, { useEffect, useState } from "react";
import Button from "../components/Button";
import Input from "../components/Input";
import { getMe, updateMe } from "../lib/api";
import { formatDateTime } from "../lib/utils";
import type { User } from "../types";

const UserProfilePage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMe().then(setUser).catch(() => undefined);
  }, []);

  const handleChange = (field: keyof User, value: string) => {
    if (!user) return;
    setUser({ ...user, [field]: value });
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const updated = await updateMe({ name: user.name, phone: user.phone, city: user.city });
      setUser(updated);
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return <div className="rounded-2xl bg-white p-6 shadow-card">Загрузка...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Профиль</h2>
        <p className="text-sm text-slate-500">Ваши данные можно обновить здесь.</p>
      </div>

      <div className="grid gap-4 rounded-2xl bg-white p-6 shadow-card">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Имя" value={user.name} onChange={(e) => handleChange("name", e.target.value)} />
          <Input
            label="Телефон"
            value={user.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
          />
        </div>
        <Input label="Город" value={user.city} onChange={(e) => handleChange("city", e.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" value={user.email} readOnly className="bg-slate-100" />
          <Input
            label="Дата регистрации"
            value={formatDateTime(user.registeredAt)}
            readOnly
            className="bg-slate-100"
          />
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Сохраняем..." : "Сохранить"}
        </Button>
      </div>
    </div>
  );
};

export default UserProfilePage;
