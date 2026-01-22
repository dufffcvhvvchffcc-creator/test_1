import React, { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { initApp } from "./lib/api";
import LoginPage from "./pages/LoginPage";
import AdminBroadcastPage from "./pages/AdminBroadcastPage";
import AdminKanbanPage from "./pages/AdminKanbanPage";
import AdminRegulationsPage from "./pages/AdminRegulationsPage";
import AdminSettingsPage from "./pages/AdminSettingsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import UserNotificationsPage from "./pages/UserNotificationsPage";
import UserProfilePage from "./pages/UserProfilePage";
import UserRegulationsPage from "./pages/UserRegulationsPage";

const AppContent: React.FC = () => {
  const { session, setSession } = useAuth();
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    initApp().catch((err) => setInitError(err instanceof Error ? err.message : "Ошибка инициализации"));
  }, []);

  const navItems = useMemo(() => {
    if (!session) return [];
    if (session.role === "admin") {
      return [
        { label: "Пользователи", path: "/admin/users" },
        { label: "Положения", path: "/admin/regulations" },
        { label: "Рассылка", path: "/admin/broadcast" },
        { label: "CRM-Канбан", path: "/admin/kanban" },
        { label: "Настройки", path: "/admin/settings" }
      ];
    }
    return [
      { label: "Положения", path: "/user/regulations" },
      { label: "Уведомления", path: "/user/notifications" },
      { label: "Профиль", path: "/user/profile" }
    ];
  }, [session]);

  if (!session) {
    return (
      <div>
        {initError && (
          <div className="bg-amber-100 text-amber-800 text-sm px-4 py-2 text-center">
            {initError}
          </div>
        )}
        <LoginPage onLogin={setSession} />
      </div>
    );
  }

  return (
    <Layout
      title="LEVEL UP"
      subtitle={session.role === "admin" ? "Панель администратора" : "Личный кабинет"}
      navItems={navItems}
      onLogout={() => setSession(null)}
    >
      <Routes>
        {session.role === "admin" ? (
          <>
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/regulations" element={<AdminRegulationsPage />} />
            <Route path="/admin/broadcast" element={<AdminBroadcastPage />} />
            <Route path="/admin/kanban" element={<AdminKanbanPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="*" element={<Navigate to="/admin/users" replace />} />
          </>
        ) : (
          <>
            <Route path="/user/regulations" element={<UserRegulationsPage />} />
            <Route path="/user/notifications" element={<UserNotificationsPage />} />
            <Route path="/user/profile" element={<UserProfilePage />} />
            <Route path="*" element={<Navigate to="/user/regulations" replace />} />
          </>
        )}
      </Routes>
    </Layout>
  );
};

const App: React.FC = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
