import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Billboard, Text } from '@react-three/drei';

interface CarProps {
  position?: [number, number, number];
  rotationY?: number;
  color?: string;
  speed?: number;
  demoTime?: number;
  headlightsOn?: boolean;
  brakeLightsOn?: boolean;
  isHero?: boolean;
  plateNumber?: string;
}

const Wheel: React.FC<{
  position: [number, number, number];
  radius?: number;
  width?: number;
  spinAngle?: number;
  spinRef?: React.MutableRefObject<number>;
}> = ({ position, radius = 0.34, width = 0.24, spinAngle, spinRef }) => {
  const meshRef = useRef<THREE.Group>(null);
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.x = spinAngle ?? spinRef?.current ?? 0;
    }
  });
  return (
    <group position={position} ref={meshRef} rotation={[spinAngle ?? 0, 0, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[radius, radius, width, 20]} />
        <meshStandardMaterial color="#111827" roughness={0.8} metalness={0.1} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.58, radius * 0.58, width + 0.02, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.85} />
      </mesh>
    </group>
  );
};

export const CarModel: React.FC<CarProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  color = '#f8fafc',
  speed = 0,
  demoTime,
  headlightsOn = false,
  brakeLightsOn = false,
  isHero = false,
  plateNumber = 'AP 39 GP 2026',
}) => {
  const spinAngle = useRef(0);
  useFrame((_, delta) => {
    if (demoTime === undefined && Math.abs(speed) > 0.05) {
      spinAngle.current += (speed * delta) / 0.34;
    }
  });
  const computedSpin =
    demoTime !== undefined ? (Math.abs(speed) > 0.05 ? (demoTime * speed) / 0.34 : 0) : undefined;

  const accentColor = isHero ? '#0d9488' : '#1e293b';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Underbody */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.22, 4.05]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.3} />
      </mesh>

      {/* Main Sculpted Body */}
      <mesh position={[0, 0.66, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.84, 0.52, 4.12]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.55} />
      </mesh>

      {/* Godavari Teal Side Accent Stripe on Hero */}
      {isHero && (
        <>
          <mesh position={[0.93, 0.62, 0]}>
            <boxGeometry args={[0.02, 0.1, 3.3]} />
            <meshStandardMaterial color={accentColor} emissive="#0d9488" emissiveIntensity={0.3} />
          </mesh>
          <mesh position={[-0.93, 0.62, 0]}>
            <boxGeometry args={[0.02, 0.1, 3.3]} />
            <meshStandardMaterial color={accentColor} emissive="#0d9488" emissiveIntensity={0.3} />
          </mesh>
        </>
      )}

      {/* Sloped Cabin */}
      <mesh position={[0, 1.12, -0.18]} castShadow>
        <boxGeometry args={[1.56, 0.48, 2.15]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.55} />
      </mesh>

      {/* Front Windshield */}
      <mesh position={[0, 1.1, 0.92]} rotation={[-0.52, 0, 0]}>
        <boxGeometry args={[1.48, 0.52, 0.08]} />
        <meshStandardMaterial color="#0b192c" roughness={0.08} metalness={0.9} />
      </mesh>

      {/* Rear Window */}
      <mesh position={[0, 1.1, -1.24]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[1.44, 0.46, 0.08]} />
        <meshStandardMaterial color="#0b192c" roughness={0.08} metalness={0.9} />
      </mesh>

      {/* Side Windows */}
      <mesh position={[0.79, 1.12, -0.18]}>
        <boxGeometry args={[0.03, 0.36, 1.85]} />
        <meshStandardMaterial color="#0b192c" roughness={0.08} metalness={0.9} />
      </mesh>
      <mesh position={[-0.79, 1.12, -0.18]}>
        <boxGeometry args={[0.03, 0.36, 1.85]} />
        <meshStandardMaterial color="#0b192c" roughness={0.08} metalness={0.9} />
      </mesh>

      {/* Side Mirrors */}
      <mesh position={[0.98, 0.96, 0.55]} castShadow>
        <boxGeometry args={[0.16, 0.1, 0.14]} />
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[-0.98, 0.96, 0.55]} castShadow>
        <boxGeometry args={[0.16, 0.1, 0.14]} />
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.5} />
      </mesh>

      {/* Front Grille */}
      <mesh position={[0, 0.56, 2.07]}>
        <boxGeometry args={[0.92, 0.24, 0.03]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* Headlights */}
      <mesh position={[0.64, 0.68, 2.07]}>
        <boxGeometry args={[0.34, 0.14, 0.04]} />
        <meshStandardMaterial
          color="#e0f2fe"
          emissive="#bae6fd"
          emissiveIntensity={headlightsOn ? 2.2 : 0.3}
        />
      </mesh>
      <mesh position={[-0.64, 0.68, 2.07]}>
        <boxGeometry args={[0.34, 0.14, 0.04]} />
        <meshStandardMaterial
          color="#e0f2fe"
          emissive="#bae6fd"
          emissiveIntensity={headlightsOn ? 2.2 : 0.3}
        />
      </mesh>

      {/* Taillights */}
      <mesh position={[0.64, 0.72, -2.07]}>
        <boxGeometry args={[0.38, 0.14, 0.04]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={brakeLightsOn ? 2.8 : 0.6}
        />
      </mesh>
      <mesh position={[-0.64, 0.72, -2.07]}>
        <boxGeometry args={[0.38, 0.14, 0.04]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={brakeLightsOn ? 2.8 : 0.6}
        />
      </mesh>

      {/* Hero License Plate & Floating Badge */}
      {isHero && (
        <>
          <mesh position={[0, 0.48, 2.08]}>
            <boxGeometry args={[0.62, 0.14, 0.02]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <Billboard position={[0, 1.75, 0]}>
            <Text
              fontSize={0.28}
              color="#38bdf8"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.025}
              outlineColor="#04121f"
            >
              {plateNumber}
            </Text>
          </Billboard>
        </>
      )}

      {/* 4 Wheels */}
      <Wheel position={[0.84, 0.34, 1.25]} spinAngle={computedSpin} spinRef={spinAngle} />
      <Wheel position={[-0.84, 0.34, 1.25]} spinAngle={computedSpin} spinRef={spinAngle} />
      <Wheel position={[0.84, 0.34, -1.25]} spinAngle={computedSpin} spinRef={spinAngle} />
      <Wheel position={[-0.84, 0.34, -1.25]} spinAngle={computedSpin} spinRef={spinAngle} />
    </group>
  );
};

