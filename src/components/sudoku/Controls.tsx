import { useGameStore } from "@/store/gameStore";
import {
  HelpCircle,
  Home,
  Lightbulb,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Search,
  Send,
  Undo2,
  Clock,
  Eraser,
  PencilLine,
} from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function TimerDisplay({ elapsed, hideTimer }: { elapsed: number; hideTimer: boolean }) {
  if (hideTimer) return <span>—:—</span>;
  const total = Math.floor(elapsed / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  const blink = total % 2 === 0;
  return (
    <span className="font-mono tabular-nums">
      {m}
      <span
        className={cn(
          "inline-block transition-opacity duration-200",
          blink ? "opacity-100" : "opacity-30",
        )}
      >
        :
      </span>
      {s.toString().padStart(2, "0")}
    </span>
  );
}

export function GameHeader({ onRestart }: { onRestart: () => void }) {
  const puzzle = useGameStore((s) => s.puzzle);
  const elapsed = useGameStore((s) => s.elapsedMs);
  const paused = useGameStore((s) => s.paused);
  const pause = useGameStore((s) => s.pause);
  const resume = useGameStore((s) => s.resume);
  const tick = useGameStore((s) => s.tick);
  const running = useGameStore((s) => s.running);
  const won = useGameStore((s) => s.won);
  const mistakes = useGameStore((s) => s.mistakes);
  const mistakeLimit = useGameStore((s) => s.mistakeLimit);
  const hideTimer = useGameStore((s) => s.hideTimer);
  const toggleHideTimer = useGameStore((s) => s.toggleHideTimer);

  useEffect(() => {
    if (!running || paused || won) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      tick(now - last);
      last = now;
    }, 250);
    return () => clearInterval(id);
  }, [running, paused, won, tick]);

  return (
    <div className="mx-auto flex w-full max-w-[min(92vw,560px)] items-center justify-between py-1.5 sm:py-3 mb-1.5 sm:mb-4 game-header-compress">
      <div className="flex flex-1 items-center justify-between gap-1.5 rounded-lg border bg-surface px-2.5 py-1.5 sm:px-4 sm:py-2 min-w-0">
        {/* Difficulty */}
        <div className="flex items-center gap-1 text-[11px] font-semibold capitalize text-muted-foreground sm:text-sm whitespace-nowrap truncate">
          <Home className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">
            {puzzle?.difficulty
              ? puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1)
              : "—"}
            {puzzle?.levelNumber ? ` · Lvl ${puzzle.levelNumber}` : ""}
          </span>
        </div>

        {/* Mistakes */}
        <div
          className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground sm:text-sm whitespace-nowrap shrink-0"
          title="Mistakes made"
        >
          <span className="text-amber-500">⚠</span>
          <span className="hidden sm:inline">Mistakes:</span>
          <span className="font-semibold text-foreground tabular-nums">
            {mistakes}
            {mistakeLimit ? `/${mistakeLimit}` : ""}
          </span>
        </div>

        {/* Timer */}
        <button
          onClick={toggleHideTimer}
          className="flex items-center gap-1 text-[11px] font-semibold text-foreground transition hover:opacity-70 sm:text-sm whitespace-nowrap shrink-0"
          aria-label={hideTimer ? "Show timer" : "Hide timer"}
          title={hideTimer ? "Show timer" : "Hide timer"}
        >
          <Clock className="size-3.5 text-muted-foreground shrink-0" />
          <TimerDisplay elapsed={elapsed} hideTimer={hideTimer} />
        </button>
      </div>

      <div className="ml-1.5 flex items-center gap-1 sm:ml-3 sm:gap-1.5">
        <button
          onClick={() => (paused ? resume() : pause())}
          disabled={!running || won}
          className="btn-interactive grid h-8 w-9 place-items-center rounded-lg border bg-surface text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40 sm:h-10 sm:w-11"
          aria-label={paused ? "Resume" : "Pause"}
          title={paused ? "Resume" : "Pause"}
        >
          {paused ? (
            <Play className="size-3.5 sm:size-4" />
          ) : (
            <Pause className="size-3.5 sm:size-4" />
          )}
        </button>
        <button
          onClick={onRestart}
          className="btn-interactive grid h-8 w-9 place-items-center rounded-lg border bg-surface text-muted-foreground transition hover:bg-muted hover:text-foreground sm:h-10 sm:w-11"
          title="Restart Puzzle"
          aria-label="Restart Puzzle"
        >
          <RotateCcw className="size-3.5 sm:size-4" />
        </button>
      </div>
    </div>
  );
}

