import RoscoGame from "@/components/playable/RoscoGame";
import { PreviewShell } from "@/components/puzzles/shared/PreviewShell";
import { roscoResultToPlayData } from "@/lib/share/types";
import { usePuzzleStore } from "@/store/puzzle-store";

export default function RoscoPreview() {
  const { roscoResult, roscoTitle } = usePuzzleStore();
  if (!roscoResult) return null;

  return (
    <PreviewShell type="rosco" title={roscoTitle || "Rosco"} data={roscoResultToPlayData(roscoResult, roscoTitle)}>
      <RoscoGame key={`${roscoTitle}-${roscoResult.durationSeconds}`} entries={roscoResult.entries} durationSeconds={roscoResult.durationSeconds} title={roscoTitle} />
    </PreviewShell>
  );
}
