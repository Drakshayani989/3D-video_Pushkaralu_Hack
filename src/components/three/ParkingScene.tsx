import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { DemoFrameState, ParkingSlotDef, SlotStatus } from '../../types/parking';
import { FacilityEnvironment } from './FacilityEnvironment';
import { CarModel } from './Vehicles';
import { HelpDeskPavilion, OfflineDriver } from './Characters';

interface SceneContentProps {
  mode: 'demo' | 'explore';
  demoState: DemoFrameState;
  slots: ParkingSlotDef[];
  slotStatuses: Record<string, SlotStatus>;
  selectedSlotId: string | null;
  instantSnap?: boolean;
  onSelectSlot: (slotId: string) => void;
  onTickDemo: (delta: number) => void;
}

const CameraRig: React.FC<{
  mode: 'demo' | 'explore';
  demoState: DemoFrameState;
  instantSnap?: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}> = ({ mode, demoState, instantSnap = false, controlsRef }) => {
  const { camera, invalidate } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...demoState.cameraPos));
  const desiredTarget = useRef(new THREE.Vector3(...demoState.cameraTarget));

  useEffect(() => {
    if (mode === 'demo') {
      desiredPos.current.set(...demoState.cameraPos);
      desiredTarget.current.set(...demoState.cameraTarget);
      if (instantSnap && controlsRef.current) {
        camera.position.copy(desiredPos.current);
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
        invalidate();
      }
    }
  }, [mode, instantSnap, demoState, camera, controlsRef, invalidate]);

  useFrame((_, delta) => {
    if (mode !== 'demo' || !controlsRef.current) return;
    if (instantSnap) {
      camera.position.copy(desiredPos.current);
      controlsRef.current.target.copy(desiredTarget.current);
      controlsRef.current.update();
      return;
    }
    const alpha = Math.min(1, delta * 10);
    camera.position.lerp(desiredPos.current, alpha);
    controlsRef.current.target.lerp(desiredTarget.current, alpha);
    controlsRef.current.update();
  });

  return null;
};

const SceneContent: React.FC<SceneContentProps> = ({
  mode,
  demoState,
  slots,
  slotStatuses,
  selectedSlotId,
  instantSnap = false,
  onSelectSlot,
  onTickDemo,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useFrame((_, delta) => {
    if (mode === 'demo') {
      onTickDemo(delta);
    }
  });

  const highlightedIds: string[] = [];
  if (mode === 'demo') {
    if (demoState.slotA03Highlighted) highlightedIds.push('A-03');
    if (demoState.slotB02Highlighted) highlightedIds.push('B-02');
  } else if (selectedSlotId) {
    highlightedIds.push(selectedSlotId);
  }

  const isDriverWalking =
    mode === 'demo' &&
    ((demoState.time >= 43.5 && demoState.time < 47.0) ||
      (demoState.time >= 54.0 && demoState.time < 57.5));

  return (
    <>
      <color attach="background" args={['#0a1e33']} />
      <fog attach="fog" args={['#0a1e33', 75, 165]} />

      {/* Crisp Atmospheric Lighting */}
      <ambientLight intensity={0.85} color="#e0f2fe" />
      <hemisphereLight args={['#38bdf8', '#1e293b', 0.85]} />
      <directionalLight
        position={[32, 44, 26]}
        intensity={2.1}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={5}
        shadow-camera-far={130}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-25, 18, -22]} intensity={0.45} color="#2dd4bf" />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        maxPolarAngle={Math.PI / 2 - 0.06}
        minDistance={6}
        maxDistance={75}
        enabled={mode === 'explore'}
      />

      <CameraRig
        mode={mode}
        demoState={demoState}
        instantSnap={instantSnap}
        controlsRef={controlsRef}
      />

      <FacilityEnvironment
        slots={slots}
        slotStatuses={slotStatuses}
        highlightedSlotIds={highlightedIds}
        showRouteGuide={mode === 'demo' ? demoState.showRouteGuide : Boolean(selectedSlotId === 'A-03')}
        entryBarrierAngle={mode === 'demo' ? demoState.entryBarrierAngle : 0}
        exitBarrierAngle={mode === 'demo' ? demoState.exitBarrierAngle : 0}
        entryScanActive={mode === 'demo' ? demoState.entryScanActive : false}
        exitScanActive={mode === 'demo' ? demoState.exitScanActive : false}
        demoTime={instantSnap ? demoState.time : undefined}
        onSelectSlot={onSelectSlot}
      />

      {/* Help Desk Pavilion at South Plaza */}
      <HelpDeskPavilion
        position={[0, 0, 23.2]}
        step={mode === 'demo' ? demoState.helpDeskStep : 0}
      />

      {/* Offline Driver Character */}
      <OfflineDriver
        position={mode === 'demo' ? demoState.pedestrianPos : [4.8, 0, 26.5]}
        rotationY={mode === 'demo' ? demoState.pedestrianRotY : Math.PI}
        hasToken={mode === 'demo' ? demoState.pedestrianHasToken : false}
        isWalking={isDriverWalking}
        demoTime={instantSnap ? demoState.time : undefined}
      />

      {/* Hero Smart Pilgrim Car (AP 39 GP 2026) */}
      {(mode === 'explore' || demoState.heroCar.visible) && (
        <CarModel
          position={mode === 'demo' ? demoState.heroCar.position : [-20.5, 0, 18]}
          rotationY={mode === 'demo' ? demoState.heroCar.rotationY : Math.PI / 2}
          color="#f8fafc"
          speed={mode === 'demo' ? demoState.heroCar.speed : 0}
          demoTime={instantSnap ? demoState.time : undefined}
          headlightsOn={mode === 'demo' ? demoState.heroCar.headlightsOn : true}
          brakeLightsOn={mode === 'demo' ? demoState.heroCar.brakeLightsOn : false}
          isHero={true}
          plateNumber="AP 39 GP 2026"
        />
      )}
    </>
  );
};

export const ParkingScene: React.FC<SceneContentProps> = (props) => {
  return (
    <Canvas
      shadows
      frameloop={props.instantSnap ? 'demand' : 'always'}
      dpr={props.instantSnap ? 1 : [1, 2]}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      camera={{ position: [22, 26, 42], fov: 44, near: 0.2, far: 240 }}
      style={{ width: '100%', height: '100%' }}
    >
      <SceneContent {...props} />
    </Canvas>
  );
};
