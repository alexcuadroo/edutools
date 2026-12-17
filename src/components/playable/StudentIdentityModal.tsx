import { Fragment, useEffect, useRef, useState, ViewTransition, type FragmentInstance } from "react";

export function StudentIdentityModal({
  alias,
  onConfirm,
}: {
  alias: string;
  onConfirm: (alias: string) => void;
}) {
  const [value, setValue] = useState(alias);
  const fragmentRef = useRef<FragmentInstance>(null);

  useEffect(() => {
    fragmentRef.current?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" role="dialog" aria-modal="true" aria-labelledby="student-identity-title">
      <ViewTransition name="student-identity-modal">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onConfirm(value);
          }}
          className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
        >
          <Fragment ref={fragmentRef}>
            <h1 id="student-identity-title" className="text-xl font-bold text-gray-900">¿Cómo te llamamos?</h1>
            <p className="mt-2 text-sm text-gray-600">Tu docente verá este apodo. Lo recordamos para tus próximos juegos.</p>
            <label className="mt-5 block text-sm font-medium text-gray-800">
              Apodo
              <input
                value={value}
                onChange={(event) => setValue(event.target.value)}
                maxLength={40}
                className="input-field mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5"
              />
            </label>
            <button
              type="submit"
              className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-hover cursor-pointer"
            >
              Empezar
            </button>
          </Fragment>
        </form>
      </ViewTransition>
    </div>
  );
}
