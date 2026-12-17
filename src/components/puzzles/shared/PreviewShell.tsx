import { useState, type ReactNode } from "react";
import { Loader2, Share2 } from "lucide-react";
import { toast } from "react-toastify";
import Card from "@/components/ui/Card";
import ShareModal from "@/components/ui/ShareModal";
import DownloadDropdown from "@/components/ui/DownloadDropdown";
import type { DownloadGroup } from "@/components/ui/DownloadDropdown.types";
import SavePuzzleButton from "@/components/auth/SavePuzzleButton";
import { buildPlayUrl, savePuzzle } from "@/lib/share/api";
import { PUZZLE_TYPE_TO_SLUG } from "@/lib/puzzles/slugs";
import type { PlayablePuzzleType } from "@/lib/share/types";

interface PreviewShellProps {
  type: PlayablePuzzleType;
  /** Título del puzzle (para guardar y compartir). */
  title: string;
  /** Datos en formato de juego (PlayData), los mismos que recibe el alumno. */
  data: unknown;
  downloads?: DownloadGroup[];
  /** El juego tal como lo verá el alumno. */
  children: ReactNode;
  /** Información solo para el docente (soluciones, listas), debajo del juego. */
  teacherInfo?: ReactNode;
}

// Vista previa común: acciones (Guardar · Compartir · Descargar) + el mismo juego que juega el alumno.
export function PreviewShell({ type, title, data, downloads, children, teacherInfo }: PreviewShellProps) {
  const [sharing, setSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  const share = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const id = await savePuzzle({ type, puzzle: data });
      setShareUrl(buildPlayUrl(PUZZLE_TYPE_TO_SLUG[type], id));
    } catch {
      toast.error("No se pudo generar el link para compartir");
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Vista del alumno</h2>
            <p className="text-xs text-gray-500">Probalo: es exactamente lo que verán al abrir el enlace.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {downloads && <DownloadDropdown groups={downloads} />}
            <SavePuzzleButton type={type} title={title} data={data} />
            <button
              type="button"
              onClick={share}
              disabled={sharing}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sharing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
              {sharing ? "Generando..." : "Compartir"}
            </button>
          </div>
        </div>
        {children}
      </Card>
      {teacherInfo}
      {shareUrl && <ShareModal url={shareUrl} title={title} onClose={() => setShareUrl("")} />}
    </div>
  );
}

// Lista de soluciones para el docente, plegable para no espiar mientras prueba.
export function SolutionList({ heading, items }: { heading: string; items: { answer: string; detail?: string }[] }) {
  return (
    <Card>
      <details>
        <summary className="cursor-pointer text-sm font-semibold text-gray-900">{heading} ({items.length})</summary>
        <ol className="mt-3 space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="flex gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm">
              <span className="shrink-0 font-semibold text-primary">{i + 1}.</span>
              <span>
                <strong className="font-semibold text-gray-900">{item.answer}</strong>
                {item.detail && <span className="text-gray-500"> — {item.detail}</span>}
              </span>
            </li>
          ))}
        </ol>
      </details>
    </Card>
  );
}

// Sección plegable con el juego real, para vistas previas que muestran la hoja imprimible o un editor.
export function TryAsStudent({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
      >
        <span>
          <span className="block text-lg font-semibold text-gray-900">Probar como alumno</span>
          <span className="block text-xs text-gray-500">Jugalo igual que lo verán al abrir el enlace.</span>
        </span>
        <span className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-sm font-semibold text-primary">{open ? "Cerrar" : "Probar"}</span>
      </button>
      {open && <div className="mt-5 border-t border-gray-100 pt-5">{children}</div>}
    </Card>
  );
}
