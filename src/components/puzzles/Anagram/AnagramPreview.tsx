import { Eye } from "lucide-react";
import AnagramGame from "@/components/playable/AnagramGame";
import { PreviewShell, SolutionList } from "@/components/puzzles/shared/PreviewShell";
import { usePuzzleStore } from "@/store/puzzle-store";
import { generateAnagramPDF } from "@/lib/pdf/anagram";
import { anagramResultToPlayData } from "@/lib/share/types";

export default function AnagramPreview() {
  const { anagramResult, anagramTitle } = usePuzzleStore();
  if (!anagramResult) return null;

  const title = anagramTitle || "Anagrama";
  return (
    <PreviewShell
      type="anagram"
      title={title}
      data={anagramResultToPlayData(anagramResult, anagramTitle)}
      downloads={[
        {
          label: "PDF",
          options: [
            { label: "Ver en navegador", icon: Eye, onClick: () => generateAnagramPDF(anagramResult, "students", anagramTitle, "preview") },
            { label: "Descargar sin soluciones", onClick: () => generateAnagramPDF(anagramResult, "students", anagramTitle, "download") },
            { label: "Descargar con soluciones", onClick: () => generateAnagramPDF(anagramResult, "solution", anagramTitle, "download") },
          ],
        },
      ]}
      teacherInfo={<SolutionList heading="Palabras" items={anagramResult.words.map((w) => ({ answer: w.word, detail: w.clue }))} />}
    >
      <AnagramGame key={anagramResult.words.map((w) => w.scrambled).join(",")} words={anagramResult.words} />
    </PreviewShell>
  );
}
