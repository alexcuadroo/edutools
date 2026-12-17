interface SolutionToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

// Interruptor para que el docente vea u oculte la solución en la vista previa.
export function SolutionToggle({ checked, onChange }: SolutionToggleProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-gray-700">
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-6 w-10 rounded-full bg-gray-300 transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4"
      />
      Mostrar solución
    </label>
  );
}
