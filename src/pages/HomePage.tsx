import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Check,
  CircleHelp,
  Copy,
  Crosshair,
  Gamepad2,
  Heart,
  Layers,
  Link2,
  ListOrdered,
  Loader2,
  Shuffle,
  TextCursorInput,
  AlertCircle,
  LetterText,
  Keyboard,
  Sparkles,
  Pause,
  Play,
  Terminal,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { DitheringBackground } from "@/components/ui/DitheringBackground";
import { loadPuzzle } from "@/lib/share/api";
import { PUZZLE_TYPE_TO_SLUG } from "@/lib/puzzles/slugs";
import type { PlayablePuzzleType } from "@/lib/share/types";
import { useAuthStore } from "@/store/auth-store";

const MCP_PROMPT = `Usá EduTools para crear una sopa de letras titulada "Animales de granja" con estas palabras, una por línea:
gallina
vaca
oveja
caballo

Guardá el puzzle en mi cuenta y devolveme el enlace para jugar.`;

const PUZZLES = [
  { path: "/sopa-de-letras", title: "Sopa de Letras", detail: "Palabras, temas y cuadrícula personalizable.", icon: LetterText },
  { path: "/crucigrama", title: "Crucigrama", detail: "Pistas y solución listas para clase.", icon: Crosshair },
  { path: "/rellenar-huecos", title: "Rellenar Huecos", detail: "Textos con espacios y distractores.", icon: TextCursorInput },
  { path: "/adivina-la-palabra", title: "Adivina la Palabra", detail: "Definiciones para descubrir la respuesta.", icon: Heart },
  { path: "/anagrama", title: "Anagrama", detail: "Ordená letras y reforzá vocabulario.", icon: Shuffle },
  { path: "/ordenar-oracion", title: "Ordenar Oración", detail: "Construí oraciones paso a paso.", icon: ListOrdered },
  { path: "/relacionar-columnas", title: "Relacionar Columnas", detail: "Uní conceptos con sus definiciones.", icon: Link2 },
  { path: "/memoria", title: "Memoria", detail: "Pares de palabras y definiciones.", icon: Layers },
  { path: "/rosco", title: "Rosco", detail: "Preguntas, cronómetro y pasapalabra.", icon: CircleHelp },
  { path: "/cadenas-de-palabras", title: "Cadenas de Palabras", detail: "Un Wordle temático de 4 o más letras.", icon: Keyboard },
];

