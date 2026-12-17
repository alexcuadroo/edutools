import { useState } from "react";
import Card from "@/components/ui/Card";
import DownloadDropdown from "@/components/ui/DownloadDropdown";
import ShareModal from "@/components/ui/ShareModal";
import SavePuzzleButton from "@/components/auth/SavePuzzleButton";
import { usePuzzleStore } from "@/store/puzzle-store";
import { fillBlanksGenerator } from "@/lib/puzzles/fill-blanks/generator";
import { generateFillBlanksPDF } from "@/lib/pdf/fill-blanks";
import { savePuzzle, buildPlayUrl } from "@/lib/share/api";
import { fillBlanksResultToPlayData } from "@/lib/share/types";
import { Eye, MousePointerClick, Share2, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import FillBlanksGame from "@/components/playable/FillBlanksGame";
import { TryAsStudent } from "@/components/puzzles/shared/PreviewShell";

export default function FillBlanksPreview() {
  const { fillBlanksResult, setFillBlanksResult, fillBlanksTitle } = usePuzzleStore();
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [sharing, setSharing] = useState(false);

  if (!fillBlanksResult) return null;

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const data = fillBlanksResultToPlayData(fillBlanksResult, fillBlanksTitle);
      const id = await savePuzzle({ type: "fill-blanks", puzzle: data });
      const url = buildPlayUrl("rellenar-huecos", id);
      setShareUrl(url);
      setShareOpen(true);
    } catch {
      toast.error("No se pudo generar el link para compartir");
    } finally {
      setSharing(false);
    }
  };

  const handleToggleBlank = (tokenIndex: number) => {
    const updated = fillBlanksGenerator.toggleBlank(fillBlanksResult, tokenIndex);
    setFillBlanksResult(updated);
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Previsualización</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">
              <span className="font-medium text-indigo-600">{fillBlanksResult.blanks.length}</span> huecos
            </span>
            <SavePuzzleButton
              type="fill-blanks"
              title={fillBlanksTitle || "Rellenar Huecos"}
              data={fillBlanksResultToPlayData(fillBlanksResult, fillBlanksTitle)}
            />
            <button
              onClick={handleShare}
              disabled={sharing}
              className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary-hover transition-colors border border-primary font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sharing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
              {sharing ? "Generando..." : "Compartir"}
            </button>
            <DownloadDropdown
              groups={[
                {
                  label: "PDF",
                  options: [
                    {
                      label: "Ver en navegador",
                      icon: Eye,
                      onClick: () => generateFillBlanksPDF(fillBlanksResult, "students", fillBlanksTitle, "preview"),
                    },
                    {
                      label: "Descargar con huecos",
                      onClick: () => generateFillBlanksPDF(fillBlanksResult, "students", fillBlanksTitle, "download"),
                    },
                    {
                      label: "Descargar con solución",
                      onClick: () => generateFillBlanksPDF(fillBlanksResult, "solution", fillBlanksTitle, "download"),
                    },
                  ],
                },
              ]}
            />
          </div>
        </div>

        <p className="mb-3 flex items-start gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-[#4b3d66]">
          <MousePointerClick className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>Tocá una palabra subrayada para convertirla en hueco. Tocá un hueco para volver a mostrar la palabra.</span>
        </p>
        <div className="bg-gray-50 rounded-lg p-4 leading-loose">
          {fillBlanksResult.tokens.map((token) => {
            const isBlank = fillBlanksResult.blanks.some(
              (b) => b.tokenIndex === token.index
            );

            if (token.type === "space") {
              return <span key={token.index}>{token.value}</span>;
            }

            if (token.type === "punctuation") {
              return (
                <span key={token.index} className="text-gray-700">
                  {token.value}
                </span>
              );
            }

            const isClickable = token.value.length >= 3 && token.value.length <= 12;

            if (isBlank) {
              return (
                <button
                  key={token.index}
                  type="button"
                  onClick={() => handleToggleBlank(token.index)}
                  aria-label={`Hueco: ${token.value}. Tocá para quitarlo`}
                  className="inline-block min-w-12 px-2 py-0.5 mx-0.5 bg-brand-100 border-2 border-dashed border-primary/60 rounded text-primary font-semibold cursor-pointer hover:bg-brand-200 transition-colors"
                >
                  {token.value}
                </button>
              );
            }

            if (!isClickable) return <span key={token.index}>{token.value}</span>;

            return (
              <button
                key={token.index}
                type="button"
                onClick={() => handleToggleBlank(token.index)}
                className="cursor-pointer rounded px-0.5 underline decoration-brand-200 decoration-dotted decoration-2 underline-offset-4 transition-colors hover:bg-brand-100 hover:decoration-primary"
              >
                {token.value}
              </button>
            );
          })}
        </div>
      </Card>

      {fillBlanksResult.blanks.length > 0 && (
        <TryAsStudent>
          {(() => {
            const play = fillBlanksResultToPlayData(fillBlanksResult, fillBlanksTitle);
            return <FillBlanksGame key={play.b.map((b) => b.i).join(",")} text={play.txt} blanks={play.b.map((b) => ({ tokenIndex: b.i, word: b.w }))} options={play.o} />;
          })()}
        </TryAsStudent>
      )}

      {fillBlanksResult.blanks.length > 0 && (
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Respuestas</h2>
          <p className="text-xs text-gray-500 mb-3">
            Palabras correctas mezcladas con distractores
          </p>
          <div className="flex flex-wrap gap-2">
            {fillBlanksResult.options.map((option, i) => {
              const isCorrect = fillBlanksResult.blanks.some(
                (b) => b.word.toLowerCase() === option.toLowerCase()
              );
              return (
                <span
                  key={i}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                    isCorrect
                      ? "bg-green-100 text-green-700 border border-green-200"
                      : "bg-gray-100 text-gray-600 border border-gray-200"
                  }`}
                >
                  {option}
                </span>
              );
            })}
          </div>
          <p className="text-xs text-gray-400 mt-3">
            Verde = respuesta correcta | Gris = distractor
          </p>
        </Card>
      )}

      {shareOpen && shareUrl && (
        <ShareModal
          url={shareUrl}
          title={fillBlanksTitle || "Rellenar Huecos"}
          onClose={() => setShareOpen(false)}
        />
      )}
    </div>
  );
}
