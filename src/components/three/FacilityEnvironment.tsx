import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Billboard, Text } from '@react-three/drei';
import { AREAS, ENTRY_ROUTE_POINTS, STATUS_COLORS } from '../../data/parkingLayout';
import { ParkingSlotDef, SlotStatus } from '../../types/parking';
import { BikeModel, BusModel, CarModel } from './Vehicles';
import { ParkingStaff } from './Characters';

const Tree: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.0, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.24, 2.0, 8]} />
      <meshStandardMaterial color="#5c4033" roughness={0.9} />
    </mesh>
    <mesh position={[0, 2.5, 0]} castShadow>
      <dodecahedronGeometry args={[1.15, 1]} />
      <meshStandardMaterial color="#0f766e" roughness={0.85} />
    </mesh>
    <mesh position={[0.45, 2.1, 0.35]} castShadow>
      <dodecahedronGeometry args={[0.75, 1]} />
      <meshStandardMaterial color="#115e59" roughness={0.85} />
    </mesh>
  </group>
);

const StreetLamp: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 2.2, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.09, 4.4, 8]} />
      <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
    </mesh>
    <mesh position={[0.35, 4.35, 0]}>
      <boxGeometry args={[0.75, 0.1, 0.25]} />
      <meshStandardMaterial color="#0f172a" />
    </mesh>
    <mesh position={[0.5, 4.28, 0]}>
      <boxGeometry args={[0.38, 0.05, 0.2]} />
      <meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={1.6} />
    </mesh>
  </group>
);

