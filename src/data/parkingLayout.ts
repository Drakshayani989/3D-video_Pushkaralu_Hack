import { AreaDef, ParkingSlotDef } from '../types/parking';

export const STATUS_COLORS = {
  AVAILABLE: '#10b981', // Emerald teal
  RESERVED: '#f59e0b',  // Amber gold
  OCCUPIED: '#ef4444',  // Crimson red
} as const;

export const AREAS: AreaDef[] = [
  {
    id: 'A',
    name: 'AREA A • CARS',
    subtitle: 'Smart Sedan Zone (Web & QR)',
    category: 'CAR',
    center: [-17.5, 0, 1.75],
    signPosition: [-15.2, 0, 13.0],
    signRotationY: 0,
    color: '#0ea5e9',
  },
  {
    id: 'B',
    name: 'AREA B • CARS',
    subtitle: 'Central Pilgrim Car Zone',
    category: 'CAR',
    center: [-5.8, 0, 1.75],
    signPosition: [-5.8, 0, 13.0],
    signRotationY: 0,
    color: '#14b8a6',
  },
  {
    id: 'C',
    name: 'AREA C • CARS',
    subtitle: 'East Pavilion Car Zone',
    category: 'CAR',
    center: [11.5, 0, 5.5],
    signPosition: [11.5, 0, 13.0],
    signRotationY: 0,
    color: '#06b6d4',
  },
  {
    id: 'D',
    name: 'AREA D • BIKES',
    subtitle: 'Solar Canopy Two-Wheelers',
    category: 'BIKE',
    center: [11.5, 0, -6.2],
    signPosition: [11.5, 0, -11.5],
    signRotationY: 0,
    color: '#2dd4bf',
  },
  {
    id: 'E',
    name: 'AREA E • BUSES',
    subtitle: 'Pushkaralu Pilgrim Coaches',
    category: 'BUS',
    center: [26.8, 0, 0],
    signPosition: [23.2, 0, 13.0],
    signRotationY: 0,
    color: '#38bdf8',
  },
];

const CAR_COLORS = ['#3b82f6', '#64748b', '#0f766e', '#cbd5e1', '#1e40af', '#0284c7', '#475569'];
const BIKE_COLORS = ['#0ea5e9', '#14b8a6', '#f97316', '#334155', '#e2e8f0', '#0284c7'];
const BUS_COLORS = ['#0284c7', '#0d9488', '#1d4ed8'];

