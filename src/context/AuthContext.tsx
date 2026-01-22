import React, { createContext, useContext, useMemo, useState } from "react";
import type { Session } from "../types";
import { getSession, setSession } from "../lib/api";

interface AuthContextValue {
  session: Session | null;
  setSession: (session: Session | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionState, setSessionState] = useState<Session | null>(() => getSession());

  const updateSession = (session: Session | null) => {
    setSession(session);
    setSessionState(session);
  };

  const value = useMemo(() => ({ session: sessionState, setSession: updateSession }), [sessionState]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};
