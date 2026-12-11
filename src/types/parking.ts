export type SlotStatus = 'AVAILABLE' | 'RESERVED' | 'OCCUPIED';

export type AreaId = 'A' | 'B' | 'C' | 'D' | 'E';

export type VehicleCategory = 'CAR' | 'BIKE' | 'BUS';

export interface ParkingSlotDef {
  id: string;
  area: AreaId;
  category: VehicleCategory;
  position: [number, number, number];
  rotationY: number;
  width: number;
  depth: number;
  initialStatus: SlotStatus;
  parkedColor?: string;
}

export interface AreaDef {
  id: AreaId;
  name: string;
  subtitle: string;
  category: VehicleCategory;
  center: [number, number, number];
  signPosition: [number, number, number];
  signRotationY: number;
  color: string;
}

export type DemoOverlayType =
  | 'none'
  | 'title'
  | 'portal'
  | 'map-highlight'
  | 'qr-entry'
  | 'helpdesk'
  | 'qr-exit'
  | 'summary';

export interface DemoStageInfo {
  id: number;
  code: string;
  title: string;
  description: string;
  startTime: number;
  endTime: number;
  overlay: DemoOverlayType;
}

export interface DemoFrameState {
  time: number;
  stage: DemoStageInfo;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  heroCar: {
    visible: boolean;
    position: [number, number, number];
    rotationY: number;
    speed: number;
    headlightsOn: boolean;
    brakeLightsOn: boolean;
  };
  slotA03Status: SlotStatus;
  slotA03Highlighted: boolean;
  slotB02Status: SlotStatus;
  slotB02Highlighted: boolean;
  showRouteGuide: boolean;
  entryBarrierAngle: number; // 0 = closed, ~1.42 = open
  exitBarrierAngle: number;
  entryScanActive: boolean;
  exitScanActive: boolean;
  portalStep: number; // 0: typing, 1: submitting, 2: allocated
  helpDeskStep: number; // 0: walking up, 1: registering, 2: printing token, 3: handed over
  pedestrianPos: [number, number, number];
  pedestrianRotY: number;
  pedestrianHasToken: boolean;
}