export default function HomePage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [promptCopied, setPromptCopied] = useState(false);
  const [promptCopyError, setPromptCopyError] = useState(false);
  const [animationPaused, setAnimationPaused] = useState(false);
  const navigate = useNavigate();
  const authStatus = useAuthStore((state) => state.status);
  const integrationsHref = authStatus === "anon" ? "/crear-cuenta" : "/integraciones";
  const isCodeComplete = code.trim().length === 8;

  const handleCopyMcpPrompt = async () => {
    try {
      await navigator.clipboard.writeText(MCP_PROMPT);
      setPromptCopied(true);
      setPromptCopyError(false);
      window.setTimeout(() => setPromptCopied(false), 2500);
    } catch {
      setPromptCopyError(true);
      setPromptCopied(false);
    }
  };

  const handlePlay = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedCode = code.trim().toLowerCase();
    setError("");

    if (normalizedCode.length !== 8) {
      setError("Ingresá los 8 caracteres del código de tu puzzle.");
      return;
    }

    setLoading(true);
    try {
      const puzzle = await loadPuzzle(normalizedCode);
      const route = PUZZLE_TYPE_TO_SLUG[puzzle.type as PlayablePuzzleType];
      if (!route) throw new Error("Tipo de puzzle no reconocido");
      navigate(`/jugar/${route}/${normalizedCode}`);
    } catch {
      setError("No encontramos ese puzzle. Revisá el código e intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-6 pt-1 sm:pt-3">
      <section className="home-hero relative isolate overflow-hidden rounded-[1.75rem] px-5 pt-6 sm:rounded-[2rem] sm:px-10 sm:pt-8 lg:px-12" aria-labelledby="home-title">
        <DitheringBackground paused={animationPaused} />
        <div className="pointer-events-none absolute inset-0 bg-[#fbfaf8]/45 bg-[linear-gradient(90deg,rgba(251,250,248,0.9),rgba(251,250,248,0.55)_38%,transparent_75%)] lg:bg-transparent" aria-hidden="true" />
        <div className="relative flex items-center justify-end gap-4">
          <button type="button" onClick={() => setAnimationPaused((value) => !value)} aria-label={animationPaused ? "Reanudar animación del fondo" : "Pausar animación del fondo"} aria-pressed={animationPaused} className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#dcd3e7] text-[#74618e] transition-colors hover:bg-[#ede7f5] motion-reduce:hidden">
            {animationPaused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
        </div>
        <div className="relative grid gap-10 pb-12 pt-10 sm:pt-12 lg:grid-cols-[1.12fr_1fr] lg:items-center lg:gap-14 lg:pb-14">
          <div>
            <h1 id="home-title" className="text-[clamp(3.6rem,7.5vw,6.25rem)] font-[850] leading-[0.98] tracking-[-0.065em] text-[#282332]">
              Aprender,<br /><span className="relative inline-block text-brand">jugando<svg className="absolute -bottom-3 left-0 h-3 w-full text-brand" viewBox="0 0 240 12" fill="none" aria-hidden="true"><path d="M2 9C55 1 154 0 237 5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></span>
            </h1>
            <p className="mt-8 max-w-[23rem] text-pretty text-base leading-relaxed text-[#696273] sm:text-lg">Creá actividades que tus alumnos quieran jugar.</p>
            <a href="#actividades" className="mt-7 inline-flex min-h-12 items-center justify-center gap-4 rounded-xl bg-primary px-5 text-sm font-extrabold text-white no-underline transition-all hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-[0_6px_24px_#7053a730]">Crear una actividad <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
          </div>

          <section className="student-entry relative rounded-2xl p-6 sm:p-8 lg:mt-8" aria-labelledby="student-title">
            <div className="absolute -top-4 right-5 rotate-[7deg] rounded-md border border-[#33265c] bg-[#d1c3ff] px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-[#33265c] shadow-sm">¡TU TURNO!</div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-primary"><Gamepad2 className="h-6 w-6" aria-hidden="true" /></span>
            <h2 id="student-title" className="mt-6 text-[1.9rem] font-extrabold leading-tight tracking-[-0.04em] text-[#242033]">¿Tenés un código?</h2>
            <form className="mt-6" onSubmit={handlePlay} noValidate>
              <label htmlFor="home-puzzle-code" className="mb-2 block text-xs font-bold text-[#4b435d]">Código del puzzle</label>
              <div className="flex flex-col gap-3">
                <input
                  id="home-puzzle-code"
                  value={code}
                  onChange={(event) => { setCode(event.target.value.toUpperCase()); if (error) setError(""); }}
                  placeholder="Ej. A1B2C3D4"
                  maxLength={8}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "home-code-error" : "home-code-help"}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  enterKeyHint="go"
                  disabled={loading}
                  className="min-h-14 min-w-0 rounded-lg border border-[#d9d4e2] bg-[#efedf2] px-4 text-center font-mono text-lg font-semibold tracking-[0.18em] text-[#332846] outline-none transition-colors placeholder:text-sm placeholder:font-normal placeholder:tracking-[0.12em] placeholder:text-[#8c8399] focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
                />
                <button type="submit" disabled={loading || !isCodeComplete} className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 rounded-lg bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-[#e4dfed] disabled:text-[#8a809d]">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Buscando…</> : <>Vamos a jugar <ArrowRight className="h-4 w-4" aria-hidden="true" /></>}
                </button>
              </div>
              <p id="home-code-help" className="sr-only">El código tiene 8 caracteres. No necesitás cuenta.</p>
              <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
                {Array.from({ length: 8 }, (_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                      isCodeComplete ? "bg-[#488364]" : i < code.trim().length ? "scale-y-150 bg-primary" : "bg-[#e4dfed]"
                    }`}
                    style={{ transitionDelay: isCodeComplete ? `${i * 40}ms` : "0ms" }}
                  />
                ))}
              </div>
              {error && <p id="home-code-error" role="alert" className="mt-3 flex items-start gap-2 rounded-lg bg-[#ffe6e4] p-2.5 text-sm text-[#9c2835]"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{error}</p>}
            </form>
          </section>
        </div>
      </section>
      <section id="actividades" className="scroll-mt-24 py-12 sm:py-16" aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="text-2xl font-extrabold tracking-[-0.03em] text-[#282332] sm:text-3xl">Elegí un formato</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {PUZZLES.map((puzzle) => {
            const Icon = puzzle.icon;
            return (
              <Link key={puzzle.path} to={puzzle.path} className="group flex flex-col rounded-2xl border border-[#e8e1f1] bg-white p-4 no-underline transition-all duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_18px_35px_-24px_rgba(139,101,197,0.45)] focus-visible:-translate-y-1">
                <div className="flex items-start justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-primary transition-colors group-hover:bg-primary group-hover:text-white"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <ArrowRight className="h-4 w-4 -translate-x-1 text-primary opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-semibold leading-snug text-[#282332]">{puzzle.title}</h3>
                <p className="mt-1 text-sm leading-snug text-[#6b6477]">{puzzle.detail}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mb-12 rounded-3xl bg-[#1b1624] px-5 py-9 text-white sm:px-10 sm:py-12" aria-labelledby="how-title">
        <h2 id="how-title" className="max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">Preparás una actividad. Ellos entran a jugar.</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3 sm:gap-8">
          {[
            ["Creá", "Elegí un formato y cargá el contenido de tu clase."],
            ["Compartí", "Enviá el enlace o el código de 8 caracteres."],
            ["Jugá", "Tus alumnos entran sin crear una cuenta."],
          ].map(([step, text], i) => (
            <li key={step} className="border-t border-white/15 pt-4">
              <span className="font-mono text-xs text-[#c6afe2]">0{i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{step}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#c8bbda]">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mcp-promo grid gap-10 overflow-hidden rounded-3xl border border-brand-200 p-5 sm:p-8 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-12 lg:p-10" aria-labelledby="mcp-title">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Tu asistente + EduTools
          </div>
          <h2 id="mcp-title" className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-[1.12] tracking-[-0.04em] text-[#282332] sm:text-4xl">
            Vos ponés la idea.<br /><span className="text-brand">Tu chat arma el juego.</span>
          </h2>
          <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
            Conectá EduTools a tu asistente de IA con MCP, pedile una actividad y recibí el enlace para jugar.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to={integrationsHref} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white no-underline shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-md">
              {authStatus === "auth" ? "Configurar MCP" : authStatus === "anon" ? "Crear cuenta y conectar" : "Conectar MCP"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {authStatus === "anon" && <Link to="/iniciar-sesion" className="min-h-11 content-center text-sm font-semibold text-primary underline decoration-brand-200 underline-offset-4 hover:text-primary-hover">Ya tengo cuenta</Link>}
          </div>
          <p className="mt-5 flex max-w-sm items-start gap-2 text-xs leading-relaxed text-slate-500"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />Usás un token que podés revocar cuando quieras, nunca tu contraseña.</p>
        </div>

        <div className="min-w-0">
          <div className="overflow-hidden rounded-2xl border border-[#352b49] bg-[#17131f] shadow-[0_18px_45px_-20px_#4c356b60]">
            <div className="flex items-center gap-3 border-b border-white/10 bg-[#211a2c] px-4 py-3.5">
              <div className="flex gap-1.5" aria-hidden="true"><span className="h-2 w-2 rounded-full bg-[#c6afe2]" /><span className="h-2 w-2 rounded-full bg-[#8b65c5]" /><span className="h-2 w-2 rounded-full bg-[#518464]" /></div>
              <span className="flex items-center gap-2 font-mono text-[11px] text-[#c8bbda]"><Terminal className="h-3.5 w-3.5" aria-hidden="true" /> edutools / chat</span>
            </div>
            <div className="space-y-6 p-4 sm:p-5" aria-label="Ejemplo de conversación con EduTools">
              <div className="ml-5 rounded-xl rounded-tr-sm border border-[#6f52924d] bg-[#342440] p-4">
                <p className="mb-2 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#c6afe2]"><MessageSquare className="h-3 w-3" aria-hidden="true" /> Vos</p>
                <p className="text-sm leading-relaxed text-[#f0e8f8]">Creá una sopa de letras de animales de granja con gallina, vaca, oveja y caballo. Guardala y pasame el enlace para jugar.</p>
              </div>
              <div className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#bba0df40] bg-[#8b65c526] text-[#c6afe2]"><Bot className="h-4 w-4" aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#c6afe2]">Tu asistente</p>
                  <p className="mt-1.5 text-sm text-[#e1d8eb]">¡Listo! Tu idea ya tiene forma de juego.</p>
                  <div className="mt-3 rounded-xl border border-[#51405f] bg-[#241d2d] p-4">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] text-[#a9d6ba]"><Check className="h-3 w-3" aria-hidden="true" /> Actividad generada</p>
                    <p className="mt-2.5 font-bold text-[#f8f4fc]">Animales de granja</p>
                    <p className="mt-1 text-xs text-[#b5a8c4]">Sopa de letras · 4 palabras</p>
                    <p className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-xs font-medium text-[#d4baf6]"><Link2 className="h-3.5 w-3.5" aria-hidden="true" /> Enlace listo para compartir</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#211a2c] px-4 py-3">
              <span className="font-mono text-[10px] text-[#b9acc8]">Probalo en tu asistente</span>
              <button type="button" onClick={() => void handleCopyMcpPrompt()} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#ac8bd44d] bg-[#8b65c526] px-3 text-xs font-semibold text-[#e1d0f5] transition-colors hover:bg-[#8b65c540] focus-visible:outline-[#c6afe2]">
                {promptCopied ? <Check className="h-3.5 w-3.5 text-[#a9d6ba]" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {promptCopied ? "Copiado" : "Copiar prompt"}
              </button>
            </div>
          </div>
          <p aria-live="polite" className={`mt-3 min-h-5 text-[11px] leading-relaxed ${promptCopyError ? "text-red-700" : "text-slate-500"}`}>
            {promptCopyError ? "No se pudo copiar. Seleccioná el prompt de abajo y copialo a mano." : promptCopied ? "Prompt copiado. Pegalo en tu asistente después de conectar EduTools." : ""}
          </p>
          {promptCopyError && (
            <pre className="mt-1 whitespace-pre-wrap rounded-lg border border-brand-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-slate-700">{MCP_PROMPT}</pre>
          )}
        </div>
      </section>
    </div>
  );
}
