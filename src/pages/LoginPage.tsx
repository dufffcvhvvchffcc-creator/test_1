import React, { useState } from "react";
import Button from "../components/Button";
import Input from "../components/Input";
import { login } from "../lib/api";
import type { Session } from "../types";

interface LoginPageProps {
  onLogin: (session: Session) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { session } = await login(email.trim(), password);
      onLogin(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка входа");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-4xl rounded-3xl bg-white shadow-card">
        <div className="grid grid-cols-1 gap-8 p-8 md:grid-cols-[240px_1fr]">
          <div className="flex flex-col items-center justify-center gap-4 md:items-start">
            <img src="/logo.svg" alt="LEVEL UP" className="h-16 w-16 rounded-2xl" />
            <div className="text-center md:text-left">
              <h1 className="text-2xl font-semibold text-slate-900">Вход</h1>
              <p className="mt-2 text-sm text-slate-500">
                “LEVEL UP: Положения + Рассылки + CRM-Канбан”
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@mail.ru"
              required
            />
            <Input
              label="Пароль"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••"
              required
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? "Входим..." : "Войти"}
            </Button>
            <div className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-500">
              <p className="font-medium text-slate-700">Тестовые учетные записи</p>
              <p>Admin: admin@levelup.ru / 0000</p>
              <p>User: shilonosov97@mail.ru / 0000</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
