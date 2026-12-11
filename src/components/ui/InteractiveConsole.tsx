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
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 max-w-[96vw] overflow-x-auto glass-panel rounded-2xl px-3 py-2 border border-white/15 shadow-2xl">
      {/* Mode Switcher */}
      <div className="flex items-center rounded-xl bg-slate-900/90 p-0.5 border border-white/10 shrink-0">
        <button
          onClick={() => onToggleMode('demo')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
            mode === 'demo'
              ? 'bg-teal-500 text-slate-950 shadow'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Film className="h-3.5 w-3.5" />
          Guided Demo
        </button>
        <button
          onClick={() => onToggleMode('explore')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
            mode === 'explore'
              ? 'bg-sky-500 text-slate-950 shadow'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          Free Explore
        </button>
      </div>

      {mode === 'demo' ? (
        <>
          <div className="flex items-center gap-1.5 shrink-0 border-l border-white/10 pl-2">
            <button
              onClick={onTogglePlay}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 border border-teal-400/30 transition"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              onClick={onRestart}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800/80 text-slate-300 hover:text-white border border-white/10 transition"
              title="Restart Demo"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 border-l border-white/10 pl-2">
            {DEMO_STAGES.map((s) => {
              const active = currentTime >= s.startTime && currentTime < s.endTime;
              return (
                <button
                  key={s.id}
                  onClick={() => onJumpToTime(s.startTime + 0.05)}
                  className={`whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-medium transition ${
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
        </>
      ) : (
        <div className="flex items-center gap-3 border-l border-white/10 pl-3 text-xs text-slate-300">
          <span className="flex items-center gap-1.5 text-sky-300">
            <MousePointerClick className="h-3.5 w-3.5" />
            Drag to Orbit • Scroll to Zoom • Click any slot to toggle status
          </span>
          {selectedSlotId && (
            <button
              onClick={() => onCycleSlotStatus(selectedSlotId)}
              className="rounded-lg bg-teal-500/20 px-2.5 py-1 text-xs font-bold text-teal-200 border border-teal-400/40 hover:bg-teal-500/30"
            >
              Slot {selectedSlotId}: {selectedSlotStatus} (Click to Cycle)
            </button>
          )}
        </div>
      )}
    </div>
  );
};
