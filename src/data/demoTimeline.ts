import { DemoFrameState, DemoStageInfo, SlotStatus } from '../types/parking';

export const TOTAL_DEMO_DURATION = 78.0;

export const DEMO_STAGES: DemoStageInfo[] = [
  {
    id: 0,
    code: 'INTRO',
    title: 'Godavari Smart Parking System',
    description: 'AI & IoT-enabled parking guidance facility for Godavari Pushkaralu pilgrims — Zones A–E for Cars, Bikes & Buses.',
    startTime: 0,
    endTime: 6.5,
    overlay: 'title',
  },
  {
    id: 1,
    code: 'STAGE 01',
    title: 'Vehicle Arrives at Entrance',
    description: 'Pilgrim car (AP 39 GP 2026) approaches the Godavari Smart Parking entry plaza.',
    startTime: 6.5,
    endTime: 12.5,
    overlay: 'none',
  },
  {
    id: 2,
    code: 'STAGE 02–03',
    title: 'Web Registration & Slot Allocation',
    description: 'Driver registers on the web portal. System allocates Area A, Slot A-03 (Status: RESERVED) and issues a QR pass.',
    startTime: 12.5,
    endTime: 20.0,
    overlay: 'portal',
  },
  {
    id: 3,
    code: 'STAGE 04',
    title: '3D Parking Map Highlight',
    description: 'Allocated Slot A-03 illuminates on the live 3D facility map with glowing road guidance.',
    startTime: 20.0,
    endTime: 26.0,
    overlay: 'map-highlight',
  },
  {
    id: 4,
    code: 'STAGE 05',
    title: 'Entry Gate QR Verification',
    description: 'Gate staff scans the driver’s QR code; the automated boom barrier opens for entry.',
    startTime: 26.0,
    endTime: 33.0,
    overlay: 'qr-entry',
  },
  {
    id: 5,
    code: 'STAGE 06–07',
    title: 'Guided Arrival & Slot Occupied',
    description: 'Car drives along the guided road to Area A, Slot A-03. Status updates from RESERVED to OCCUPIED.',
    startTime: 33.0,
    endTime: 43.0,
    overlay: 'none',
  },
  {
    id: 6,
    code: 'STAGE 08',
    title: 'Help Desk — Offline Pilgrim Support',
    description: 'A driver without a smartphone visits the Help Desk. Staff allocates Slot B-02 and prints a physical QR parking token.',
    startTime: 43.0,
    endTime: 57.5,
    overlay: 'helpdesk',
  },
  {
    id: 7,
    code: 'STAGE 09–10',
    title: 'Exit QR Verification & Slot Release',
    description: 'Car exits Slot A-03 toward the exit gate. Exit QR is verified and Slot A-03 resets from OCCUPIED to AVAILABLE.',
    startTime: 57.5,
    endTime: 69.5,
    overlay: 'qr-exit',
  },
  {
    id: 8,
    code: 'SUMMARY',
    title: 'Smart Mobility for Godavari Pushkaralu',
    description: 'Fast, contactless, and inclusive smart parking across all 5 zones along the Godavari riverfront.',
    startTime: 69.5,
    endTime: 78.0,
    overlay: 'summary',
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

interface Vec2 {
  x: number;
  z: number;
}

function buildFilletedPolyline(waypoints: Vec2[], radius = 2.0, cornerSamples = 8): Vec2[] {
  if (waypoints.length < 3) return waypoints;
  const result: Vec2[] = [waypoints[0]];

  for (let i = 1; i < waypoints.length - 1; i++) {
    const prev = waypoints[i - 1];
    const curr = waypoints[i];
    const next = waypoints[i + 1];

    const v1x = curr.x - prev.x;
    const v1z = curr.z - prev.z;
    const len1 = Math.hypot(v1x, v1z) || 1;

    const v2x = next.x - curr.x;
    const v2z = next.z - curr.z;
    const len2 = Math.hypot(v2x, v2z) || 1;

    const r = Math.min(radius, len1 * 0.4, len2 * 0.4);
    const pStart = { x: curr.x - (v1x / len1) * r, z: curr.z - (v1z / len1) * r };
    const pEnd = { x: curr.x + (v2x / len2) * r, z: curr.z + (v2z / len2) * r };

    for (let s = 0; s <= cornerSamples; s++) {
      const u = s / cornerSamples;
      const omt = 1 - u;
      // Quadratic Bezier fillet
      result.push({
        x: omt * omt * pStart.x + 2 * omt * u * curr.x + u * u * pEnd.x,
        z: omt * omt * pStart.z + 2 * omt * u * curr.z + u * u * pEnd.z,
      });
    }
  }

  result.push(waypoints[waypoints.length - 1]);
  return result;
}

function samplePolyline(
  pts: Vec2[],
  progress: number
): { x: number; z: number; yaw: number } {
  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
    segLengths.push(d);
    total += d;
  }
  if (total === 0) return { x: pts[0].x, z: pts[0].z, yaw: Math.PI / 2 };

  const targetDist = clamp01(progress) * total;
  let accum = 0;
  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i];
    if (accum + segLen >= targetDist || i === segLengths.length - 1) {
      const localT = segLen > 0 ? (targetDist - accum) / segLen : 0;
      const x = lerp(pts[i].x, pts[i + 1].x, localT);
      const z = lerp(pts[i].z, pts[i + 1].z, localT);
      const dx = pts[i + 1].x - pts[i].x;
      const dz = pts[i + 1].z - pts[i].z;
      const yaw = Math.atan2(dx, dz);
      return { x, z, yaw };
    }
    accum += segLen;
  }
  const last = pts[pts.length - 1];
  return { x: last.x, z: last.z, yaw: Math.PI / 2 };
}

