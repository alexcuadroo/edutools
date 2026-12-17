import { Eye } from "lucide-react";
import MemoryGame from "@/components/playable/MemoryGame";
import { PreviewShell } from "@/components/puzzles/shared/PreviewShell";
import { usePuzzleStore } from "@/store/puzzle-store";
import { generateMemoryPDF } from "@/lib/pdf/memory.ts";
import { memoryResultToPlayData } from "@/lib/share/types";

export default function MemoryPreview() {
  const { memoryResult, memoryTitle } = usePuzzleStore();
  if (!memoryResult) return null;

  return (
    <PreviewShell
      type="memory"
      title={memoryTitle || "Memoria"}
      data={memoryResultToPlayData(memoryResult, memoryTitle)}
      downloads={[
        {
          label: "PDF",
          options: [
            { label: "Ver en navegador", icon: Eye, onClick: () => generateMemoryPDF(memoryResult, "students", memoryTitle, "preview") },
            { label: "Descargar sin soluciones", onClick: () => generateMemoryPDF(memoryResult, "students", memoryTitle, "download") },
            { label: "Descargar con soluciones", onClick: () => generateMemoryPDF(memoryResult, "solution", memoryTitle, "download") },
          ],
        },
      ]}
    >
      <MemoryGame key={memoryResult.cards.map((c) => c.id).join(",")} cards={memoryResult.cards} pairs={memoryResult.pairs} title={memoryTitle} />
    </PreviewShell>
  );
}
