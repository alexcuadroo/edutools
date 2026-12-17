import { Eye } from "lucide-react";
import HangmanGame from "@/components/playable/HangmanGame";
import { PreviewShell, SolutionList } from "@/components/puzzles/shared/PreviewShell";
import { usePuzzleStore } from "@/store/puzzle-store";
import { generateHangmanPDF } from "@/lib/pdf/hangman";
import { hangmanResultToPlayData } from "@/lib/share/types";

export default function HangmanPreview() {
  const { hangmanResult, hangmanTitle } = usePuzzleStore();
  if (!hangmanResult) return null;

  const title = hangmanTitle || "Adivina la Palabra";
  return (
    <PreviewShell
      type="hangman"
      title={title}
      data={hangmanResultToPlayData(hangmanResult, hangmanTitle)}
      downloads={[
        {
          label: "PDF",
          options: [
            { label: "Ver en navegador", icon: Eye, onClick: () => generateHangmanPDF(hangmanResult, "students", hangmanTitle, "preview") },
            { label: "Descargar sin soluciones", onClick: () => generateHangmanPDF(hangmanResult, "students", hangmanTitle, "download") },
            { label: "Descargar con soluciones", onClick: () => generateHangmanPDF(hangmanResult, "solution", hangmanTitle, "download") },
          ],
        },
      ]}
      teacherInfo={<SolutionList heading="Palabras" items={hangmanResult.words.map((w) => ({ answer: w.word, detail: w.clue }))} />}
    >
      <HangmanGame key={hangmanResult.words.map((w) => w.word).join(",")} words={hangmanResult.words} maxAttempts={hangmanResult.maxAttempts} />
    </PreviewShell>
  );
}
