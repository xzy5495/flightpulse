"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { VisaCredentialId } from "@/types/visa";

const STORAGE_KEY = "flightpulse.visa-preferences.v1";

type Persisted = {
  credentials: VisaCredentialId[];
  eligibleOnly: boolean;
};

function isVisaCredentialId(id: unknown): id is VisaCredentialId {
  return (
    id === "cn_passport" ||
    id === "us_visa" ||
    id === "schengen" ||
    id === "jp_visa"
  );
}

type VisaPreferencesValue = {
  credentials: ReadonlySet<VisaCredentialId>;
  toggleCredential: (id: VisaCredentialId) => void;
  hasCredential: (id: VisaCredentialId) => boolean;
  eligibleOnly: boolean;
  setEligibleOnly: (v: boolean) => void;
};

const VisaPreferencesContext = createContext<VisaPreferencesValue | null>(
  null,
);

export function VisaPreferencesProvider({ children }: { children: ReactNode }) {
  const [credentials, setCredentials] = useState<VisaCredentialId[]>([]);
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as Persisted;
        if (Array.isArray(p.credentials)) {
          setCredentials(
            p.credentials.filter((c): c is VisaCredentialId =>
              isVisaCredentialId(c),
            ),
          );
        }
        if (typeof p.eligibleOnly === "boolean") {
          setEligibleOnly(p.eligibleOnly);
        }
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: Persisted = {
      credentials: [...credentials].sort(),
      eligibleOnly,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [credentials, eligibleOnly, hydrated]);

  const toggleCredential = useCallback((id: VisaCredentialId) => {
    setCredentials((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const credSet = useMemo(() => new Set(credentials), [credentials]);

  const value = useMemo(
    (): VisaPreferencesValue => ({
      credentials: credSet,
      toggleCredential,
      hasCredential: (id) => credSet.has(id),
      eligibleOnly,
      setEligibleOnly,
    }),
    [credSet, toggleCredential, eligibleOnly],
  );

  return (
    <VisaPreferencesContext.Provider value={value}>
      {children}
    </VisaPreferencesContext.Provider>
  );
}

export function useVisaPreferences(): VisaPreferencesValue {
  const ctx = useContext(VisaPreferencesContext);
  if (!ctx) {
    throw new Error(
      "useVisaPreferences must be used within VisaPreferencesProvider",
    );
  }
  return ctx;
}
