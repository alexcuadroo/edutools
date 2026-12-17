import { useState } from "react";
import Card from "@/components/ui/Card";
import { usePuzzleStore } from "@/store/puzzle-store";
import { generateCrosswordPDF } from "@/lib/pdf/crossword";
import { downloadCrosswordPNG } from "@/lib/png/crossword";
import DownloadDropdown from "@/components/ui/DownloadDropdown";
import ShareModal from "@/components/ui/ShareModal";
import SavePuzzleButton from "@/components/auth/SavePuzzleButton";
import { Eye, Share2, Loader2 } from "lucide-react";
import { savePuzzle, buildPlayUrl } from "@/lib/share/api";
import { cwGridToPlayData } from "@/lib/share/types";
import { toast } from "react-toastify";
import { SolutionToggle } from "@/components/ui/SolutionToggle";
import CrosswordGame from "@/components/playable/CrosswordGame";
import { TryAsStudent } from "@/components/puzzles/shared/PreviewShell";
import { playDataToCWWords, playDataToCWNumbers } from "@/lib/share/types";

export default function CrosswordPreview() {
  const { crosswordResult, crosswordTitle } = usePuzzleStore();
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [sharing, setSharing] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const grid = crosswordResult;

  const handleShare = async () => {
    if (!grid || sharing) return;
    setSharing(true);
    try {
      const data = cwGridToPlayData(grid, crosswordTitle);
      const id = await savePuzzle({ type: "crossword", puzzle: data });
      const url = buildPlayUrl("crucigrama", id);
      setShareUrl(url);
      setShareOpen(true);
    } catch {
      toast.error("No se pudo generar el link para compartir");
    } finally {
      setSharing(false);
    }
  };

  if (!grid) return null;

  const across = grid.words.filter((w) => w.direction === "across");
  const down = grid.words.filter((w) => w.direction === "down");

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Previsualización</h2>
          <div className="flex items-center gap-2">
            <SavePuzzleButton
              type="crossword"
              title={crosswordTitle || "Crucigrama"}
              data={cwGridToPlayData(grid, crosswordTitle)}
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
                    { label: "Ver en navegador", icon: Eye, onClick: () => generateCrosswordPDF(grid, "blank", crosswordTitle, "preview") },
                    { label: "Descargar con pistas", onClick: () => generateCrosswordPDF(grid, "blank", crosswordTitle, "download") },
                    { label: "Descargar con soluciones", onClick: () => generateCrosswordPDF(grid, "solution", crosswordTitle, "download") },
                  ],
                },
                {
                  label: "PNG",
                  options: [
                    { label: "Con pistas", onClick: () => downloadCrosswordPNG(grid, "blank", crosswordTitle) },
                    { label: "Con soluciones", onClick: () => downloadCrosswordPNG(grid, "solution", crosswordTitle) },
                  ],
                },
              ]}
            />
          </div>
        </div>

        <div className="mb-4 flex justify-end">
          <SolutionToggle checked={showSolution} onChange={setShowSolution} />
        </div>

        <div className="preview-document flex justify-center bg-white">
          <div
            className="w-full"
            style={{
              display: "grid",
              maxWidth: grid.cols * 40,
              gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`,
              containerType: "inline-size",
            }}
          >
            {grid.grid.map((row, r) =>
              row.map((cell, c) => {
                const isBlack = cell === null;
                const num = grid.numbers.get(`${r},${c}`);

                return (
                  <div
                    key={`${r}-${c}`}
                    className="flex items-center justify-center font-mono select-none relative"
                    style={{
                      aspectRatio: "1",
                      backgroundColor: isBlack ? "#e5e5e5" : "white",
                      border: "1px solid #ddd",
                      fontSize: `${55 / grid.cols}cqw`,
                    }}
                  >
                    {!isBlack && showSolution && cell}
                    {!isBlack && num !== undefined && (
                      <span
                        className="absolute top-0 left-0.5 leading-none"
                        style={{ fontSize: `${28 / grid.cols}cqw` }}
                      >
                        {num}
                      </span>
                    )}
                  </div>
                );
              }),
            )}
          </div>
        </div>
      </Card>

      <TryAsStudent>
        {(() => {
          const play = cwGridToPlayData(grid, crosswordTitle);
          return <CrosswordGame grid={play.g} rows={play.r} cols={play.c} words={playDataToCWWords(play)} numbers={playDataToCWNumbers(play)} />;
        })()}
      </TryAsStudent>

      <div className="grid sm:grid-cols-2 gap-6">
        {across.length > 0 && (
          <Card>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Horizontales</h3>
            <ul className="space-y-1.5">
              {across.map((w) => (
                <li key={w.number} className="text-sm flex gap-2">
                  <span className="font-semibold text-indigo-600 shrink-0">{w.number}.</span>
                  <span>{w.clue}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
        {down.length > 0 && (
          <Card>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Verticales</h3>
            <ul className="space-y-1.5">
              {down.map((w) => (
                <li key={w.number} className="text-sm flex gap-2">
                  <span className="font-semibold text-indigo-600 shrink-0">{w.number}.</span>
                  <span>{w.clue}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {shareOpen && shareUrl && (
        <ShareModal
          url={shareUrl}
          title={crosswordTitle || "Crucigrama"}
          onClose={() => setShareOpen(false)}
        />
      )}
    </div>
  );
}
