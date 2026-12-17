import { useState, useCallback, useEffect, useMemo, useRef } from "react";

// Cuenta las partidas reiniciadas de un puzzle. Recargar la página no suma un intento.
export function useAttemptCounter(puzzleType: string, hash: string) {
  const key = useMemo(() => `intento_${puzzleType}_${hash}`, [puzzleType, hash]);

  const read = useCallback(() => {
    try {
      return Math.max(1, Number(localStorage.getItem(key)) || 1);
    } catch {
      return 1;
    }
  }, [key]);

  const [count, setCount] = useState(read);
  const mountedKey = useRef(key);

  useEffect(() => {
    if (mountedKey.current === key) return;
    mountedKey.current = key;
    setCount(read());
  }, [key, read]);

  const increment = useCallback(() => {
    setCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem(key, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [key]);

  return { count, increment };
}
