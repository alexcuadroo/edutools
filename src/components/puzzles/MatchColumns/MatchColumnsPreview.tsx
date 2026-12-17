import { Eye } from "lucide-react";
import MatchColumnsGame from "@/components/playable/MatchColumnsGame";
import { PreviewShell } from "@/components/puzzles/shared/PreviewShell";
import { usePuzzleStore } from "@/store/puzzle-store";
import { generateMatchColumnsPDF } from "@/lib/pdf/match-columns.ts";
import { matchColumnsResultToPlayData } from "@/lib/share/types";

export default function MatchColumnsPreview() {
  const { matchColumnsResult, matchColumnsTitle } = usePuzzleStore();
  if (!matchColumnsResult) return null;

  return (
    <PreviewShell
      type="match-columns"
      title={matchColumnsTitle || "Relacionar Columnas"}
      data={matchColumnsResultToPlayData(matchColumnsResult, matchColumnsTitle)}
      downloads={[
        {
          label: "PDF",
          options: [
            { label: "Ver en navegador", icon: Eye, onClick: () => generateMatchColumnsPDF(matchColumnsResult, "students", matchColumnsTitle, "preview") },
            { label: "Descargar sin soluciones", onClick: () => generateMatchColumnsPDF(matchColumnsResult, "students", matchColumnsTitle, "download") },
            { label: "Descargar con soluciones", onClick: () => generateMatchColumnsPDF(matchColumnsResult, "solution", matchColumnsTitle, "download") },
          ],
        },
      ]}
    >
      <MatchColumnsGame
        key={matchColumnsResult.matches.map((m) => m.word).join(",")}
        matches={matchColumnsResult.matches}
        shuffledDefinitions={matchColumnsResult.shuffledDefinitions}
        title={matchColumnsTitle}
      />
    </PreviewShell>
  );
}
