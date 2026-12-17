import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ProgressPuzzleType, ProgressSnapshot } from "@/lib/progress/types";

const ADJECTIVES = ["Ágil", "Brillante", "Curioso", "Valiente", "Veloz", "Astuto", "Sabio", "Alegre", "Audaz", "Tranquilo", "Genial", "Atento"];
const ANIMALS = ["Zorro", "León", "Nutria", "Búho", "Tigre", "Delfín", "Panda", "Halcón", "Koala", "Lobo", "Pingüino", "Jaguar"];
// Apodo compartido entre puzzles: el alumno lo elige una sola vez.
const ALIAS_KEY = "edutools-alias";

function randomAlias() {
  const random = (max: number) => crypto.getRandomValues(new Uint32Array(1))[0]! % max;
  const pick = (items: string[]) => items[random(items.length)]!;
  // 144 combinaciones × 90 números: muy poco probable que se repita en una clase.
  return `${pick(ANIMALS)} ${pick(ADJECTIVES)} ${10 + random(90)}`;
}

function readSavedAlias(): string | null {
  try {
    return localStorage.getItem(ALIAS_KEY);
  } catch {
    return null;
  }
}

export function useLiveProgress(id: string | undefined, type: ProgressPuzzleType, snapshot: ProgressSnapshot) {
  const storageKey = useMemo(() => `edutools-progress:${id}`, [id]);
  const [identity, setIdentity] = useState<{ participantId: string; alias: string } | null>(() => {
    if (!id) return null;
    try {
      const saved = sessionStorage.getItem(`edutools-progress:${id}`);
      const participantId = saved ? (JSON.parse(saved) as { participantId: string }).participantId : crypto.randomUUID();
      return { participantId, alias: readSavedAlias() ?? randomAlias() };
    } catch {
      return { participantId: crypto.randomUUID(), alias: readSavedAlias() ?? randomAlias() };
    }
  });
  const [confirmed, setConfirmed] = useState(() => readSavedAlias() !== null);
  const snapshotRef = useRef(snapshot);
  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  const report = useCallback(async () => {
    if (!id || !identity || !confirmed) return;
    await fetch(`/api/progress/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...identity, type, ...snapshotRef.current }) }).catch(() => undefined);
  }, [confirmed, id, identity, type]);

  useEffect(() => { void report(); }, [report]);
  useEffect(() => {
    const timer = window.setInterval(() => void report(), 10_000);
    return () => window.clearInterval(timer);
  }, [report]);

  const confirm = (alias: string) => {
    if (!identity) return;
    const next = { ...identity, alias: alias.trim().slice(0, 40) || identity.alias };
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
      localStorage.setItem(ALIAS_KEY, next.alias);
    } catch {
      // La sesión puede bloquear storage en navegación privada.
    }
    setIdentity(next);
    setConfirmed(true);
  };
  const change = () => setConfirmed(false);
  return { alias: identity?.alias ?? "", confirmed, confirm, change };
}
