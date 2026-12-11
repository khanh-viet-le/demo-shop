import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { SessionInfo } from "./types";

interface SessionContextValue {
  session: SessionInfo | null;
  setSession: (session: SessionInfo) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    api.getSession().then(setSession).catch(() => {
      setLoadError("Unable to connect to the shop server. Please refresh the page.");
    });
  }, []);

  return (
    <SessionContext.Provider value={{ session, setSession }}>
      {loadError !== "" && <p className="server-error" role="alert">{loadError}</p>}
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (context === null) {
    throw new Error("useSession must be used inside SessionProvider");
  }
  return context;
}
