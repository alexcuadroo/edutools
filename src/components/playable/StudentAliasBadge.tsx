import { UserRound } from "lucide-react";

interface StudentAliasBadgeProps {
  alias: string;
  onChange?: () => void;
}

export function StudentAliasBadge({ alias, onChange }: StudentAliasBadgeProps) {
  return (
    <p className="inline-flex max-w-full items-center gap-1.5 text-xs text-gray-500">
      <UserRound className="h-3.5 w-3.5 shrink-0 text-gray-400" aria-hidden="true" />
      <span>Jugás como</span>
      <span className="truncate font-medium text-gray-600">{alias}</span>
      {onChange && (
        <button type="button" onClick={onChange} className="cursor-pointer rounded px-1 font-medium text-primary underline decoration-brand-200 underline-offset-2 hover:text-primary-hover">
          Cambiar
        </button>
      )}
    </p>
  );
}
