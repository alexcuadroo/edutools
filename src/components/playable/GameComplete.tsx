import { RotateCcw, Trophy } from "lucide-react";

interface GameCompleteProps {
  title?: string;
  detail: string;
  onReplay?: () => void;
}

const CONFETTI_COLORS = ["#8b65c5", "#518464", "#f59e0b", "#ec4899", "#38bdf8", "#c6afe2"];

// Pantalla de cierre común a todos los juegos: resultado, festejo y "Jugar de nuevo".
export function GameComplete({ title = "¡Lo lograste!", detail, onReplay }: GameCompleteProps) {
  return (
    <div role="status" className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-linear-to-br from-emerald-50 via-white to-brand-50 px-4 py-6 text-center shadow-sm">
      <div className="pointer-events-none absolute inset-0 motion-reduce:hidden" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <span
            key={i}
            className="game-confetti absolute top-0 block h-2.5 w-1.5 rounded-sm"
            style={{
              left: `${(i * 37) % 100}%`,
              backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animationDelay: `${(i % 6) * 90}ms`,
              animationDuration: `${1100 + (i % 5) * 160}ms`,
            }}
          />
        ))}
      </div>
      <Trophy className="relative mx-auto h-10 w-10 text-amber-500" aria-hidden="true" />
      <p className="relative mt-2 text-xl font-extrabold tracking-tight text-[#282332]">{title}</p>
      <p className="relative mt-1 text-sm text-gray-600">{detail}</p>
      {onReplay && (
        <button
          type="button"
          onClick={onReplay}
          className="relative mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Jugar de nuevo
        </button>
      )}
    </div>
  );
}

// Instrucción de una línea bajo el título de cada juego.
export function GameHint({ children }: { children: React.ReactNode }) {
  return <p className="-mt-3 text-center text-sm text-gray-500">{children}</p>;
}
