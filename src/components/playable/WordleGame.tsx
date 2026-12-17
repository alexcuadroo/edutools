import { Fragment, useEffect, useMemo, useRef, useState, startTransition, addTransitionType, ViewTransition, type FragmentInstance } from "react";
import { ArrowRight, Delete } from "lucide-react";
import { GameComplete } from "@/components/playable/GameComplete";
import { normalizeWordleWord } from "@/lib/puzzles/wordle/generator";
import type { WordleEntry } from "@/lib/puzzles/wordle/types";
import type { ProgressSnapshot } from "@/lib/progress/types";

type LetterState = "correct" | "present" | "absent";

interface Guess {
  word: string;
  states: LetterState[];
}

interface WordleGameProps {
  words: WordleEntry[];
  title?: string;
  onProgress?: (progress: ProgressSnapshot) => void;
}

const MAX_GUESSES = 5;
const KEYBOARD_ROWS = ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"];

const STATE_CLASS: Record<LetterState, string> = {
  correct: "border-emerald-600 bg-emerald-600 text-white",
  present: "border-amber-500 bg-amber-500 text-white",
  absent: "border-slate-500 bg-slate-500 text-white",
};

function evaluateGuess(guess: string, answer: string): LetterState[] {
  const states: LetterState[] = Array<LetterState>(answer.length).fill("absent");
  const remaining = answer.split("");
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) {
      states[i] = "correct";
      remaining[i] = "";
    }
  }
  for (let i = 0; i < answer.length; i++) {
    if (states[i] !== "correct") {
      const found = remaining.indexOf(guess[i]!);
      if (found >= 0) {
        states[i] = "present";
        remaining[found] = "";
      }
    }
  }
  return states;
}