const ENTRY_DRIVE_PATH = buildFilletedPolyline(
  [
    { x: -17.4, z: 18.0 },
    { x: -11.0, z: 18.0 },
    { x: -11.0, z: 3.5 },
    { x: -17.5, z: 3.5 },
  ],
  2.2,
  10
);

const EXIT_LOOP_PATH = buildFilletedPolyline(
  [
    { x: -11.0, z: 3.5 },
    { x: -11.0, z: -14.0 },
    { x: 4.0, z: -14.0 },
    { x: 4.0, z: 18.0 },
    { x: 13.2, z: 18.0 },
  ],
  2.4,
  10
);

interface CamKeyframe {
  t: number;
  pos: [number, number, number];
  target: [number, number, number];
}

const CAMERA_KEYFRAMES: CamKeyframe[] = [
  { t: 0.0, pos: [22, 26, 42], target: [4, 0, 1] },
  { t: 5.5, pos: [-8, 22, 38], target: [2, 0, 2] },
  { t: 7.0, pos: [-28, 6.2, 26.5], target: [-20, 1.0, 18] },
  { t: 12.0, pos: [-25, 5.2, 25.0], target: [-19.5, 1.0, 18] },
  { t: 14.0, pos: [-24, 6.0, 25.5], target: [-18.5, 1.2, 18] },
  { t: 19.5, pos: [-22, 7.5, 25.0], target: [-17.5, 1.0, 16.5] },
  { t: 21.5, pos: [-14, 24, 19], target: [-14, 0, 4] },
  { t: 25.5, pos: [-16, 22, 16], target: [-15, 0, 3.5] },
  { t: 27.0, pos: [-21.0, 3.8, 23.6], target: [-15.8, 1.3, 18.0] },
  { t: 32.5, pos: [-20.5, 4.0, 23.8], target: [-15.5, 1.3, 18.0] },
  { t: 35.0, pos: [-10, 8.5, 25.0], target: [-11.5, 1.0, 14.0] },
  { t: 39.5, pos: [-9, 9.5, 10.0], target: [-15.5, 0.8, 3.5] },
  { t: 42.5, pos: [-11, 8.5, 11.0], target: [-17.5, 0.8, 3.5] },
  { t: 44.5, pos: [-2.2, 3.6, 29.8], target: [0.6, 1.3, 23.2] },
  { t: 53.0, pos: [-1.8, 3.5, 29.4], target: [0.6, 1.3, 23.2] },
  { t: 57.0, pos: [-2.0, 6.0, 29.0], target: [-2.0, 1.0, 20.0] },
  { t: 58.2, pos: [-10, 9.0, 11.0], target: [-15.0, 0.8, 3.5] },
  { t: 61.2, pos: [-5, 16.0, -5.0], target: [-4.0, 0.5, -12.0] },
  { t: 63.5, pos: [11, 11.0, 10.0], target: [5.0, 0.8, 6.0] },
  { t: 65.0, pos: [10.2, 3.8, 23.6], target: [15.5, 1.3, 18.0] },
  { t: 68.5, pos: [12.5, 6.0, 25.5], target: [20.0, 1.0, 18.0] },
  { t: 71.0, pos: [18, 26, 42], target: [4, 0, 1] },
  { t: 78.0, pos: [-6, 25, 42], target: [4, 0, 1] },
];

