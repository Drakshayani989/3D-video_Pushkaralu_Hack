import React from 'react';
import { Play, Pause, RotateCcw, Compass, Film, MousePointerClick } from 'lucide-react';
import { DEMO_STAGES } from '../../data/demoTimeline';
import { SlotStatus } from '../../types/parking';

interface InteractiveConsoleProps {
  mode: 'demo' | 'explore';
  isPlaying: boolean;
  currentTime: number;
  selectedSlotId: string | null;
  selectedSlotStatus?: SlotStatus;
  onToggleMode: (mode: 'demo' | 'explore') => void;
  onTogglePlay: () => void;
  onRestart: () => void;
  onJumpToTime: (time: number) => void;
  onCycleSlotStatus: (slotId: string) => void;
}

export const InteractiveConsole: React.FC<InteractiveConsoleProps> = ({
  mode,
  isPlaying,
  currentTime,
  selectedSlotId,
  selectedSlotStatus,
  onToggleMode,
  onTogglePlay,
  onRestart,
  onJumpToTime,
  onCycleSlotStatus,
}) => {
  return (
    <div className="fixed bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col md:flex-row items-stretch md:items-center gap-1.5 md:gap-2 w-[calc(100vw-1rem)] md:w-auto max-w-[96vw] glass-panel rounded-xl sm:rounded-2xl px-2.5 sm:px-3 py-1.5 sm:py-2 border border-white/15 shadow-2xl">
      {/* Row 1 on mobile / inline on md+: Mode Switcher + Playback */}
      <div className="flex items-center justify-between md:justify-start gap-1.5 sm:gap-2 shrink-0 min-w-0">
        {/* Mode Switcher */}
        <div className="flex items-center rounded-xl bg-slate-900/90 p-0.5 border border-white/10 shrink-0">
          <button
            onClick={() => onToggleMode('demo')}
            className={`flex items-center gap-1 sm:gap-1.5 rounded-lg px-2 sm:px-2.5 py-1.5 text-[10.5px] sm:text-xs font-semibold transition ${
              mode === 'demo'
                ? 'bg-teal-500 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Film className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
            <span>Guided Demo</span>
          </button>
          <button
            onClick={() => onToggleMode('explore')}
            className={`flex items-center gap-1 sm:gap-1.5 rounded-lg px-2 sm:px-2.5 py-1.5 text-[10.5px] sm:text-xs font-semibold transition ${
              mode === 'explore'
                ? 'bg-sky-500 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Compass className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
            <span>Free Explore</span>
          </button>
        </div>

        {mode === 'demo' && (
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 md:border-l md:border-white/10 md:pl-2">
            <button
              onClick={onTogglePlay}
              className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 border border-teal-400/30 transition"
              title={isPlaying ? 'Pause' : 'Play'}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
            </button>
            <button
              onClick={onRestart}
              className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-slate-800/80 text-slate-300 hover:text-white border border-white/10 transition"
              title="Restart Demo"
              aria-label="Restart Demo"
            >
              <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>
        )}
      </div>

      {mode === 'demo' ? (
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar md:border-l md:border-white/10 md:pl-2 pb-0.5 md:pb-0">
          {DEMO_STAGES.map((s) => {
            const active = currentTime >= s.startTime && currentTime < s.endTime;
            return (
              <button
                key={s.id}
                onClick={() => onJumpToTime(s.startTime + 0.05)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'bg-sky-500/30 text-sky-200 border border-sky-400/50'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {s.code === 'INTRO'
                  ? 'Intro'
                  : s.code === 'SUMMARY'
                  ? 'Summary'
                  : s.code.replace('STAGE ', 'S')}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap md:flex-nowrap items-center justify-between md:justify-start gap-2 md:gap-3 md:border-l md:border-white/10 md:pl-3 text-[11px] sm:text-xs text-slate-300">
          <span className="flex items-center gap-1.5 text-sky-300">
            <MousePointerClick className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">
              Drag to Orbit • Scroll to Zoom • Click any slot to toggle status
            </span>
            <span className="sm:hidden">Drag to Orbit • Pinch Zoom • Tap slot</span>
          </span>
          {selectedSlotId && (
            <button
              onClick={() => onCycleSlotStatus(selectedSlotId)}
              className="rounded-lg bg-teal-500/20 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-teal-200 border border-teal-400/40 hover:bg-teal-500/30 shrink-0"
            >
              Slot {selectedSlotId}: {selectedSlotStatus} (Tap to Cycle)
            </button>
          )}
        </div>
      )}
    </div>
  );
};
