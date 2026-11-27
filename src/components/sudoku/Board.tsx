import { useEffect, useMemo } from "react";
import { useGameStore, findSolutionConflicts } from "@/store/gameStore";
import { useSettingsStore } from "@/store/settingsStore";
import { PEERS, ROWS, COLS, BOXES } from "@/lib/sudoku/solver";
import { cn } from "@/lib/utils";

export function Board() {
  const cells = useGameStore((s) => s.cells);
  const selected = useGameStore((s) => s.selected);
  const select = useGameStore((s) => s.select);
  const move = useGameStore((s) => s.move);
  const input = useGameStore((s) => s.input);
  const toggleNotes = useGameStore((s) => s.toggleNotes);
  const undo = useGameStore((s) => s.undo);
  const redo = useGameStore((s) => s.redo);
  const paused = useGameStore((s) => s.paused);
  const won = useGameStore((s) => s.won);
  const puzzle = useGameStore((s) => s.puzzle);
  const highlightSame = useSettingsStore((s) => s.highlightSame);
  const highlightPeers = useSettingsStore((s) => s.highlightPeers);
  const highlightErrors = useSettingsStore((s) => s.highlightErrors);
  const fontScale = useSettingsStore((s) => s.fontScale);

  const hint = useGameStore((s) => s.hint);
  const flashIdx = useGameStore((s) => s.flashIdx);
  const clearFlash = useGameStore((s) => s.clearFlash);

  useEffect(() => {
    if (flashIdx !== null) {
      const timeout = setTimeout(clearFlash, 350);
      return () => clearTimeout(timeout);
    }
  }, [flashIdx, clearFlash]);

  const conflicts = useMemo(
    () =>
      puzzle && highlightErrors ? findSolutionConflicts(cells, puzzle.solution) : new Set<number>(),
    [cells, puzzle, highlightErrors],
  );
  // For solution-aware conflicts, every highlighted cell is already a wrong user entry
  // (not a given), so givenConflicts falls through to an empty set — no extra filter needed.
  const givenConflicts = useMemo(() => new Set<number>(), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (paused || won) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key;
      if (k >= "1" && k <= "9") {
        input(parseInt(k, 10));
        e.preventDefault();
        return;
      }
      if (k === "0" || k === "Backspace" || k === "Delete") {
        input(0);
        e.preventDefault();
        return;
      }
      if (k === "ArrowUp") {
        move(-1, 0);
        e.preventDefault();
      } else if (k === "ArrowDown") {
        move(1, 0);
        e.preventDefault();
      } else if (k === "ArrowLeft") {
        move(0, -1);
        e.preventDefault();
      } else if (k === "ArrowRight") {
        move(0, 1);
        e.preventDefault();
      } else if (k === "n" || k === "N") {
        toggleNotes();
        e.preventDefault();
      } else if (k === "h" || k === "H") {
        hint();
        e.preventDefault();
      } else if (k === "f" || k === "F") {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
        e.preventDefault();
      } else if (
        ((k === "z" || k === "Z") && (e.metaKey || e.ctrlKey) && e.shiftKey) ||
        ((k === "y" || k === "Y") && (e.metaKey || e.ctrlKey))
      ) {
        redo();
        e.preventDefault();
      } else if ((k === "z" || k === "Z") && (e.metaKey || e.ctrlKey)) {
        undo();
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [input, move, toggleNotes, hint, undo, redo, paused, won]);

  if (cells.length !== 81) {
    return (
      <div
        className="board-container relative mx-auto grid aspect-square w-full grid-cols-9 grid-rows-9 overflow-hidden rounded-xl border-2 bg-surface shadow-[0_4px_20px_-4px_rgba(0,0,0,0.15)] animate-pulse"
        style={{ borderColor: "var(--color-border-strong)" }}
      >
        {Array.from({ length: 81 }).map((_, i) => {
          const r = Math.floor(i / 9);
          const c = i % 9;
          return (
            <div
              key={i}
              className={cn(
                "flex items-center justify-center border border-border bg-surface-2/40",
                (c === 2 || c === 5) && "border-r-2 border-r-[color:var(--color-border-strong)]",
                (r === 2 || r === 5) && "border-b-2 border-b-[color:var(--color-border-strong)]",
              )}
            >
              <div className="size-3.5 rounded-full bg-muted/40" />
            </div>
          );
        })}
      </div>
    );
  }

  const selectedValue = selected != null ? cells[selected].value : 0;
  const peerSet = selected != null ? new Set(PEERS[selected]) : new Set<number>();
  const rowSet = selected != null ? new Set(ROWS[Math.floor(selected / 9)]) : new Set<number>();
  const colSet = selected != null ? new Set(COLS[selected % 9]) : new Set<number>();
  const boxIdx =
    selected != null
      ? Math.floor(Math.floor(selected / 9) / 3) * 3 + Math.floor((selected % 9) / 3)
      : -1;
  const boxSet = boxIdx >= 0 ? new Set(BOXES[boxIdx]) : new Set<number>();

  return (
    <div
      className="board-container relative mx-auto grid aspect-square w-full grid-cols-9 grid-rows-9 overflow-hidden rounded-md border-2 bg-surface shadow-[0_12px_40px_rgba(0,0,0,0.25)]"
      style={{ borderColor: "var(--color-border-strong)" }}
      role="grid"
      aria-label="Sudoku board"
    >
      {cells.map((cell, i) => {
        const r = Math.floor(i / 9);
        const c = i % 9;
        const isSelected = selected === i;
        const inPeer =
          highlightPeers && !isSelected && (rowSet.has(i) || colSet.has(i) || boxSet.has(i));
        const inSame =
          highlightSame && !isSelected && selectedValue !== 0 && cell.value === selectedValue;
        const isConflict = highlightErrors && conflicts.has(i);
        const isGivenConflict = givenConflicts.has(i);
        const isFlashing = flashIdx === i;

        return (
          <button
            key={i}
            type="button"
            role="gridcell"
            data-testid={`cell-${r}-${c}`}
            aria-label={`Row ${r + 1} column ${c + 1} ${cell.given ? "given" : "editable"} ${cell.value ? `value ${cell.value}` : "empty"}`}
            aria-selected={isSelected}
            onClick={() => select(i)}
            className={cn(
              "sudoku-cell relative flex items-center justify-center border border-border transition-all duration-150 focus:outline-none select-none",
              "text-[calc(min(4.2vw,24px)*var(--font-scale,1))] leading-none",
              // thick borders every 3
              (c === 2 || c === 5) && "border-r-2 border-r-[color:var(--color-border-strong)]",
              (r === 2 || r === 5) && "border-b-2 border-b-[color:var(--color-border-strong)]",
              // keep corner cell selection rings crisp inside the board border
              r === 0 && c === 0 && "rounded-tl-[4px]",
              r === 0 && c === 8 && "rounded-tr-[4px]",
              r === 8 && c === 0 && "rounded-bl-[4px]",
              r === 8 && c === 8 && "rounded-br-[4px]",
              inPeer && "bg-highlight",
              inSame && "bg-same",
              isConflict && "bg-red-500/15 border-red-500/40",
              isSelected &&
                "z-20 bg-primary/20 shadow-[0_0_12px_rgba(59,130,246,0.5)] ring-2 ring-inset ring-primary",
              isFlashing && "animate-shake",
              paused && "invisible",
              won && "pointer-events-none",
            )}
            style={{ "--font-scale": fontScale } as React.CSSProperties}
          >
            {cell.value !== 0 ? (
              <span
                className={cn(
                  "sudoku-num font-semibold tabular-nums",
                  cell.given ? "text-given" : "text-user",
                  isConflict && "text-red-500 font-bold",
                  isGivenConflict && "underline decoration-red-500 decoration-2",
                )}
              >
                {cell.value}
              </span>
            ) : cell.notes.length > 0 ? (
              <div
                className="grid h-full w-full grid-cols-3 grid-rows-3 p-[6%] text-[0.32em] leading-none text-[color:var(--color-notes)] font-medium"
                aria-hidden
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span key={n} className="flex items-center justify-center">
                    {cell.notes.includes(n) ? n : ""}
                  </span>
                ))}
              </div>
            ) : null}
          </button>
        );
      })}
      {paused && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-surface/95 pointer-events-auto backdrop-blur-xs select-none">
          <p className="display text-2xl font-bold tracking-wide">Paused</p>
        </div>
      )}
    </div>
  );
}