function evaluateCamera(time: number): {
  pos: [number, number, number];
  target: [number, number, number];
} {
  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    const a = CAMERA_KEYFRAMES[i];
    const b = CAMERA_KEYFRAMES[i + 1];
    if (time >= a.t && time <= b.t) {
      const u = smoothstep((time - a.t) / (b.t - a.t));
      return {
        pos: lerpVec3(a.pos, b.pos, u),
        target: lerpVec3(a.target, b.target, u),
      };
    }
  }
  const last = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];
  return { pos: last.pos, target: last.target };
}

export function getDemoStage(time: number): DemoStageInfo {
  for (const s of DEMO_STAGES) {
    if (time >= s.startTime && time < s.endTime) return s;
  }
  return DEMO_STAGES[DEMO_STAGES.length - 1];
}

export function evaluateDemoFrame(rawTime: number): DemoFrameState {
  const time = Math.max(0, Math.min(TOTAL_DEMO_DURATION, rawTime));
  const stage = getDemoStage(time);
  const cam = evaluateCamera(time);

  // Hero Car position & orientation
  let carPos: [number, number, number] = [-36, 0, 18];
  let carYaw = Math.PI / 2;
  let carSpeed = 0;
  let headlightsOn = true;
  let brakeLightsOn = false;
  let carVisible = true;

  if (time < 6.5) {
    carPos = [-36, 0, 18];
    carYaw = Math.PI / 2;
  } else if (time < 12.2) {
    // Stage 1: Arrive at queue (-36 -> -20.5)
    const u = smoothstep((time - 6.5) / 5.7);
    carPos = [lerp(-36, -20.5, u), 0, 18];
    carYaw = Math.PI / 2;
    carSpeed = u > 0.02 && u < 0.96 ? 4.2 : 0;
    brakeLightsOn = u > 0.85;
  } else if (time < 26.0) {
    // Waiting at entrance during registration & map highlight
    carPos = [-20.5, 0, 18];
    carYaw = Math.PI / 2;
    brakeLightsOn = true;
  } else if (time < 28.0) {
    // Pull up to Entry Gate scanner (-20.5 -> -17.4)
    const u = smoothstep((time - 26.0) / 1.8);
    carPos = [lerp(-20.5, -17.4, u), 0, 18];
    carYaw = Math.PI / 2;
    carSpeed = u < 0.95 ? 2.5 : 0;
    brakeLightsOn = u >= 0.85;
  } else if (time < 32.5) {
    // Waiting at Entry Gate for QR scan
    carPos = [-17.4, 0, 18];
    carYaw = Math.PI / 2;
    brakeLightsOn = true;
  } else if (time < 40.5) {
    // Drive through Entry Gate -> West Ave -> Area A Slot A-03
    const u = smoothstep((time - 32.5) / 8.0);
    const sample = samplePolyline(ENTRY_DRIVE_PATH, u);
    carPos = [sample.x, 0, sample.z];
    carYaw = sample.yaw;
    carSpeed = u > 0.02 && u < 0.97 ? 5.2 : 0;
    brakeLightsOn = u > 0.92;
  } else if (time < 57.5) {
    // Parked inside Slot A-03
    carPos = [-17.5, 0, 3.5];
    carYaw = -Math.PI / 2;
    headlightsOn = false;
  } else if (time < 59.8) {
    // Reversing smoothly out of Slot A-03 onto West Ave while turning nose North
    const u = smoothstep((time - 57.5) / 2.3);
    carPos = [lerp(-17.5, -11.0, u), 0, 3.5];
    // Swing rear slightly south so nose turns smoothly from -PI/2 toward PI
    carYaw = u < 0.45 ? -Math.PI / 2 : lerpAngle(-Math.PI / 2, Math.PI, (u - 0.45) / 0.55);
    carSpeed = -2.8;
    brakeLightsOn = u > 0.85;
  } else if (time < 64.8) {
    // Drive along North Riverfront Ave & Center Ave to Exit Gate
    const u = smoothstep((time - 59.8) / 5.0);
    const sample = samplePolyline(EXIT_LOOP_PATH, u);
    carPos = [sample.x, 0, sample.z];
    carYaw = sample.yaw;
    carSpeed = u > 0.02 && u < 0.96 ? 6.5 : 0;
    brakeLightsOn = u > 0.88;
  } else if (time < 67.0) {
    // Wait at Exit Gate for Exit QR verification
    carPos = [13.2, 0, 18.0];
    carYaw = Math.PI / 2;
    brakeLightsOn = true;
  } else if (time < 70.5) {
    // Accelerate out through Exit Gate
    const u = smoothstep((time - 67.0) / 3.5);
    carPos = [lerp(13.2, 40.0, u), 0, 18.0];
    carYaw = Math.PI / 2;
    carSpeed = 7.0;
    if (time > 70.2) carVisible = false;
  } else {
    carVisible = false;
  }

  // Slot A-03 Status Lifecycle
  let slotA03Status: SlotStatus = 'AVAILABLE';
  if (time >= 17.2 && time < 40.5) {
    slotA03Status = 'RESERVED';
  } else if (time >= 40.5 && time < 66.5) {
    slotA03Status = 'OCCUPIED';
  } else if (time >= 66.5) {
    slotA03Status = 'AVAILABLE';
  }

  // Slot B-02 Status Lifecycle (Help Desk Scene)
  const slotB02Status: SlotStatus = time >= 51.0 ? 'RESERVED' : 'AVAILABLE';

  // Entry & Exit Boom Barriers
  let entryBarrierAngle = 0;
  if (time >= 30.8 && time < 32.0) {
    entryBarrierAngle = lerp(0, 1.42, smoothstep((time - 30.8) / 1.2));
  } else if (time >= 32.0 && time < 35.2) {
    entryBarrierAngle = 1.42;
  } else if (time >= 35.2 && time < 36.6) {
    entryBarrierAngle = lerp(1.42, 0, smoothstep((time - 35.2) / 1.4));
  }

  let exitBarrierAngle = 0;
  if (time >= 65.8 && time < 66.8) {
    exitBarrierAngle = lerp(0, 1.42, smoothstep((time - 65.8) / 1.0));
  } else if (time >= 66.8 && time < 69.2) {
    exitBarrierAngle = 1.42;
  } else if (time >= 69.2 && time < 70.4) {
    exitBarrierAngle = lerp(1.42, 0, smoothstep((time - 69.2) / 1.2));
  }

  // QR Scanner states
  const entryScanActive = time >= 28.0 && time <= 31.2;
  const exitScanActive = time >= 64.7 && time <= 66.4;

  // Portal UI animation steps
  let portalStep = 0;
  if (time >= 14.8 && time < 17.2) portalStep = 1;
  else if (time >= 17.2) portalStep = 2;

  // Help Desk Offline Driver animation
  let helpDeskStep = 0;
  let pedestrianPos: [number, number, number] = [4.8, 0, 27.2];
  let pedestrianRotY = -Math.PI * 0.75;
  let pedestrianHasToken = false;

  if (time < 43.5) {
    pedestrianPos = [5.2, 0, 27.5];
    pedestrianRotY = -Math.PI * 0.75;
  } else if (time < 47.0) {
    // Walk up to Help Desk counter
    const u = smoothstep((time - 43.5) / 3.5);
    pedestrianPos = [lerp(5.2, 0.2, u), 0, lerp(27.5, 25.0, u)];
    pedestrianRotY = Math.PI; // Facing North (-Z) toward Help Desk
    helpDeskStep = 0;
  } else if (time < 50.8) {
    pedestrianPos = [0.2, 0, 25.0];
    pedestrianRotY = Math.PI;
    helpDeskStep = 1;
  } else if (time < 53.5) {
    pedestrianPos = [0.2, 0, 25.0];
    pedestrianRotY = Math.PI;
    helpDeskStep = 2;
  } else if (time < 57.5) {
    helpDeskStep = 3;
    pedestrianHasToken = true;
    const u = smoothstep((time - 54.0) / 3.5);
    pedestrianPos = [lerp(0.2, -5.8, u), 0, lerp(25.0, 21.5, u)];
    pedestrianRotY = Math.atan2(-6.0, -3.5);
  } else {
    helpDeskStep = 3;
    pedestrianHasToken = true;
    pedestrianPos = [-5.8, 0, 21.5];
    pedestrianRotY = Math.PI;
  }

  return {
    time,
    stage,
    cameraPos: cam.pos,
    cameraTarget: cam.target,
    heroCar: {
      visible: carVisible,
      position: carPos,
      rotationY: carYaw,
      speed: carSpeed,
      headlightsOn,
      brakeLightsOn,
    },
    slotA03Status,
    slotA03Highlighted: time >= 17.2 && time < 40.5,
    slotB02Status,
    slotB02Highlighted: time >= 51.0 && time < 58.0,
    showRouteGuide: time >= 20.0 && time < 40.5,
    entryBarrierAngle,
    exitBarrierAngle,
    entryScanActive,
    exitScanActive,
    portalStep,
    helpDeskStep,
    pedestrianPos,
    pedestrianRotY,
    pedestrianHasToken,
  };
}
