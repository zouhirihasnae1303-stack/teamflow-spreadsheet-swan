import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import type { HistoryEntry } from "./types";

type SessionValue = {
  entries: HistoryEntry[];
  addEntry: (entry: Omit<HistoryEntry, "id" | "time">) => void;
  reset: () => void;
};

const SessionContext = createContext<SessionValue | null>(null);

/**
 * Historique de la session : en mémoire uniquement (état React).
 * Rien n'est écrit dans le stockage du navigateur ; tout disparaît au rechargement.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const counter = useRef(0);

  const addEntry = useCallback((entry: Omit<HistoryEntry, "id" | "time">) => {
    counter.current += 1;
    const id = `S-${String(counter.current).padStart(4, "0")}`;
    setEntries((prev) => [{ ...entry, id, time: Date.now() }, ...prev]);
  }, []);

  const reset = useCallback(() => {
    counter.current = 0;
    setEntries([]);
  }, []);

  const value = useMemo(() => ({ entries, addEntry, reset }), [entries, addEntry, reset]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession doit être utilisé dans SessionProvider");
  return value;
}
