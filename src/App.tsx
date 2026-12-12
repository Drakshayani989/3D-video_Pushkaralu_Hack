import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_SLOTS } from './data/parkingLayout';
import { evaluateDemoFrame, TOTAL_DEMO_DURATION } from './data/demoTimeline';
import { SlotStatus } from './types/parking';
import { useResponsiveViewport } from './hooks/useResponsiveViewport';
import { ParkingScene } from './components/three/ParkingScene';
import { DemoOverlays } from './components/ui/DemoOverlays';
import { InteractiveConsole } from './components/ui/InteractiveConsole';

declare global {
  interface Window {
    __setDemoTime?: (t: number) => void;
    __getDemoDuration?: () => number;
  }
}

export function App() {
  const isRecordingMode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('record') === '1';
  }, []);

  const viewport = useResponsiveViewport();
  const [mode, setMode] = useState<'demo' | 'explore'>('demo');
  const [isPlaying, setIsPlaying] = useState<boolean>(!isRecordingMode);
  const [demoTime, setDemoTime] = useState<number>(0);
  const demoTimeRef = useRef<number>(0);

  const [exploreStatuses, setExploreStatuses] = useState<Record<string, SlotStatus>>(() => {
    const map: Record<string, SlotStatus> = {};
    for (const s of INITIAL_SLOTS) map[s.id] = s.initialStatus;
    return map;
  });
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  useEffect(() => {
    window.__setDemoTime = (t: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_DEMO_DURATION, t));
      demoTimeRef.current = clamped;
      setDemoTime(clamped);
    };
    window.__getDemoDuration = () => TOTAL_DEMO_DURATION;
    return () => {
      delete window.__setDemoTime;
      delete window.__getDemoDuration;
    };
  }, []);

  const handleTickDemo = useCallback(
    (delta: number) => {
      if (isRecordingMode || !isPlaying || mode !== 'demo') return;
      const next = demoTimeRef.current + Math.min(delta, 0.1);
      if (next >= TOTAL_DEMO_DURATION) {
        demoTimeRef.current = TOTAL_DEMO_DURATION;
        setDemoTime(TOTAL_DEMO_DURATION);
        setIsPlaying(false);
      } else {
        demoTimeRef.current = next;
        setDemoTime(next);
      }
    },
    [isRecordingMode, isPlaying, mode]
  );

  const demoState = useMemo(() => evaluateDemoFrame(demoTime), [demoTime]);

  const activeSlotStatuses = useMemo(() => {
    if (mode === 'explore') return exploreStatuses;
    const map: Record<string, SlotStatus> = {};
    for (const s of INITIAL_SLOTS) {
      map[s.id] = s.initialStatus;
    }
    map['A-03'] = demoState.slotA03Status;
    map['B-02'] = demoState.slotB02Status;
    return map;
  }, [mode, exploreStatuses, demoState.slotA03Status, demoState.slotB02Status]);

  const handleCycleSlotStatus = useCallback((slotId: string) => {
    setExploreStatuses((prev) => {
      const curr = prev[slotId] ?? 'AVAILABLE';
      const next: SlotStatus =
        curr === 'AVAILABLE' ? 'RESERVED' : curr === 'RESERVED' ? 'OCCUPIED' : 'AVAILABLE';
      return { ...prev, [slotId]: next };
    });
  }, []);

  const handleSelectSlot = useCallback(
    (slotId: string) => {
      if (mode === 'explore') {
        setSelectedSlotId(slotId);
      }
    },
    [mode]
  );

  const handleTogglePlay = useCallback(() => {
    if (demoTimeRef.current >= TOTAL_DEMO_DURATION) {
      demoTimeRef.current = 0;
      setDemoTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  }, []);

  const handleRestart = useCallback(() => {
    demoTimeRef.current = 0;
    setDemoTime(0);
    setIsPlaying(true);
  }, []);

  const handleJumpToTime = useCallback((time: number) => {
    demoTimeRef.current = time;
    setDemoTime(time);
  }, []);

  // Subtle fade-in / fade-out vignette for video polish
  let fadeOpacity = 0;
  if (demoTime < 0.7) {
    fadeOpacity = 1 - demoTime / 0.7;
  } else if (demoTime > TOTAL_DEMO_DURATION - 1.0) {
    fadeOpacity = (demoTime - (TOTAL_DEMO_DURATION - 1.0)) / 1.0;
  }

  return (
    <div
      className={`relative h-dvh w-full max-w-full overflow-hidden bg-slate-950 ${
        isRecordingMode ? 'recording-mode' : ''
      }`}
    >
      <ParkingScene
        mode={mode}
        demoState={demoState}
        slots={INITIAL_SLOTS}
        slotStatuses={activeSlotStatuses}
        selectedSlotId={selectedSlotId}
        instantSnap={isRecordingMode}
        viewport={viewport}
        onSelectSlot={handleSelectSlot}
        onTickDemo={handleTickDemo}
      />

      {mode === 'demo' && (
        <DemoOverlays
          demoState={demoState}
          slotStatuses={activeSlotStatuses}
          isRecordingMode={isRecordingMode}
          isSmallMobile={viewport.isSmallMobile}
        />
      )}

      {mode === 'explore' && (
        <div className="pointer-events-none fixed top-3 left-3 right-3 sm:right-auto sm:top-5 sm:left-5 sm:max-w-md z-10 glass-panel rounded-xl sm:rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 border border-sky-400/30">
          <div className="text-[11px] sm:text-xs font-extrabold tracking-wider text-sky-300">
            FREE EXPLORE MODE
          </div>
          <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-snug">
            Orbit 3D facility • Tap or click any parking bay to inspect or toggle status
          </div>
        </div>
      )}

      {!isRecordingMode && (
        <InteractiveConsole
          mode={mode}
          isPlaying={isPlaying}
          currentTime={demoTime}
          selectedSlotId={selectedSlotId}
          selectedSlotStatus={selectedSlotId ? activeSlotStatuses[selectedSlotId] : undefined}
          onToggleMode={setMode}
          onTogglePlay={handleTogglePlay}
          onRestart={handleRestart}
          onJumpToTime={handleJumpToTime}
          onCycleSlotStatus={handleCycleSlotStatus}
        />
      )}

      {fadeOpacity > 0.01 && mode === 'demo' && (
        <div
          className="pointer-events-none fixed inset-0 z-30 bg-[#040d17]"
          style={{ opacity: Math.max(0, Math.min(1, fadeOpacity)) }}
        />
      )}
    </div>
  );
}

export default App;