export default function WordleGame({ words, title, onProgress }: WordleGameProps) {
  const [round, setRound] = useState(0);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [solvedCount, setSolvedCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeRowRef = useRef<FragmentInstance>(null);

  const current = words[round]!;
  const answer = normalizeWordleWord(current.word);
  const wordLength = answer.length;
  const won = guesses.some((guess) => guess.word === answer);
  const roundFinished = won || guesses.length === MAX_GUESSES;
  const allFinished = roundFinished && round === words.length - 1;

  const keyboard = useMemo(() => {
    const states = new Map<string, LetterState>();
    const rank = { absent: 1, present: 2, correct: 3 };
    guesses.forEach((guess) =>
      guess.word.split("").forEach((letter, i) => {
        const next = guess.states[i]!;
        if (!states.has(letter) || rank[next] > rank[states.get(letter)!]) {
          states.set(letter, next);
        }
      })
    );
    return states;
  }, [guesses]);

  useEffect(() => {
    onProgress?.({
      correctItems: words
        .slice(0, round)
        .map((entry) => entry.word)
        .concat(won ? [current.word] : []),
      incorrectItems: words
        .slice(0, round)
        .map((entry) => entry.word)
        .concat(roundFinished && !won ? [current.word] : []),
      total: words.length,
      completed: allFinished,
    });
  }, [allFinished, current.word, onProgress, round, roundFinished, won, words]);

  useEffect(() => {
    if (!roundFinished) inputRef.current?.focus();
  }, [roundFinished, guesses.length, round]);

  useEffect(() => {
    activeRowRef.current?.scrollIntoView();
  }, [guesses.length]);

  const typeLetter = (letter: string) => {
    if (roundFinished) return;
    setError("");
    setValue((current) => (normalizeWordleWord(current).length < wordLength ? current + letter : current));
  };

  const deleteLetter = () => {
    if (roundFinished) return;
    setError("");
    setValue((current) => current.slice(0, -1));
  };

  const submit = (event?: React.FormEvent) => {
    event?.preventDefault();
    const guess = normalizeWordleWord(value);
    if (roundFinished) return;
    if (!new RegExp(`^[A-ZÑ]{${wordLength}}$`).test(guess)) {
      setError(`Escribí una palabra de ${wordLength} letras.`);
      return;
    }
    setError("");
    if (guess === answer) setSolvedCount((count) => count + 1);
    startTransition(() => {
      addTransitionType("wordle-guess");
      setGuesses((currentGuesses) => [
        ...currentGuesses,
        { word: guess, states: evaluateGuess(guess, answer) },
      ]);
      setValue("");
      setMessage(
        guess === answer
          ? "¡Excelente! Adivinaste la palabra."
          : guesses.length === MAX_GUESSES - 1
          ? `La palabra era ${answer}.`
          : "Pista actualizada. Probá otra palabra."
      );
    });
  };

  const next = () => {
    startTransition(() => {
      addTransitionType("wordle-next-word");
      setRound((currentRound) => currentRound + 1);
      setGuesses([]);
      setValue("");
      setMessage(`Palabra ${round + 2} de ${words.length}.`);
    });
  };

  const restart = () => {
    startTransition(() => {
      addTransitionType("wordle-restart");
      setRound(0);
      setSolvedCount(0);
      setGuesses([]);
      setValue("");
      setMessage("Nueva partida iniciada.");
    });
  };

  return (
    <section className="mx-auto max-w-xl space-y-5" aria-labelledby="wordle-game-title">
      <header className="text-center">
        <p className="text-xs font-bold tracking-[0.18em] text-indigo-600 uppercase">
          Palabra {round + 1} de {words.length} · {MAX_GUESSES} intentos · {wordLength} letras
        </p>
        <h1 id="wordle-game-title" className="mt-1 text-2xl font-bold text-slate-950">
          {title || "Cadenas de Palabras"}
        </h1>
        {current.clue && (
          <p className="mt-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-950">
            <strong>Pista:</strong> {current.clue}
          </p>
        )}
      </header>

      <div
        className="grid gap-1.5 sm:gap-2"
        style={{ gridTemplateColumns: `repeat(${wordLength}, minmax(0, 1fr))` }}
        role="grid"
        aria-label={`Intentos para la palabra ${round + 1}`}
      >
        {Array.from({ length: MAX_GUESSES }, (_, row) => (
          <Fragment
            key={row}
            ref={row === guesses.length ? activeRowRef : undefined}
          >
            {Array.from({ length: wordLength }, (_, column) => {
              const guess = guesses[row];
              const letter =
                guess?.word[column] ??
                (row === guesses.length && !roundFinished ? normalizeWordleWord(value)[column] : "");
              const state = guess?.states[column];
              return (
                <div
                  key={column}
                  role="gridcell"
                  aria-label={
                    letter
                      ? `Fila ${row + 1}, letra ${column + 1}: ${letter}${
                          state
                            ? `, ${
                                state === "correct"
                                  ? "posición correcta"
                                  : state === "present"
                                  ? "está en la palabra"
                                  : "no está en la palabra"
                              }`
                            : ""
                        }`
                      : `Fila ${row + 1}, letra ${column + 1}`
                  }
                  className={`flex aspect-square min-w-0 items-center justify-center rounded-md border-2 text-sm font-extrabold uppercase sm:rounded-lg sm:text-xl ${
                    state ? STATE_CLASS[state] : "border-slate-300 bg-white text-slate-900"
                  }`}
                >
                  {letter}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>

      <ViewTransition name="wordle-action">
        {allFinished ? (
          <div key="complete" className="space-y-3">
            <p className="text-center text-sm font-semibold text-slate-700">{won ? "¡Palabra resuelta!" : `La palabra era ${answer}.`}</p>
            <GameComplete
              title={solvedCount > 0 ? "¡Terminaste!" : "Fin del juego"}
              detail={`Resolviste ${solvedCount} de ${words.length} ${words.length === 1 ? "palabra" : "palabras"}.`}
              onReplay={restart}
            />
          </div>
        ) : roundFinished ? (
          <div
            key="finished"
            className={`rounded-xl p-4 text-center ${
              won ? "bg-emerald-50 text-emerald-950" : "bg-amber-50 text-amber-950"
            }`}
          >
            <p className="font-bold">
              {won ? "¡Palabra resuelta!" : `La palabra era ${answer}.`}
            </p>
            <button
              type="button"
              onClick={next}
              className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover cursor-pointer"
            >
              Siguiente palabra <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <form key="form" onSubmit={submit} className="space-y-3">
            <label htmlFor="wordle-answer" className="sr-only">
              Tu intento
            </label>
            <input
              ref={inputRef}
              id="wordle-answer"
              value={value}
              onChange={(event) => { setValue(event.target.value); setError(""); }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "wordle-error" : undefined}
              maxLength={wordLength}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="go"
              className="input-field w-full rounded-xl border-2 border-slate-300 px-4 py-3 text-center text-lg font-bold tracking-[0.2em] uppercase outline-none"
              placeholder={`PALABRA DE ${wordLength} LETRAS`}
            />
            {error && <p id="wordle-error" role="alert" className="text-center text-sm font-medium text-red-700">{error}</p>}
            <button
              type="submit"
              className="min-h-11 w-full cursor-pointer rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white hover:bg-primary-hover"
            >
              Comprobar intento
            </button>
          </form>
        )}
      </ViewTransition>

      <div className="space-y-1.5" role="group" aria-label="Teclado en pantalla">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={row} className="flex justify-center gap-1">
            {rowIndex === 2 && (
              <button type="button" onClick={() => submit()} disabled={roundFinished} className="flex h-11 min-w-0 flex-[1.6] cursor-pointer items-center justify-center rounded-md bg-primary px-1 text-[11px] font-bold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 sm:max-w-16">
                Enviar
              </button>
            )}
            {row.split("").map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => typeLetter(letter)}
                disabled={roundFinished}
                aria-label={`${letter}${keyboard.has(letter) ? `, ${keyboard.get(letter) === "correct" ? "en posición correcta" : keyboard.get(letter) === "present" ? "está en la palabra" : "no aparece"}` : ""}`}
                className={`flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-md text-sm font-bold transition-colors disabled:cursor-not-allowed sm:max-w-10 ${
                  keyboard.has(letter) ? STATE_CLASS[keyboard.get(letter)!] : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {letter}
              </button>
            ))}
            {rowIndex === 2 && (
              <button type="button" onClick={deleteLetter} disabled={roundFinished} aria-label="Borrar letra" className="flex h-11 min-w-0 flex-[1.6] cursor-pointer items-center justify-center rounded-md bg-slate-200 text-slate-700 hover:bg-slate-300 disabled:cursor-not-allowed disabled:opacity-50 sm:max-w-16">
                <Delete className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-slate-600">
        Verde: posición correcta · Amarillo: está en la palabra · Gris: no aparece.
      </p>
      <p className="sr-only" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
