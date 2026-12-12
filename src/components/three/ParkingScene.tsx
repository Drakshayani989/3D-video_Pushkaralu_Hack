import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { DemoFrameState, ParkingSlotDef, SlotStatus } from '../../types/parking';
import { ResponsiveViewport } from '../../hooks/useResponsiveViewport';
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
  viewport: ResponsiveViewport;
  onSelectSlot: (slotId: string) => void;
  onTickDemo: (delta: number) => void;
}

function getResponsiveCameraTransform(
  basePos: [number, number, number],
  baseTarget: [number, number, number],
  aspect: number
): { pos: [number, number, number]; target: [number, number, number]; fov: number } {
  if (aspect >= 1.15) {
    return { pos: basePos, target: baseTarget, fov: 44 };
  }

  const fov = Math.min(60, Math.max(44, 44 + (1.15 - aspect) * 22));
  const distScale = Math.min(1.75, Math.max(1.0, 1.08 / Math.max(0.56, aspect)));

  const dx = basePos[0] - baseTarget[0];
  const dy = basePos[1] - baseTarget[1];
  const dz = basePos[2] - baseTarget[2];

  // Slight vertical target offset on narrow portrait screens keeps the 3D subject above bottom mobile HUD
  const portraitTargetLift = aspect < 0.85 ? -0.6 : 0;

  return {
    pos: [
      baseTarget[0] + dx * distScale,
      baseTarget[1] + dy * distScale,
      baseTarget[2] + dz * distScale,
    ],
    target: [baseTarget[0], baseTarget[1] + portraitTargetLift, baseTarget[2]],
    fov,
  };
}

const CameraRig: React.FC<{
  mode: 'demo' | 'explore';
  demoState: DemoFrameState;
  instantSnap?: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}> = ({ mode, demoState, instantSnap = false, controlsRef }) => {
  const { camera, size, invalidate } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const desiredPos = useRef(new THREE.Vector3(...demoState.cameraPos));
  const desiredTarget = useRef(new THREE.Vector3(...demoState.cameraTarget));

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const { pos, target, fov } = getResponsiveCameraTransform(
      demoState.cameraPos,
      demoState.cameraTarget,
      aspect
    );

    if (persp.isPerspectiveCamera) {
      const targetFov = mode === 'demo' ? fov : aspect < 1.15 ? fov : 44;
      if (Math.abs(persp.fov - targetFov) > 0.05 || Math.abs(persp.aspect - aspect) > 0.001) {
        persp.fov = targetFov;
        persp.aspect = aspect;
        persp.updateProjectionMatrix();
        invalidate();
      }
    }

    if (mode === 'demo') {
      desiredPos.current.set(...pos);
      desiredTarget.current.set(...target);
      if (instantSnap && controlsRef.current) {
        camera.position.copy(desiredPos.current);
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
        invalidate();
      }
    }
  }, [mode, instantSnap, demoState, aspect, camera, controlsRef, invalidate]);

  // Adjust initial explore camera when switching modes on mobile portrait
  const prevModeRef = useRef(mode);
  useEffect(() => {
    if (prevModeRef.current !== mode && mode === 'explore' && controlsRef.current && aspect < 1.0) {
      const { pos, target } = getResponsiveCameraTransform([22, 26, 42], [2, 0, 2], aspect);
      camera.position.set(...pos);
      controlsRef.current.target.set(...target);
      controlsRef.current.update();
    }
    prevModeRef.current = mode;
  }, [mode, aspect, camera, controlsRef]);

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
  viewport,
  onSelectSlot,
  onTickDemo,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const shadowSize = viewport.isMobile ? 1024 : 2048;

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
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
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
        maxDistance={85}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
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
  const { isMobile } = props.viewport;

  return (
    <Canvas
      shadows={isMobile ? 'basic' : true}
      frameloop={props.instantSnap ? 'demand' : 'always'}
      dpr={props.instantSnap ? 1 : isMobile ? [1, 1.5] : [1, 2]}
      gl={{
        antialias: !isMobile || props.instantSnap,
        powerPreference: isMobile ? 'low-power' : 'high-performance',
        preserveDrawingBuffer: true,
      }}
      camera={{ position: [22, 26, 42], fov: 44, near: 0.2, far: 260 }}
      style={{ width: '100%', height: '100%', touchAction: 'none' }}
    >
      <SceneContent {...props} />
    </Canvas>
  );
};
