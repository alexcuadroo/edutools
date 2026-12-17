import { useEffect, useState } from "react";

const PREFIX = "edutools-draft:";

/**
 * Igual que useState, pero guarda el valor en localStorage para que el docente
 * no pierda lo que escribió si recarga o vuelve atrás.
 */
export function useDraft<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(PREFIX + key);
      if (saved !== null) return JSON.parse(saved) as T;
    } catch {
      // Storage bloqueado o JSON inválido: usamos el valor inicial.
    }
    return typeof initial === "function" ? (initial as () => T)() : initial;
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
      } catch {
        // Sin espacio o storage bloqueado: el borrador simplemente no se guarda.
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [key, value]);

  return [value, setValue] as const;
}
