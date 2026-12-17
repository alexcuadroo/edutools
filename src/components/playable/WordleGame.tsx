import { Fragment, useEffect, useMemo, useRef, useState, startTransition, addTransitionType, ViewTransition, type FragmentInstance } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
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

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const guess = normalizeWordleWord(value);
    if (roundFinished) return;
    if (!new RegExp(`^[A-ZÑ]{${wordLength}}$`).test(guess)) {
      setMessage(`Escribí una palabra de ${wordLength} letras.`);
      return;
    }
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
        {roundFinished ? (
          <div
            key="finished"
            className={`rounded-xl p-4 text-center ${
              won ? "bg-emerald-50 text-emerald-950" : "bg-amber-50 text-amber-950"
            }`}
          >
            <p className="font-bold">
              {won ? "¡Palabra resuelta!" : `La palabra era ${answer}.`}
            </p>
            {allFinished ? (
              <button
                type="button"
                onClick={restart}
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Jugar de nuevo
              </button>
            ) : (
              <button
                type="button"
                onClick={next}
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                Siguiente palabra <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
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
              onChange={(event) => setValue(event.target.value)}
              maxLength={wordLength}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="go"
              className="input-field w-full rounded-xl border-2 border-slate-300 px-4 py-3 text-center text-lg font-bold tracking-[0.2em] uppercase outline-none"
              placeholder={`PALABRA DE ${wordLength} LETRAS`}
            />
            <button
              type="submit"
              className="min-h-11 w-full cursor-pointer rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"
            >
              Comprobar intento
            </button>
          </form>
        )}
      </ViewTransition>

      <div className="flex flex-wrap justify-center gap-1" aria-label="Teclado con letras usadas">
        {"QWERTYUIOPASDFGHJKLÑZXCVBNM".split("").map((letter) => (
          <span
            key={letter}
            className={`flex h-8 min-w-7 items-center justify-center rounded text-xs font-bold ${
              keyboard.has(letter) ? STATE_CLASS[keyboard.get(letter)!] : "bg-slate-100 text-slate-700"
            }`}
          >
            {letter}
          </span>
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