const GateStructure: React.FC<{
  position: [number, number, number];
  title: string;
  subtitle: string;
  barrierAngle: number;
  scanActive: boolean;
  isEntry: boolean;
  demoTime?: number;
}> = ({ position, title, subtitle, barrierAngle, scanActive, isEntry, demoTime }) => {
  const statusColor = barrierAngle > 0.3 ? '#10b981' : scanActive ? '#22d3ee' : '#f59e0b';

  return (
    <group position={position}>
      {/* Support Pillars straddling the road (Z = -3.0 and +3.0 relative to road center) */}
      <mesh position={[0, 2.3, -3.1]} castShadow>
        <boxGeometry args={[0.55, 4.6, 0.55]} />
        <meshStandardMaterial color="#0f2942" metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.3, 3.1]} castShadow>
        <boxGeometry args={[0.55, 4.6, 0.55]} />
        <meshStandardMaterial color="#0f2942" metalness={0.4} roughness={0.3} />
      </mesh>

      {/* Overhead Canopy Arch */}
      <mesh position={[0, 4.7, 0]} castShadow>
        <boxGeometry args={[1.4, 0.9, 7.2]} />
        <meshStandardMaterial color="#0c4a6e" metalness={0.45} roughness={0.28} />
      </mesh>
      <mesh position={[0, 4.25, 0]}>
        <boxGeometry args={[1.45, 0.1, 7.24]} />
        <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.85} />
      </mesh>

      {/* Facing West (-X) and East (+X) Sign Text */}
      <Text
        position={[-0.73, 4.82, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        fontSize={0.36}
        color="#f8fafc"
        anchorX="center"
        fontWeight={700}
      >
        {title}
      </Text>
      <Text
        position={[-0.73, 4.46, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        fontSize={0.22}
        color="#5eead4"
        anchorX="center"
      >
        {subtitle}
      </Text>
      <Text
        position={[0.73, 4.82, 0]}
        rotation={[0, Math.PI / 2, 0]}
        fontSize={0.36}
        color="#f8fafc"
        anchorX="center"
        fontWeight={700}
      >
        {title}
      </Text>
      <Text
        position={[0.73, 4.46, 0]}
        rotation={[0, Math.PI / 2, 0]}
        fontSize={0.22}
        color="#5eead4"
        anchorX="center"
      >
        {subtitle}
      </Text>

      {/* Gate Booth Kiosk */}
      <mesh position={[0, 1.1, -4.1]} castShadow>
        <boxGeometry args={[1.8, 2.2, 1.4]} />
        <meshStandardMaterial color="#0f2942" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.4, -3.38]}>
        <boxGeometry args={[1.2, 0.8, 0.05]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} />
      </mesh>

      {/* LED Signal Indicator */}
      <mesh position={[-0.45, 3.6, -3.0]}>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={2.0}
        />
      </mesh>

      {/* Boom Barrier Pedestal & Arm */}
      <mesh position={[0.6, 0.55, -2.5]} castShadow>
        <boxGeometry args={[0.42, 1.1, 0.42]} />
        <meshStandardMaterial color="#0284c7" roughness={0.3} />
      </mesh>
      <group position={[0.6, 0.98, -2.3]} rotation={[barrierAngle, 0, 0]}>
        <mesh position={[0, 0, 2.35]} castShadow>
          <boxGeometry args={[0.1, 0.12, 4.7]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        {/* Teal/Amber Reflective Stripes on Boom */}
        {[0.8, 1.8, 2.8, 3.8].map((zOff) => (
          <mesh key={zOff} position={[0, 0, zOff]}>
            <boxGeometry args={[0.11, 0.13, 0.42]} />
            <meshStandardMaterial color="#0d9488" emissive="#14b8a6" emissiveIntensity={0.4} />
          </mesh>
        ))}
      </group>

      {/* Staff Member with QR Scanner */}
      <ParkingStaff
        position={[-0.9, 0, -2.4]}
        rotationY={isEntry ? -0.45 : -0.35}
        scanActive={scanActive}
        demoTime={demoTime}
        label={isEntry ? 'Entry QR Staff' : 'Exit QR Staff'}
      />
    </group>
  );
};

const AnimatedRouteGuide: React.FC<{ visible: boolean; demoTime?: number }> = ({
  visible,
  demoTime,
}) => {
  const chevronsRef = useRef<THREE.Group>(null);

  const curve = useMemo(() => {
    const vectors = ENTRY_ROUTE_POINTS.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    return new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.18);
  }, []);

  const tubeGeom = useMemo(() => new THREE.TubeGeometry(curve, 80, 0.14, 8, false), [curve]);

  useFrame(({ clock }) => {
    if (!chevronsRef.current || !visible || demoTime !== undefined) return;
    const t = clock.getElapsedTime();
    chevronsRef.current.children.forEach((child, idx) => {
      const progress = ((t * 0.35 + idx / 12) % 1 + 1) % 1;
      const pt = curve.getPointAt(progress);
      const tan = curve.getTangentAt(progress);
      child.position.set(pt.x, 0.14, pt.z);
      child.rotation.y = Math.atan2(tan.x, tan.z);
    });
  });

  if (!visible) return null;

  return (
    <group>
      <mesh geometry={tubeGeom}>
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.75} />
      </mesh>
      <group ref={chevronsRef}>
        {Array.from({ length: 12 }).map((_, i) => {
          const progress = demoTime !== undefined ? ((demoTime * 0.35 + i / 12) % 1 + 1) % 1 : i / 12;
          const pt = curve.getPointAt(progress);
          const tan = curve.getTangentAt(progress);
          return (
            <mesh key={i} position={[pt.x, 0.14, pt.z]} rotation={[0, Math.atan2(tan.x, tan.z), 0]}>
              <coneGeometry args={[0.32, 0.55, 3]} />
              <meshBasicMaterial color="#fde047" />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

const ParkingSlotMesh: React.FC<{
  slot: ParkingSlotDef;
  status: SlotStatus;
  highlighted: boolean;
  demoTime?: number;
  hideStaticVehicle?: boolean;
  onSelectSlot?: (slotId: string) => void;
}> = ({ slot, status, highlighted, demoTime, hideStaticVehicle = false, onSelectSlot }) => {
  const beaconRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const color = STATUS_COLORS[status];

  useFrame(({ clock }) => {
    if (demoTime !== undefined) return;
    const t = clock.getElapsedTime();
    if (beaconRef.current && highlighted) {
      beaconRef.current.position.y = 2.6 + Math.sin(t * 4) * 0.25;
      beaconRef.current.rotation.y = t * 1.8;
    }
    if (ringRef.current && highlighted) {
      const s = 1 + Math.sin(t * 5) * 0.12;
      ringRef.current.scale.set(s, s, 1);
    }
  });
  const beaconY = highlighted && demoTime !== undefined ? 2.6 + Math.sin(demoTime * 4) * 0.25 : 2.6;
  const beaconRotY = highlighted && demoTime !== undefined ? demoTime * 1.8 : 0;
  const ringScale = highlighted && demoTime !== undefined ? 1 + Math.sin(demoTime * 5) * 0.12 : 1;

  const showStaticVehicle =
    !hideStaticVehicle && slot.initialStatus === 'OCCUPIED' && status === 'OCCUPIED';

  return (
    <group
      position={slot.position}
      rotation={[0, slot.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectSlot?.(slot.id);
      }}
    >
      {/* Slot Base Pad */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[slot.width, 0.02, slot.depth]} />
        <meshStandardMaterial
          color={highlighted ? '#0e7490' : '#1e293b'}
          emissive={highlighted ? '#06b6d4' : '#000000'}
          emissiveIntensity={highlighted ? 0.35 : 0}
          roughness={0.85}
        />
      </mesh>

      {/* Painted Bay Perimeter Lines */}
      <mesh position={[-slot.width / 2 + 0.06, 0.03, 0]}>
        <boxGeometry args={[0.08, 0.015, slot.depth]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[slot.width / 2 - 0.06, 0.03, 0]}>
        <boxGeometry args={[0.08, 0.015, slot.depth]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0.03, slot.depth / 2 - 0.06]}>
        <boxGeometry args={[slot.width, 0.015, 0.08]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>

      {/* Smart Sensor Bollard / Status Light */}
      <mesh position={[0, 0.25, slot.depth / 2 + 0.22]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.5, 10]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, 0.54, slot.depth / 2 + 0.22]}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.0} />
      </mesh>

      {/* Slot ID Label on Asphalt */}
      <Text
        position={[0, 0.04, -slot.depth / 2 + 0.45]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={slot.category === 'BIKE' ? 0.32 : 0.46}
        color="#e2e8f0"
        anchorX="center"
        anchorY="middle"
        fontWeight={700}
      >
        {slot.id}
      </Text>

      {/* Highlighted Animated Beacon & Ring */}
      {highlighted && (
        <>
          <mesh
            ref={ringRef}
            position={[0, 0.05, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[ringScale, ringScale, 1]}
          >
            <ringGeometry args={[slot.width * 0.48, slot.width * 0.62, 32]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.55, 0.9, 3.6, 20, 1, true]} />
            <meshBasicMaterial
              color="#22d3ee"
              transparent
              opacity={0.16}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh ref={beaconRef} position={[0, beaconY, 0]} rotation={[0, beaconRotY, 0]}>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color="#fde047"
              emissive="#f59e0b"
              emissiveIntensity={1.6}
            />
          </mesh>
          <Billboard position={[0, 3.45, 0]}>
            <Text
              fontSize={0.42}
              color="#fde047"
              anchorX="center"
              outlineWidth={0.03}
              outlineColor="#04121f"
              fontWeight={700}
            >
              {`${slot.id} • ${status}`}
            </Text>
          </Billboard>
        </>
      )}

      {/* Parked Static Vehicles */}
      {showStaticVehicle && slot.category === 'CAR' && (
        <CarModel color={slot.parkedColor} />
      )}
      {showStaticVehicle && slot.category === 'BIKE' && (
        <BikeModel color={slot.parkedColor} />
      )}
      {showStaticVehicle && slot.category === 'BUS' && (
        <BusModel color={slot.parkedColor} />
      )}
    </group>
  );
};

interface FacilityProps {
  slots: ParkingSlotDef[];
  slotStatuses: Record<string, SlotStatus>;
  highlightedSlotIds: string[];
  showRouteGuide: boolean;
  entryBarrierAngle: number;
  exitBarrierAngle: number;
  entryScanActive: boolean;
  exitScanActive: boolean;
  demoTime?: number;
  onSelectSlot?: (slotId: string) => void;
}

export const FacilityEnvironment: React.FC<FacilityProps> = ({
  slots,
  slotStatuses,
  highlightedSlotIds,
  showRouteGuide,
  entryBarrierAngle,
  exitBarrierAngle,
  entryScanActive,
  exitScanActive,
  demoTime,
  onSelectSlot,
}) => {
  const waterRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (waterRef.current && demoTime === undefined) {
      waterRef.current.position.y = -0.55 + Math.sin(clock.getElapsedTime() * 1.4) * 0.06;
    }
  });
  const waterY = demoTime !== undefined ? -0.5 + Math.sin(demoTime * 1.4) * 0.06 : -0.5;

  return (
    <group>
      {/* Distant Ground */}
      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 200]} />
        <meshStandardMaterial color="#0d2238" roughness={0.95} />
      </mesh>

      {/* Main Parking Facility Concrete Platform */}
      <mesh position={[2, -0.02, 2]} receiveShadow>
        <boxGeometry args={[68, 0.06, 46]} />
        <meshStandardMaterial color="#1d3044" roughness={0.82} />
      </mesh>

      {/* Godavari Riverfront Promenade & Ghat Steps */}
      <mesh position={[2, 0.14, -21.5]} receiveShadow>
        <boxGeometry args={[84, 0.28, 5.0]} />
        <meshStandardMaterial color="#25476b" roughness={0.65} />
      </mesh>
      <mesh position={[2, -0.12, -24.8]} receiveShadow>
        <boxGeometry args={[84, 0.3, 2.2]} />
        <meshStandardMaterial color="#475569" roughness={0.75} />
      </mesh>
      {/* Riverfront Teal Railing */}
      <mesh position={[2, 0.65, -23.9]}>
        <boxGeometry args={[82, 0.08, 0.08]} />
        <meshStandardMaterial color="#2dd4bf" emissive="#14b8a6" emissiveIntensity={0.7} />
      </mesh>

      {/* Godavari River Water */}
      <mesh
        ref={waterRef}
        position={[0, waterY, -45]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[200, 42]} />
        <meshStandardMaterial
          color="#0891b2"
          emissive="#0e7490"
          emissiveIntensity={0.48}
          roughness={0.12}
          metalness={0.65}
        />
      </mesh>
      <Text
        position={[2, 2.6, -23.5]}
        fontSize={1.2}
        color="#99f6e4"
        anchorX="center"
        outlineWidth={0.05}
        outlineColor="#04121f"
        fontWeight={700}
      >
        GODAVARI PUSHKARALU • RIVERFRONT GHAT ACCESS
      </Text>

      {/* ASPHALT ROADS */}
      {/* South Entry/Exit Boulevard (Z = 18) */}
      <mesh position={[0, 0.015, 18]} receiveShadow>
        <boxGeometry args={[86, 0.02, 5.2]} />
        <meshStandardMaterial color="#111827" roughness={0.82} />
      </mesh>
      {/* North Riverfront Road (Z = -14) */}
      <mesh position={[4, 0.015, -14]} receiveShadow>
        <boxGeometry args={[56, 0.02, 4.6]} />
        <meshStandardMaterial color="#111827" roughness={0.82} />
      </mesh>
      {/* West Avenue (X = -11) */}
      <mesh position={[-11, 0.016, 2]} receiveShadow>
        <boxGeometry args={[4.6, 0.02, 34]} />
        <meshStandardMaterial color="#111827" roughness={0.82} />
      </mesh>
      {/* Center Avenue (X = 4) */}
      <mesh position={[4, 0.016, 2]} receiveShadow>
        <boxGeometry args={[4.6, 0.02, 34]} />
        <meshStandardMaterial color="#111827" roughness={0.82} />
      </mesh>
      {/* East Avenue (X = 19) */}
      <mesh position={[19, 0.016, 2]} receiveShadow>
        <boxGeometry args={[4.6, 0.02, 34]} />
        <meshStandardMaterial color="#111827" roughness={0.82} />
      </mesh>

      {/* Dashed Lane Markings */}
      {[-34, -26, -18, -6, 0, 8, 22, 30, 38].map((x) => (
        <mesh key={`sx-${x}`} position={[x, 0.03, 18]}>
          <boxGeometry args={[2.8, 0.01, 0.14]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
      ))}
      {[-12, -6, 0, 6, 12].map((z) => (
        <React.Fragment key={`vz-${z}`}>
          <mesh position={[-11, 0.03, z]}>
            <boxGeometry args={[0.14, 0.01, 2.4]} />
            <meshBasicMaterial color="#94a3b8" />
          </mesh>
          <mesh position={[4, 0.03, z]}>
            <boxGeometry args={[0.14, 0.01, 2.4]} />
            <meshBasicMaterial color="#94a3b8" />
          </mesh>
          <mesh position={[19, 0.03, z]}>
            <boxGeometry args={[0.14, 0.01, 2.4]} />
            <meshBasicMaterial color="#94a3b8" />
          </mesh>
        </React.Fragment>
      ))}

      {/* Bike Zone (Area D) Solar Canopy Roof */}
      <group position={[11.5, 0, -6.2]}>
        <mesh position={[0, 2.55, 0]} castShadow>
          <boxGeometry args={[9.2, 0.14, 7.6]} />
          <meshStandardMaterial color="#0c4a6e" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, 2.64, 0]}>
          <boxGeometry args={[8.6, 0.04, 7.0]} />
          <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
        </mesh>
        {[
          [-4.2, -3.4],
          [4.2, -3.4],
          [-4.2, 3.4],
          [4.2, 3.4],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.25, pz]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 2.5, 8]} />
            <meshStandardMaterial color="#14b8a6" metalness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Area Signage Towers (Areas A, B, C, D, E) */}
      {AREAS.map((area) => (
        <group key={area.id} position={area.signPosition} rotation={[0, area.signRotationY, 0]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.12, 3.6, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
          <mesh position={[0, 3.6, 0]} castShadow>
            <boxGeometry args={[4.4, 1.15, 0.22]} />
            <meshStandardMaterial color="#062033" roughness={0.3} />
          </mesh>
          <mesh position={[0, 4.18, 0]}>
            <boxGeometry args={[4.44, 0.08, 0.24]} />
            <meshStandardMaterial color={area.color} emissive={area.color} emissiveIntensity={1.1} />
          </mesh>
          <Text
            position={[0, 3.74, 0.13]}
            fontSize={0.36}
            color="#f8fafc"
            anchorX="center"
            fontWeight={700}
          >
            {area.name}
          </Text>
          <Text
            position={[0, 3.36, 0.13]}
            fontSize={0.19}
            color="#5eead4"
            anchorX="center"
          >
            {area.subtitle}
          </Text>
        </group>
      ))}

      {/* Entry & Exit Gates */}
      <GateStructure
        position={[-15, 0, 18]}
        title="ENTRY GATE • QR SCAN"
        subtitle="GODAVARI SMART PARKING"
        barrierAngle={entryBarrierAngle}
        scanActive={entryScanActive}
        isEntry={true}
        demoTime={demoTime}
      />
      <GateStructure
        position={[16, 0, 18]}
        title="EXIT GATE • QR VERIFY"
        subtitle="AUTO SLOT RELEASE"
        barrierAngle={exitBarrierAngle}
        scanActive={exitScanActive}
        isEntry={false}
        demoTime={demoTime}
      />

      {/* Illuminated Route Guidance */}
      <AnimatedRouteGuide visible={showRouteGuide} demoTime={demoTime} />

      {/* 30 Parking Slots */}
      {slots.map((slot) => (
        <ParkingSlotMesh
          key={slot.id}
          slot={slot}
          status={slotStatuses[slot.id] ?? slot.initialStatus}
          highlighted={highlightedSlotIds.includes(slot.id)}
          demoTime={demoTime}
          hideStaticVehicle={slot.id === 'A-03' || slot.id === 'B-02'}
          onSelectSlot={onSelectSlot}
        />
      ))}

      {/* Landscaping: Riverfront Trees & Smart Street Lamps */}
      {[-28, -20, 20, 29].map((x) => (
        <React.Fragment key={`env-${x}`}>
          <Tree position={[x, 0, -20.5]} scale={0.95} />
          <StreetLamp position={[x + 3, 0, -17.5]} />
        </React.Fragment>
      ))}
      {[-12, -2, 8].map((x) => (
        <StreetLamp key={`lamp-mid-${x}`} position={[x, 0, -18.5]} />
      ))}
      {[-24, -10, 8, 24].map((x) => (
        <Tree key={`stree-${x}`} position={[x, 0, 24]} scale={0.9} />
      ))}
    </group>
  );
};