export const BikeModel: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({ position = [0, 0, 0], rotationY = 0, color = '#0ea5e9' }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rear & Front Wheels */}
      <mesh position={[0, 0.28, -0.58]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.14, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.28, 0.62]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.12, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
      {/* Engine & Frame */}
      <mesh position={[0, 0.48, 0]} castShadow>
        <boxGeometry args={[0.32, 0.36, 0.9]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Fuel Tank */}
      <mesh position={[0, 0.74, 0.18]} castShadow>
        <boxGeometry args={[0.36, 0.24, 0.52]} />
        <meshStandardMaterial color={color} metalness={0.5} roughness={0.25} />
      </mesh>
      {/* Seat */}
      <mesh position={[0, 0.7, -0.35]} castShadow>
        <boxGeometry args={[0.32, 0.14, 0.65]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      {/* Front Fork & Handlebar */}
      <mesh position={[0, 0.66, 0.55]} rotation={[-0.35, 0, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.75, 10]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.96, 0.44]}>
        <boxGeometry args={[0.66, 0.05, 0.06]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} />
      </mesh>
      {/* Headlight */}
      <mesh position={[0, 0.82, 0.62]}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};

export const BusModel: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({ position = [0, 0, 0], rotationY = 0, color = '#0284c7' }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main Coach Body */}
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.55, 2.35, 8.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.28} metalness={0.35} />
      </mesh>
      {/* Teal/Blue Livery Lower Band */}
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[2.58, 0.9, 8.22]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.4} />
      </mesh>
      {/* Window Band */}
      <mesh position={[0, 1.95, -0.2]}>
        <boxGeometry args={[2.58, 0.92, 7.2]} />
        <meshStandardMaterial color="#0c1b2e" roughness={0.1} metalness={0.85} />
      </mesh>
      {/* Front Windshield */}
      <mesh position={[0, 1.82, 4.11]}>
        <boxGeometry args={[2.32, 1.15, 0.05]} />
        <meshStandardMaterial color="#0b192c" roughness={0.08} metalness={0.9} />
      </mesh>
      {/* Destination LED Header */}
      <mesh position={[0, 2.52, 4.12]}>
        <boxGeometry args={[1.9, 0.22, 0.04]} />
        <meshStandardMaterial color="#022c22" emissive="#14b8a6" emissiveIntensity={0.8} />
      </mesh>
      {/* Roof AC Pods */}
      <mesh position={[0, 2.84, 1.4]} castShadow>
        <boxGeometry args={[1.5, 0.24, 2.0]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.84, -1.6]} castShadow>
        <boxGeometry args={[1.5, 0.24, 2.0]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>
      {/* Headlights */}
      <mesh position={[0.9, 0.72, 4.12]}>
        <boxGeometry args={[0.38, 0.18, 0.04]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[-0.9, 0.72, 4.12]}>
        <boxGeometry args={[0.38, 0.18, 0.04]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.8} />
      </mesh>
      {/* 4 Bus Wheels */}
      <Wheel position={[1.18, 0.45, 2.45]} radius={0.45} width={0.32} />
      <Wheel position={[-1.18, 0.45, 2.45]} radius={0.45} width={0.32} />
      <Wheel position={[1.18, 0.45, -2.35]} radius={0.45} width={0.32} />
      <Wheel position={[-1.18, 0.45, -2.35]} radius={0.45} width={0.32} />
    </group>
  );
};
