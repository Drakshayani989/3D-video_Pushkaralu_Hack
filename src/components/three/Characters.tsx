import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Billboard, Text } from '@react-three/drei';

interface StaffProps {
  position: [number, number, number];
  rotationY?: number;
  scanActive?: boolean;
  demoTime?: number;
  label?: string;
}

export const ParkingStaff: React.FC<StaffProps> = ({
  position,
  rotationY = 0,
  scanActive = false,
  demoTime,
  label,
}) => {
  const laserRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (laserRef.current && scanActive && demoTime === undefined) {
      laserRef.current.position.y = Math.sin(clock.getElapsedTime() * 8) * 0.08;
    }
  });
  const laserOffsetY = scanActive && demoTime !== undefined ? Math.sin(demoTime * 8) * 0.08 : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Legs */}
      <mesh position={[-0.12, 0.42, 0]} castShadow>
        <boxGeometry args={[0.16, 0.84, 0.18]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.12, 0.42, 0]} castShadow>
        <boxGeometry args={[0.16, 0.84, 0.18]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Torso + Teal Reflective Vest */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[0.46, 0.6, 0.26]} />
        <meshStandardMaterial color="#0d9488" roughness={0.5} />
      </mesh>
      {/* Reflective Vest Stripes */}
      <mesh position={[0, 1.14, 0.135]}>
        <boxGeometry args={[0.44, 0.08, 0.01]} />
        <meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={0.4} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.58, 0]} castShadow>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#d9a077" roughness={0.6} />
      </mesh>
      {/* Cap */}
      <mesh position={[0, 1.69, 0.02]} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 0.1, 16]} />
        <meshStandardMaterial color="#0f2942" />
      </mesh>
      <mesh position={[0, 1.66, 0.15]}>
        <boxGeometry args={[0.24, 0.03, 0.16]} />
        <meshStandardMaterial color="#0f2942" />
      </mesh>
      {/* Left Arm */}
      <mesh position={[-0.31, 1.1, 0]} castShadow>
        <boxGeometry args={[0.13, 0.5, 0.14]} />
        <meshStandardMaterial color="#0f766e" />
      </mesh>
      {/* Right Arm (raised when scanning) */}
      <group
        position={[0.31, 1.32, 0]}
        rotation={[scanActive ? -1.15 : -0.2, 0, 0]}
      >
        <mesh position={[0, -0.2, 0]} castShadow>
          <boxGeometry args={[0.13, 0.48, 0.14]} />
          <meshStandardMaterial color="#0f766e" />
        </mesh>
        {/* Handheld QR Scanner */}
        <mesh position={[0, -0.45, 0.08]} castShadow>
          <boxGeometry args={[0.1, 0.14, 0.18]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} />
        </mesh>
        {/* Animated Scan Laser Cone/Beam */}
        {scanActive && (
          <mesh
            ref={laserRef}
            position={[0, -0.45 + laserOffsetY, 0.85]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <coneGeometry args={[0.32, 1.4, 16, 1, true]} />
            <meshBasicMaterial
              color="#22d3ee"
              transparent
              opacity={0.42}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
      {label && (
        <Billboard position={[0, 2.05, 0]}>
          <Text
            fontSize={0.22}
            color="#a5f3fc"
            anchorX="center"
            outlineWidth={0.02}
            outlineColor="#04121f"
          >
            {label}
          </Text>
        </Billboard>
      )}
    </group>
  );
};

interface OfflineDriverProps {
  position: [number, number, number];
  rotationY: number;
  hasToken: boolean;
  isWalking: boolean;
  demoTime?: number;
}

export const OfflineDriver: React.FC<OfflineDriverProps> = ({
  position,
  rotationY,
  hasToken,
  isWalking,
  demoTime,
}) => {
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (demoTime !== undefined) return;
    const t = clock.getElapsedTime();
    const swing = isWalking ? Math.sin(t * 7) * 0.35 : 0;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
  });
  const legSwing = isWalking && demoTime !== undefined ? Math.sin(demoTime * 7) * 0.35 : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh ref={leftLegRef} position={[-0.11, 0.42, 0]} rotation={[legSwing, 0, 0]} castShadow>
        <boxGeometry args={[0.15, 0.82, 0.16]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh ref={rightLegRef} position={[0.11, 0.42, 0]} rotation={[-legSwing, 0, 0]} castShadow>
        <boxGeometry args={[0.15, 0.82, 0.16]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* Pilgrim Kurta / Shirt */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[0.44, 0.62, 0.25]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.58, 0]} castShadow>
        <sphereGeometry args={[0.155, 16, 16]} />
        <meshStandardMaterial color="#c68b59" roughness={0.6} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.29, 1.1, 0]} castShadow>
        <boxGeometry args={[0.12, 0.48, 0.13]} />
        <meshStandardMaterial color="#d97706" />
      </mesh>
      <group position={[0.29, 1.3, 0]} rotation={[hasToken ? -0.9 : 0, 0, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <boxGeometry args={[0.12, 0.46, 0.13]} />
          <meshStandardMaterial color="#d97706" />
        </mesh>
        {/* Printed QR Parking Token */}
        {hasToken && (
          <mesh position={[0, -0.44, 0.1]} rotation={[0.3, 0, 0]}>
            <boxGeometry args={[0.22, 0.02, 0.3]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#22d3ee"
              emissiveIntensity={0.45}
            />
          </mesh>
        )}
      </group>
      <Billboard position={[0, 2.0, 0]}>
        <Text
          fontSize={0.21}
          color="#fde68a"
          anchorX="center"
          outlineWidth={0.02}
          outlineColor="#04121f"
        >
          {hasToken ? 'Token Issued: B-02' : 'Offline Driver'}
        </Text>
      </Billboard>
    </group>
  );
};

export const HelpDeskPavilion: React.FC<{
  position: [number, number, number];
  step: number;
}> = ({ position, step }) => {
  return (
    <group position={position}>
      {/* Raised Concrete Pad */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.16, 3.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      {/* Glowing Teal Trim */}
      <mesh position={[0, 0.17, 1.78]}>
        <boxGeometry args={[6.42, 0.04, 0.06]} />
        <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.8} />
      </mesh>

      {/* Back & Side Walls */}
      <mesh position={[0, 1.45, -1.4]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 2.6, 0.25]} />
        <meshStandardMaterial color="#0f2942" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[-2.75, 1.45, 0]} castShadow>
        <boxGeometry args={[0.25, 2.6, 2.8]} />
        <meshStandardMaterial color="#0f2942" roughness={0.4} />
      </mesh>
      <mesh position={[2.75, 1.45, 0]} castShadow>
        <boxGeometry args={[0.25, 2.6, 2.8]} />
        <meshStandardMaterial color="#0f2942" roughness={0.4} />
      </mesh>

      {/* Front Service Counter */}
      <mesh position={[0, 0.62, 0.95]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 1.0, 0.75]} />
        <meshStandardMaterial color="#0e7490" roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[0, 1.14, 0.95]}>
        <boxGeometry args={[5.35, 0.08, 0.92]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.2} />
      </mesh>

      {/* Roof Canopy */}
      <mesh position={[0, 2.9, 0.2]} castShadow>
        <boxGeometry args={[6.6, 0.22, 4.1]} />
        <meshStandardMaterial color="#0c4a6e" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0, 2.9, 2.26]}>
        <boxGeometry args={[6.6, 0.24, 0.08]} />
        <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.7} />
      </mesh>

      {/* Roof Signboard */}
      <mesh position={[0, 3.35, 1.9]}>
        <boxGeometry args={[4.8, 0.65, 0.16]} />
        <meshStandardMaterial color="#041c2c" />
      </mesh>
      <Text
        position={[0, 3.35, 2.0]}
        fontSize={0.28}
        color="#5eead4"
        anchorX="center"
        anchorY="middle"
        fontWeight={700}
      >
        HELP DESK • OFFLINE TOKEN
      </Text>

      {/* Counter Computer Monitor */}
      <mesh position={[-0.6, 1.42, 0.95]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.72, 0.46, 0.06]} />
        <meshStandardMaterial
          color="#022c22"
          emissive={step >= 1 ? '#22d3ee' : '#0d9488'}
          emissiveIntensity={step >= 1 ? 1.2 : 0.4}
        />
      </mesh>

      {/* Thermal Token Printer */}
      <mesh position={[0.55, 1.28, 0.95]}>
        <boxGeometry args={[0.38, 0.24, 0.36]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} />
      </mesh>
      {step >= 2 && (
        <mesh position={[0.55, 1.38, 1.18]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.2, 0.02, 0.28]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#38bdf8"
            emissiveIntensity={0.8}
          />
        </mesh>
      )}

      {/* Help Desk Staff behind counter */}
      <ParkingStaff position={[0, 0.16, 0.1]} rotationY={0} />
    </group>
  );
};
