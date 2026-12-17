import type { ReactNode } from "react";
import { ViewTransition } from "react";
import { Sparkles } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import { usePuzzleStore } from "@/store/puzzle-store";

interface PuzzlePageLayoutProps {
  title: string;
  description: string;
  icon?: ReactNode;
  input: ReactNode;
  preview: ReactNode;
  /** Formularios muy anchos (como la tabla del Rosco) van arriba de la vista previa. */
  stacked?: boolean;
}

export default function PuzzlePageLayout({
  title,
  description,
  icon,
  input,
  preview,
  stacked = false,
}: PuzzlePageLayoutProps) {
  const { loading } = usePuzzleStore();

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} icon={icon} />

      <div className={stacked ? "space-y-6" : "grid gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start"}>
        <div className={stacked ? "" : "lg:sticky lg:top-20"}>{input}</div>

        <div className="min-w-0">
          {loading && <Spinner label="Generando..." />}
          {/* Si la vista previa todavía no existe, mostramos un lugar reservado (solo en dos columnas). */}
          <div className="peer">
            <ViewTransition name="puzzle-preview">{preview}</ViewTransition>
          </div>
          {!stacked && !loading && (
            <div className="hidden min-h-64 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#e2daee] bg-white/60 p-8 text-center lg:peer-empty:flex">
              <Sparkles className="h-6 w-6 text-brand-200" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-600">La vista previa aparece acá</p>
              <p className="text-xs text-gray-400">Completá el formulario y tocá Generar, o probá con «Cargar ejemplo».</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
