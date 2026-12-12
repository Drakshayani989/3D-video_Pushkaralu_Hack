import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Car,
  Bike,
  Bus,
  CheckCircle2,
  QrCode,
  Printer,
  MapPin,
  ShieldCheck,
  Sparkles,
  Waves,
} from 'lucide-react';
import { DemoFrameState, SlotStatus } from '../../types/parking';
import { TOTAL_DEMO_DURATION } from '../../data/demoTimeline';

interface DemoOverlaysProps {
  demoState: DemoFrameState;
  slotStatuses: Record<string, SlotStatus>;
  isRecordingMode: boolean;
  isSmallMobile?: boolean;
}

export const DemoOverlays: React.FC<DemoOverlaysProps> = ({
  demoState,
  slotStatuses,
  isRecordingMode,
  isSmallMobile = false,
}) => {
  const { stage, portalStep, helpDeskStep, entryScanActive, exitScanActive, time } = demoState;

  const counts = Object.values(slotStatuses).reduce(
    (acc, status) => {
      acc[status] += 1;
      return acc;
    },
    { AVAILABLE: 0, RESERVED: 0, OCCUPIED: 0 } as Record<SlotStatus, number>
  );

  const stageProgress = Math.max(
    0,
    Math.min(1, (time - stage.startTime) / Math.max(0.1, stage.endTime - stage.startTime))
  );

  const qrSizePortal = isSmallMobile ? 50 : 64;
  const qrSizeEntry = isSmallMobile ? 58 : 76;
  const qrSizeToken = isSmallMobile ? 50 : 62;
  const qrSizeExit = isSmallMobile ? 54 : 70;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between gap-2 p-2.5 sm:p-4 lg:p-6 select-none overflow-hidden">
      {/* TOP BAR: Brand Header + Live Telemetry */}
      <div className="flex flex-col md:flex-row items-stretch md:items-start justify-between gap-2 md:gap-4 min-w-0">
        {/* Brand Pill */}
        <div className="glass-panel flex items-center gap-2.5 sm:gap-3.5 rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-3 border border-teal-400/30 shadow-2xl min-w-0">
          <div className="flex h-8 w-8 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-gradient-to-br from-teal-400 to-sky-600 text-slate-950 shadow-lg shadow-teal-500/30">
            <Waves className="h-4 w-4 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[clamp(0.72rem,2.4vw,0.875rem)] font-extrabold tracking-wider text-white">
                GODAVARI SMART PARKING
              </span>
              <span className="rounded-full bg-teal-400/20 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wide text-teal-300 border border-teal-400/30">
                PUSHKARALU 2026
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-sky-200/80 truncate">
              Smart Parking Guidance System • Areas A–E (Cars, Bikes & Buses)
            </p>
          </div>
        </div>

        {/* Live Telemetry Counters */}
        <div className="glass-panel flex items-center justify-between sm:justify-start gap-2 sm:gap-3 rounded-xl sm:rounded-2xl px-3 py-1.5 sm:px-4 sm:py-2.5 border border-sky-400/25 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 pr-2 sm:pr-3 border-r border-white/10">
            <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
            <div>
              <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-400">Available</div>
              <div className="text-xs sm:text-base font-bold text-emerald-300 leading-tight">{counts.AVAILABLE}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 pr-2 sm:pr-3 border-r border-white/10">
            <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
            <div>
              <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-400">Reserved</div>
              <div className="text-xs sm:text-base font-bold text-amber-300 leading-tight">{counts.RESERVED}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_#ef4444]" />
            <div>
              <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-400">Occupied</div>
              <div className="text-xs sm:text-base font-bold text-rose-400 leading-tight">{counts.OCCUPIED}</div>
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE RIGHT: Contextual Interactive Scene Cards */}
      <div className="flex justify-center md:justify-end items-end md:items-center my-auto min-h-0 w-full">
        {/* INTRO TITLE OVERLAY */}
        {stage.overlay === 'title' && (
          <div className="glass-panel pointer-events-auto md:pointer-events-none w-full max-w-[380px] md:w-[380px] max-h-[39dvh] md:max-h-none overflow-y-auto rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-teal-400/35 animate-fade-in">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-semibold text-teal-300 mb-1.5 sm:mb-3">
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              HACKATHON DEMO SIMULATION
            </div>
            <h2 className="text-[clamp(0.88rem,3vw,1.25rem)] font-bold text-white leading-snug mb-1 sm:mb-2">
              Smart Riverfront Parking for Millions of Pilgrims
            </h2>
            <p className="text-[10.5px] sm:text-xs text-slate-300 leading-snug sm:leading-relaxed mb-2 sm:mb-4">
              Automated online slot booking, QR gate access, live 3D guidance, and inclusive offline Help Desk support.
            </p>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-center">
              <div className="rounded-lg sm:rounded-xl bg-slate-900/70 p-1.5 sm:p-2.5 border border-sky-400/20">
                <Car className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-sky-400 mx-auto mb-0.5 sm:mb-1" />
                <div className="text-[10px] sm:text-[11px] font-bold text-white">Areas A–C</div>
                <div className="text-[9px] sm:text-[10px] text-slate-400">Cars</div>
              </div>
              <div className="rounded-lg sm:rounded-xl bg-slate-900/70 p-1.5 sm:p-2.5 border border-teal-400/20">
                <Bike className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-teal-400 mx-auto mb-0.5 sm:mb-1" />
                <div className="text-[10px] sm:text-[11px] font-bold text-white">Area D</div>
                <div className="text-[9px] sm:text-[10px] text-slate-400">Bikes</div>
              </div>
              <div className="rounded-lg sm:rounded-xl bg-slate-900/70 p-1.5 sm:p-2.5 border border-cyan-400/20">
                <Bus className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-cyan-400 mx-auto mb-0.5 sm:mb-1" />
                <div className="text-[10px] sm:text-[11px] font-bold text-white">Area E</div>
                <div className="text-[9px] sm:text-[10px] text-slate-400">Buses</div>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 2-3: WEB PORTAL REGISTRATION & ALLOCATION */}
        {stage.overlay === 'portal' && (
          <div className="glass-panel pointer-events-auto md:pointer-events-none w-full max-w-[390px] md:w-[390px] max-h-[40dvh] md:max-h-none overflow-y-auto rounded-xl sm:rounded-2xl border border-sky-400/40 shadow-2xl animate-fade-in">
            <div className="bg-gradient-to-r from-sky-700/90 to-teal-700/90 px-3 sm:px-4 py-1.5 sm:py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0 rounded-full bg-emerald-300" />
                <span className="text-[11px] sm:text-xs font-bold tracking-wide text-white truncate">
                  godavariparking.gov.in — Pilgrim Portal
                </span>
              </div>
              <span className="text-[10px] font-mono text-teal-100 shrink-0">LIVE</span>
            </div>
            <div className="p-2.5 sm:p-4 space-y-1.5 sm:space-y-3">
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5 text-xs">
                <div className="rounded-lg sm:rounded-xl bg-slate-900/80 p-1.5 sm:p-2.5 border border-white/10">
                  <div className="text-[9px] sm:text-[10px] text-slate-400">Vehicle Number</div>
                  <div className="font-mono font-bold text-white mt-0.5 text-[10.5px] sm:text-xs">AP 39 GP 2026</div>
                </div>
                <div className="rounded-lg sm:rounded-xl bg-slate-900/80 p-1.5 sm:p-2.5 border border-white/10">
                  <div className="text-[9px] sm:text-[10px] text-slate-400">Vehicle Category</div>
                  <div className="font-semibold text-teal-300 mt-0.5 flex items-center gap-1 text-[10.5px] sm:text-xs">
                    <Car className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" /> Sedan Car
                  </div>
                </div>
              </div>

              <div className="hidden min-[380px]:block rounded-lg sm:rounded-xl bg-slate-900/80 p-2 sm:p-2.5 border border-white/10 text-xs">
                <div className="text-[10px] text-slate-400">Destination Ghat</div>
                <div className="font-semibold text-sky-200 mt-0.5 text-[11px] sm:text-xs">
                  Pushkaralu Main Ghat • Sector 1
                </div>
              </div>

              {portalStep === 0 && (
                <div className="rounded-lg sm:rounded-xl bg-sky-500/20 border border-sky-400/40 py-2 px-3 text-center text-[11px] sm:text-xs font-semibold text-sky-200">
                  Submitting Vehicle Registration...
                </div>
              )}

              {portalStep === 1 && (
                <div className="rounded-lg sm:rounded-xl bg-amber-500/20 border border-amber-400/40 py-2 px-3 text-center text-[11px] sm:text-xs font-semibold text-amber-200">
                  Smart Engine: Allocating Nearest Zone A Slot...
                </div>
              )}

              {portalStep >= 2 && (
                <div className="rounded-lg sm:rounded-xl bg-emerald-950/60 border border-emerald-400/50 p-2.5 sm:p-3 flex items-center gap-2.5 sm:gap-3.5">
                  <div className="bg-white p-1 sm:p-1.5 rounded-lg shrink-0">
                    <QRCodeSVG value="GSP-2026|AREA-A|SLOT-A03|AP39GP2026" size={qrSizePortal} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-emerald-300 text-[11px] sm:text-xs font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                      <span className="truncate">ALLOCATED: AREA A, SLOT A-03</span>
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-slate-300 mt-0.5 sm:mt-1">
                      Pass ID: <span className="font-mono text-white">GSP-2026-A03</span>
                    </div>
                    <div className="mt-1 inline-flex items-center rounded-md bg-amber-500/20 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-amber-300 border border-amber-400/30">
                      STATUS: RESERVED
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STAGE 4: 3D MAP HIGHLIGHT */}
        {stage.overlay === 'map-highlight' && (
          <div className="glass-panel w-full max-w-[350px] md:w-[350px] max-h-[32dvh] md:max-h-none overflow-y-auto rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-cyan-400/40 animate-fade-in">
            <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2">
              <div className="flex items-center gap-1.5 sm:gap-2 text-cyan-300 text-[11px] sm:text-xs font-bold">
                <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                LIVE 3D PARKING GUIDANCE
              </div>
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-amber-300 shrink-0">
                RESERVED
              </span>
            </div>
            <div className="text-base sm:text-lg font-extrabold text-white">Area A • Slot A-03</div>
            <p className="text-[11px] sm:text-xs text-slate-300 mt-1 leading-relaxed">
              Highlighted on the 3D facility map with illuminated smart-lane route chevrons from Entry Gate via West Avenue.
            </p>
            <div className="mt-2.5 sm:mt-3 flex items-center justify-between gap-2 rounded-lg sm:rounded-xl bg-slate-900/75 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs border border-white/10">
              <span className="text-slate-400">Est. Drive Distance</span>
              <span className="font-mono font-bold text-cyan-300">42 meters • Turn Left</span>
            </div>
          </div>
        )}

        {/* STAGE 5: ENTRY GATE QR SCANNER */}
        {stage.overlay === 'qr-entry' && (
          <div className="glass-panel w-full max-w-[360px] md:w-[360px] max-h-[32dvh] md:max-h-none overflow-y-auto rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-teal-400/40 animate-fade-in">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-teal-300 mb-2.5 sm:mb-3">
              <QrCode className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              ENTRY GATE QR VERIFICATION
            </div>
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative bg-white p-1.5 sm:p-2 rounded-lg sm:rounded-xl shrink-0 overflow-hidden">
                <QRCodeSVG value="GSP-2026|AREA-A|SLOT-A03|AP39GP2026" size={qrSizeEntry} />
                {entryScanActive && (
                  <div className="absolute inset-x-0 h-1 bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-scan-line" />
                )}
              </div>
              <div className="space-y-1 sm:space-y-1.5 min-w-0">
                <div className="text-xs sm:text-sm font-bold text-white">AP 39 GP 2026</div>
                <div className="text-[11px] sm:text-xs text-slate-300">Assigned: Area A • Slot A-03</div>
                {time < 30.8 ? (
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/20 px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-cyan-300 border border-cyan-400/30">
                    Scanning QR Pass...
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-emerald-300 border border-emerald-400/40">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    QR VERIFIED • GATE OPEN
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STAGE 6: HELP DESK OFFLINE DRIVER & PRINTED TOKEN */}
        {stage.overlay === 'helpdesk' && (
          <div className="glass-panel w-full max-w-[390px] md:w-[390px] max-h-[34dvh] md:max-h-none overflow-y-auto rounded-xl sm:rounded-2xl border border-amber-400/40 shadow-2xl animate-fade-in">
            <div className="bg-gradient-to-r from-teal-700/90 to-amber-700/80 px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-bold tracking-wide text-white truncate">
                HELP DESK • OFFLINE DRIVER TERMINAL
              </span>
              <span className="rounded bg-black/30 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber-200 shrink-0">
                NO SMARTPHONE
              </span>
            </div>
            <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
              <div className="grid grid-cols-1 min-[350px]:grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg sm:rounded-xl bg-slate-900/80 p-2 sm:p-2.5 border border-white/10">
                  <div className="text-[10px] text-slate-400">Pilgrim Vehicle</div>
                  <div className="font-mono font-bold text-white mt-0.5 text-[11px] sm:text-xs">AP 05 PQ 4812</div>
                </div>
                <div className="rounded-lg sm:rounded-xl bg-slate-900/80 p-2 sm:p-2.5 border border-white/10">
                  <div className="text-[10px] text-slate-400">Allocated Slot</div>
                  <div className="font-bold text-amber-300 mt-0.5 text-[11px] sm:text-xs">
                    {helpDeskStep >= 1 ? 'Area B • Slot B-02' : 'Checking Availability...'}
                  </div>
                </div>
              </div>

              {helpDeskStep >= 2 ? (
                <div className="rounded-lg sm:rounded-xl bg-white text-slate-900 p-2.5 sm:p-3 shadow-lg border-l-4 border-teal-600 flex items-center gap-2.5 sm:gap-3">
                  <div className="shrink-0">
                    <QRCodeSVG value="GSP-OFFLINE|AREA-B|SLOT-B02|AP05PQ4812" size={qrSizeToken} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[9px] sm:text-[10px] font-extrabold tracking-wider text-teal-700 uppercase">
                        Printed Parking Token
                      </span>
                      <Printer className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                    </div>
                    <div className="text-sm sm:text-base font-black text-slate-900 leading-tight mt-0.5">
                      SLOT B-02 • AREA B
                    </div>
                    <div className="text-[10px] sm:text-[11px] font-mono text-slate-600 truncate">
                      Token #HD-028 • AP 05 PQ 4812
                    </div>
                    <div className="text-[10px] font-semibold text-emerald-700 mt-0.5 sm:mt-1">
                      {helpDeskStep >= 3 ? 'Token Handed to Driver' : 'Printing Thermal QR Pass...'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg sm:rounded-xl bg-slate-900/80 p-2.5 sm:p-3 text-[11px] sm:text-xs text-amber-200 border border-amber-400/30">
                  Staff registering offline driver details at counter...
                </div>
              )}
            </div>
          </div>
        )}

        {/* STAGE 7: EXIT QR VERIFICATION & SLOT AVAILABLE */}
        {stage.overlay === 'qr-exit' && (
          <div className="glass-panel w-full max-w-[370px] md:w-[370px] max-h-[32dvh] md:max-h-none overflow-y-auto rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-emerald-400/40 animate-fade-in">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-emerald-300 mb-2.5 sm:mb-3">
              <QrCode className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              EXIT GATE QR VERIFICATION
            </div>
            {time < 64.6 ? (
              <div className="text-[11px] sm:text-xs text-slate-200 leading-relaxed">
                Vehicle <span className="font-mono font-bold text-white">AP 39 GP 2026</span> leaves{' '}
                <span className="font-bold text-sky-300">Slot A-03</span> and drives along the riverfront loop toward the Exit Gate.
              </div>
            ) : (
              <div className="flex items-center gap-3 sm:gap-3.5">
                <div className="relative bg-white p-1.5 sm:p-2 rounded-lg sm:rounded-xl shrink-0 overflow-hidden">
                  <QRCodeSVG value="GSP-2026|AREA-A|SLOT-A03|EXIT" size={qrSizeExit} />
                  {exitScanActive && (
                    <div className="absolute inset-x-0 h-1 bg-emerald-500 shadow-[0_0_12px_#10b981] animate-scan-line" />
                  )}
                </div>
                <div className="space-y-1 sm:space-y-1.5 min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-white">Exit Pass Verified</div>
                  <div className="text-[11px] sm:text-xs text-slate-300">
                    Slot A-03:{' '}
                    <span
                      className={`font-bold ${
                        demoState.slotA03Status === 'AVAILABLE'
                          ? 'text-emerald-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {demoState.slotA03Status}
                    </span>
                  </div>
                  {demoState.slotA03Status === 'AVAILABLE' && (
                    <div className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-emerald-300 border border-emerald-400/30">
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                      OCCUPIED → AVAILABLE
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STAGE 8: SUMMARY CARD */}
        {stage.overlay === 'summary' && (
          <div className="glass-panel w-full max-w-[390px] md:w-[390px] max-h-[34dvh] md:max-h-none overflow-y-auto rounded-xl sm:rounded-2xl p-3.5 sm:p-5 border border-teal-400/40 animate-fade-in">
            <div className="text-[10px] sm:text-xs font-bold tracking-wider text-teal-300 uppercase mb-1.5 sm:mb-2">
              System Highlights
            </div>
            <h3 className="text-[clamp(0.95rem,2.8vw,1.125rem)] font-bold text-white mb-2 sm:mb-3">
              Ready for Godavari Pushkaralu Deployment
            </h3>
            <ul className="space-y-1.5 sm:space-y-2 text-[11px] sm:text-xs text-slate-200">
              <li className="flex items-start sm:items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                <span>Separate zones for Cars (A–C), Bikes (D) & Buses (E)</span>
              </li>
              <li className="flex items-start sm:items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                <span>Web booking + instant QR gate check-in & exit release</span>
              </li>
              <li className="flex items-start sm:items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                <span>Inclusive Help Desk with printed QR tokens for all pilgrims</span>
              </li>
              <li className="flex items-start sm:items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                <span>Real-time 3D slot status tracking (Available / Reserved / Occupied)</span>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* BOTTOM: Stage Explanation Banner */}
      <div className={`flex flex-col gap-2 ${!isRecordingMode ? 'mb-[5.75rem] md:mb-14' : ''}`}>
        <div className="glass-panel mx-auto w-full max-w-4xl rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-5 sm:py-3.5 border border-teal-400/30 shadow-2xl">
          <div className="flex items-start sm:items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-start sm:items-center gap-2 sm:gap-3 min-w-0">
              <span className="shrink-0 rounded-md sm:rounded-lg bg-gradient-to-r from-teal-500 to-sky-500 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-black tracking-wider text-slate-950 mt-0.5 sm:mt-0">
                {stage.code}
              </span>
              <div className="min-w-0">
                <h2 className="text-[clamp(0.82rem,2.4vw,1rem)] font-bold text-white leading-tight sm:truncate">
                  {stage.title}
                </h2>
                <p className="text-[11px] sm:text-xs text-sky-100/85 line-clamp-2 sm:truncate mt-0.5 sm:mt-0">
                  {stage.description}
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right font-mono text-[11px] sm:text-xs text-teal-300">
              {Math.floor(time)}s / {TOTAL_DEMO_DURATION}s
            </div>
          </div>
          {/* Smooth Timeline Progress Bar */}
          <div className="mt-2 sm:mt-2.5 h-1 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-400 via-cyan-400 to-sky-400 transition-[width] duration-150"
              style={{ width: `${(time / TOTAL_DEMO_DURATION) * 100}%` }}
            />
          </div>
          <div className="mt-1 hidden sm:flex justify-between text-[10px] text-slate-400">
            <span>Stage progress: {Math.round(stageProgress * 100)}%</span>
            <span>Godavari Pushkaralu Smart Mobility Initiative</span>
          </div>
        </div>
      </div>
    </div>
  );
};
