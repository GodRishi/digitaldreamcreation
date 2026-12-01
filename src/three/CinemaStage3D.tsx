import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';

interface CinemaStage3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

function AnamorphicAperture({ scrollProgressRef }: CinemaStage3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Group>(null);
  const bladesRef = useRef<THREE.Group>(null);

  // 12 precision iris blades arranged radially
  const bladeAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    []
  );

  // 24 subtle degree ticks on the outer cinema ring
  const tickAngles = useMemo(
    () => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2),
    []
  );

  useFrame((state, delta) => {
    const scroll = scrollProgressRef.current ?? 0;

    if (rootRef.current) {
      const targetRotY = state.pointer.x * 0.18 + scroll * 0.35;
      const targetRotX = -state.pointer.y * 0.12 - scroll * 0.15;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 3.2)
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 3.2)
      );
      const targetScale = 1 + scroll * 0.18;
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, Math.min(1, delta * 3))
      );
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = scroll * 0.5 + state.clock.elapsedTime * 0.04;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -scroll * 0.8 - state.clock.elapsedTime * 0.06;
    }

    if (bladesRef.current) {
      bladesRef.current.rotation.z = scroll * 0.65;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, -0.4]}>
      {/* Outer Obsidian & Gold Cinema Barrel */}
      <group ref={outerRingRef}>
        <mesh>
          <torusGeometry args={[2.15, 0.045, 24, 96]} />
          <meshStandardMaterial color="#18181B" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <torusGeometry args={[2.02, 0.012, 16, 96]} />
          <meshStandardMaterial color="#D9B36C" metalness={0.92} roughness={0.18} />
        </mesh>

        {tickAngles.map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 2.24, Math.sin(angle) * 2.24, 0]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[idx % 3 === 0 ? 0.1 : 0.045, 0.012, 0.015]} />
            <meshStandardMaterial
              color={idx % 3 === 0 ? '#D9B36C' : '#52525B'}
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Mid Counter-Rotating Focus Ring */}
      <group ref={innerRingRef} position={[0, 0, 0.18]}>
        <mesh>
          <torusGeometry args={[1.58, 0.028, 20, 84]} />
          <meshStandardMaterial color="#27272A" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <torusGeometry args={[1.52, 0.008, 12, 84]} />
          <meshStandardMaterial color="#A98B56" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* 12-Blade Anamorphic Iris */}
      <group ref={bladesRef} position={[0, 0, 0.06]}>
        {bladeAngles.map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 1.18, Math.sin(angle) * 1.18, (idx % 2) * 0.008]}
            rotation={[0, 0, angle + 0.58]}
          >
            <boxGeometry args={[0.72, 0.16, 0.008]} />
            <meshStandardMaterial color="#121214" metalness={0.78} roughness={0.32} />
          </mesh>
        ))}
      </group>

      {/* Subtle Anamorphic Horizontal Flare Bar */}
      <mesh position={[0, 0, -0.25]}>
        <planeGeometry args={[5.4, 0.012]} />
        <meshBasicMaterial color="#D9B36C" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

export default function CinemaStage3D({ scrollProgressRef }: CinemaStage3DProps) {
  return (
    <div className="w-full h-full relative" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 4, 4]} intensity={1.6} color="#F4F0E8" />
        <directionalLight position={[-5, -3, 3]} intensity={1.1} color="#D9B36C" />
        <pointLight position={[0, 0, 2.8]} intensity={0.7} color="#D9B36C" distance={7} />
        <AnamorphicAperture scrollProgressRef={scrollProgressRef} />
        <Environment preset="studio" environmentIntensity={0.3} />
      </Canvas>
    </div>
  );
}
