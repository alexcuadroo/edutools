import WordleGame from "@/components/playable/WordleGame";
import { PreviewShell } from "@/components/puzzles/shared/PreviewShell";
import { wordleResultToPlayData } from "@/lib/share/types";
import { usePuzzleStore } from "@/store/puzzle-store";

export default function WordlePreview() {
  const { wordleResult, wordleTitle } = usePuzzleStore();
  if (!wordleResult) return null;

  return (
    <PreviewShell type="wordle" title={wordleTitle || "Cadenas de Palabras"} data={wordleResultToPlayData(wordleResult, wordleTitle)}>
      <WordleGame key={`${wordleTitle}-${wordleResult.words.map((entry) => entry.word).join("-")}`} words={wordleResult.words} title={wordleTitle} />
    </PreviewShell>
  );
}