export function Controls() {
  const undo = useGameStore((s) => s.undo);
  const redo = useGameStore((s) => s.redo);
  const hint = useGameStore((s) => s.hint);
  const check = useGameStore((s) => s.check);
  const input = useGameStore((s) => s.input);
  const notesMode = useGameStore((s) => s.notesMode);
  const toggleNotes = useGameStore((s) => s.toggleNotes);
  const selected = useGameStore((s) => s.selected);
  const cells = useGameStore((s) => s.cells);
  const explainCurrent = useGameStore((s) => s.explainCurrent);
  const hintsUsed = useGameStore((s) => s.hintsUsed);
  const historyLen = useGameStore((s) => s.history.length);
  const futureLen = useGameStore((s) => s.future.length);
  const paused = useGameStore((s) => s.paused);
  const won = useGameStore((s) => s.won);
  const running = useGameStore((s) => s.running);
  const [msg, setMsg] = useState<string | null>(null);

  const isInteractive = running && !paused && !won;
  const selectedHasValue = selected != null && cells[selected]?.value !== 0;

  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(null), 2000);
    return () => clearTimeout(id);
  }, [msg]);

  return (
    <div className="controls-bar mx-auto flex w-full max-w-[min(92vw,560px)] items-center justify-between gap-1 sm:gap-2">
      {/* 1. Undo */}
      <button onClick={undo} disabled={!historyLen || !isInteractive} className={btn} title="Undo">
        <Undo2 className="size-3.5 shrink-0" />{" "}
        <span className="hidden xs:inline sm:inline">Undo</span>
      </button>
      {/* 2. Redo */}
      <button onClick={redo} disabled={!futureLen || !isInteractive} className={btn} title="Redo">
        <Redo2 className="size-3.5 shrink-0" />{" "}
        <span className="hidden xs:inline sm:inline">Redo</span>
      </button>
      {/* 3. Check / Explain */}
      {selectedHasValue ? (
        <button
          onClick={explainCurrent}
          disabled={!isInteractive}
          className={cn(btn, "border-primary/50 text-primary bg-primary/5 hover:bg-primary/10")}
          title="Explain Move"
        >
          <HelpCircle className="size-3.5 shrink-0" />{" "}
          <span className="hidden xs:inline sm:inline">Explain</span>
        </button>
      ) : (
        <button
          onClick={() => {
            const wrong = check();
            setMsg(wrong === 0 ? "Looking good so far" : `${wrong} wrong so far`);
          }}
          disabled={!isInteractive}
          className={btn}
          title="Check Board"
        >
          <Search className="size-3.5 shrink-0" />{" "}
          <span className="hidden xs:inline sm:inline">Check</span>
        </button>
      )}
      {/* 4. Hint */}
      <button onClick={hint} disabled={!isInteractive} className={btn} title="Get Hint">
        <Lightbulb className="size-3.5 shrink-0" />{" "}
        <span className="text-[10px] sm:text-xs whitespace-nowrap">Hint ({hintsUsed})</span>
      </button>
      {/* 5. Notes */}
      <button
        onClick={toggleNotes}
        disabled={!isInteractive}
        className={cn(btn, notesMode && "bg-primary/10 text-primary border-primary/50")}
        aria-pressed={notesMode}
        title="Toggle Pencil Notes"
      >
        <PencilLine className="size-3.5 shrink-0" />{" "}
        <span className="hidden xs:inline sm:inline">Notes</span>
      </button>
      {/* 6. Erase */}
      <button onClick={() => input(0)} disabled={!isInteractive} className={btn} title="Erase Cell">
        <Eraser className="size-3.5 shrink-0" />{" "}
        <span className="hidden xs:inline sm:inline">Erase</span>
      </button>
      {msg && (
        <div
          role="status"
          className="pointer-events-none fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-lg border bg-surface px-3 py-2 text-sm shadow"
        >
          {msg}
        </div>
      )}
    </div>
  );
}

export function PrimarySubmitButton() {
  const submitGame = useGameStore((s) => s.submitGame);
  const isInteractive = useGameStore((s) => s.running && !s.paused && !s.won);
  return (
    <button
      onClick={submitGame}
      disabled={!isInteractive}
      className="btn-interactive flex h-12 w-full max-w-[min(92vw,560px)] items-center justify-center gap-2 rounded-xl border border-primary bg-primary px-4 font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
    >
      <Send className="size-4" /> Submit Puzzle
    </button>
  );
}

const btn = cn(
  "controls-btn-compress btn-interactive flex h-9 sm:h-11 min-h-[38px] flex-1 items-center justify-center gap-1 rounded-lg border border-border/80 bg-surface px-1 text-[11px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40 sm:px-2.5 sm:text-sm shrink-0 min-w-0",
);
