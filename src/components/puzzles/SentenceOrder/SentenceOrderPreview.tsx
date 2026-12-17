import { Eye } from "lucide-react";
import SentenceOrderGame from "@/components/playable/SentenceOrderGame";
import { PreviewShell, SolutionList } from "@/components/puzzles/shared/PreviewShell";
import { usePuzzleStore } from "@/store/puzzle-store";
import { generateSentenceOrderPDF } from "@/lib/pdf/sentence-order";
import { sentenceOrderResultToPlayData } from "@/lib/share/types";

export default function SentenceOrderPreview() {
  const { sentenceOrderResult, sentenceOrderTitle } = usePuzzleStore();
  if (!sentenceOrderResult) return null;

  const title = sentenceOrderTitle || "Ordenar Oración";
  return (
    <PreviewShell
      type="sentence-order"
      title={title}
      data={sentenceOrderResultToPlayData(sentenceOrderResult, sentenceOrderTitle)}
      downloads={[
        {
          label: "PDF",
          options: [
            { label: "Ver en navegador", icon: Eye, onClick: () => generateSentenceOrderPDF(sentenceOrderResult, "students", sentenceOrderTitle, "preview") },
            { label: "Descargar sin soluciones", onClick: () => generateSentenceOrderPDF(sentenceOrderResult, "students", sentenceOrderTitle, "download") },
            { label: "Descargar con soluciones", onClick: () => generateSentenceOrderPDF(sentenceOrderResult, "solution", sentenceOrderTitle, "download") },
          ],
        },
      ]}
      teacherInfo={<SolutionList heading="Oraciones" items={sentenceOrderResult.sentences.map((s) => ({ answer: s.original }))} />}
    >
      <SentenceOrderGame key={sentenceOrderResult.sentences.map((s) => s.shuffled.join(" ")).join("|")} sentences={sentenceOrderResult.sentences} />
    </PreviewShell>
  );
}