export const INITIAL_SLOTS: ParkingSlotDef[] = [
  // AREA A - Cars (6 slots)
  { id: 'A-01', area: 'A', category: 'CAR', position: [-17.5, 0, 10.5], rotationY: -Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'OCCUPIED', parkedColor: CAR_COLORS[0] },
  { id: 'A-02', area: 'A', category: 'CAR', position: [-17.5, 0, 7.0], rotationY: -Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'OCCUPIED', parkedColor: CAR_COLORS[1] },
  { id: 'A-03', area: 'A', category: 'CAR', position: [-17.5, 0, 3.5], rotationY: -Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'AVAILABLE' },
  { id: 'A-04', area: 'A', category: 'CAR', position: [-17.5, 0, 0.0], rotationY: -Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'AVAILABLE' },
  { id: 'A-05', area: 'A', category: 'CAR', position: [-17.5, 0, -3.5], rotationY: -Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'OCCUPIED', parkedColor: CAR_COLORS[2] },
  { id: 'A-06', area: 'A', category: 'CAR', position: [-17.5, 0, -7.0], rotationY: -Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'AVAILABLE' },

  // AREA B - Cars (6 slots)
  { id: 'B-01', area: 'B', category: 'CAR', position: [-5.8, 0, 10.5], rotationY: Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'OCCUPIED', parkedColor: CAR_COLORS[3] },
  { id: 'B-02', area: 'B', category: 'CAR', position: [-5.8, 0, 7.0], rotationY: Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'AVAILABLE' },
  { id: 'B-03', area: 'B', category: 'CAR', position: [-5.8, 0, 3.5], rotationY: Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'OCCUPIED', parkedColor: CAR_COLORS[4] },
  { id: 'B-04', area: 'B', category: 'CAR', position: [-5.8, 0, 0.0], rotationY: Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'AVAILABLE' },
  { id: 'B-05', area: 'B', category: 'CAR', position: [-5.8, 0, -3.5], rotationY: Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'OCCUPIED', parkedColor: CAR_COLORS[5] },
  { id: 'B-06', area: 'B', category: 'CAR', position: [-5.8, 0, -7.0], rotationY: Math.PI / 2, width: 2.7, depth: 4.8, initialStatus: 'AVAILABLE' },

  // AREA C - Cars (6 slots in 2 columns)
  { id: 'C-01', area: 'C', category: 'CAR', position: [9.0, 0, 9.5], rotationY: Math.PI / 2, width: 2.7, depth: 4.5, initialStatus: 'OCCUPIED', parkedColor: CAR_COLORS[6] },
  { id: 'C-02', area: 'C', category: 'CAR', position: [9.0, 0, 5.5], rotationY: Math.PI / 2, width: 2.7, depth: 4.5, initialStatus: 'AVAILABLE' },
  { id: 'C-03', area: 'C', category: 'CAR', position: [9.0, 0, 1.5], rotationY: Math.PI / 2, width: 2.7, depth: 4.5, initialStatus: 'OCCUPIED', parkedColor: CAR_COLORS[0] },
  { id: 'C-04', area: 'C', category: 'CAR', position: [14.0, 0, 9.5], rotationY: -Math.PI / 2, width: 2.7, depth: 4.5, initialStatus: 'AVAILABLE' },
  { id: 'C-05', area: 'C', category: 'CAR', position: [14.0, 0, 5.5], rotationY: -Math.PI / 2, width: 2.7, depth: 4.5, initialStatus: 'OCCUPIED', parkedColor: CAR_COLORS[2] },
  { id: 'C-06', area: 'C', category: 'CAR', position: [14.0, 0, 1.5], rotationY: -Math.PI / 2, width: 2.7, depth: 4.5, initialStatus: 'AVAILABLE' },

  // AREA D - Bikes (8 slots)
  { id: 'D-01', area: 'D', category: 'BIKE', position: [8.5, 0, -8.2], rotationY: Math.PI, width: 1.5, depth: 2.6, initialStatus: 'OCCUPIED', parkedColor: BIKE_COLORS[0] },
  { id: 'D-02', area: 'D', category: 'BIKE', position: [10.5, 0, -8.2], rotationY: Math.PI, width: 1.5, depth: 2.6, initialStatus: 'OCCUPIED', parkedColor: BIKE_COLORS[1] },
  { id: 'D-03', area: 'D', category: 'BIKE', position: [12.5, 0, -8.2], rotationY: Math.PI, width: 1.5, depth: 2.6, initialStatus: 'AVAILABLE' },
  { id: 'D-04', area: 'D', category: 'BIKE', position: [14.5, 0, -8.2], rotationY: Math.PI, width: 1.5, depth: 2.6, initialStatus: 'OCCUPIED', parkedColor: BIKE_COLORS[2] },
  { id: 'D-05', area: 'D', category: 'BIKE', position: [8.5, 0, -4.2], rotationY: 0, width: 1.5, depth: 2.6, initialStatus: 'OCCUPIED', parkedColor: BIKE_COLORS[3] },
  { id: 'D-06', area: 'D', category: 'BIKE', position: [10.5, 0, -4.2], rotationY: 0, width: 1.5, depth: 2.6, initialStatus: 'AVAILABLE' },
  { id: 'D-07', area: 'D', category: 'BIKE', position: [12.5, 0, -4.2], rotationY: 0, width: 1.5, depth: 2.6, initialStatus: 'OCCUPIED', parkedColor: BIKE_COLORS[4] },
  { id: 'D-08', area: 'D', category: 'BIKE', position: [14.5, 0, -4.2], rotationY: 0, width: 1.5, depth: 2.6, initialStatus: 'OCCUPIED', parkedColor: BIKE_COLORS[5] },

  // AREA E - Buses (4 slots)
  { id: 'E-01', area: 'E', category: 'BUS', position: [26.8, 0, 9.0], rotationY: -Math.PI / 2, width: 3.8, depth: 9.2, initialStatus: 'OCCUPIED', parkedColor: BUS_COLORS[0] },
  { id: 'E-02', area: 'E', category: 'BUS', position: [26.8, 0, 3.0], rotationY: -Math.PI / 2, width: 3.8, depth: 9.2, initialStatus: 'OCCUPIED', parkedColor: BUS_COLORS[1] },
  { id: 'E-03', area: 'E', category: 'BUS', position: [26.8, 0, -3.0], rotationY: -Math.PI / 2, width: 3.8, depth: 9.2, initialStatus: 'AVAILABLE' },
  { id: 'E-04', area: 'E', category: 'BUS', position: [26.8, 0, -9.0], rotationY: -Math.PI / 2, width: 3.8, depth: 9.2, initialStatus: 'OCCUPIED', parkedColor: BUS_COLORS[2] },
];

export const ENTRY_ROUTE_POINTS: [number, number, number][] = [
  [-20.5, 0.08, 18.0],
  [-15.0, 0.08, 18.0],
  [-11.8, 0.08, 18.0],
  [-11.0, 0.08, 16.5],
  [-11.0, 0.08, 4.5],
  [-12.2, 0.08, 3.5],
  [-17.5, 0.08, 3.5],
];
