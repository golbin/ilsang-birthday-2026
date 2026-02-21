"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function CandleFlame({ position }: { position: [number, number, number] }) {
  const flameRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    if (flameRef.current) {
      const t = state.clock.elapsedTime;
      flameRef.current.scale.x = 0.8 + Math.sin(t * 15 + position[0] * 10) * 0.2;
      flameRef.current.scale.y = 0.9 + Math.sin(t * 12 + position[0] * 5) * 0.15;
      flameRef.current.position.x = position[0] + Math.sin(t * 8) * 0.01;
    }
    if (lightRef.current) {
      lightRef.current.intensity = 0.5 + Math.sin(state.clock.elapsedTime * 10) * 0.15;
    }
  });

  return (
    <group>
      {/* Candle stick */}
      <mesh position={position}>
        <cylinderGeometry args={[0.03, 0.03, 0.35, 8]} />
        <meshStandardMaterial color="#fffde7" />
      </mesh>
      {/* Flame */}
      <mesh
        ref={flameRef}
        position={[position[0], position[1] + 0.22, position[2]]}
      >
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial color="#ffa726" toneMapped={false} />
      </mesh>
      {/* Flame glow */}
      <mesh position={[position[0], position[1] + 0.22, position[2]]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshBasicMaterial
          color="#ffcc02"
          transparent
          opacity={0.3}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[position[0], position[1] + 0.25, position[2]]}
        color="#ffa726"
        intensity={0.5}
        distance={2}
      />
    </group>
  );
}

export default function FloatingCake() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.3;
    }
  });

  const candlePositions: [number, number, number][] = [
    [-0.25, 0.85, 0],
    [-0.12, 0.85, 0.1],
    [0, 0.85, -0.05],
    [0.12, 0.85, 0.1],
    [0.25, 0.85, 0],
  ];

  return (
    <group ref={groupRef} position={[0, -1, 0]}>
      {/* Bottom layer */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.3, 0.5, 32]} />
        <meshStandardMaterial color="#7c3aed" roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Bottom frosting */}
      <mesh position={[0, 0.26, 0]}>
        <torusGeometry args={[1.2, 0.06, 8, 32]} />
        <meshStandardMaterial color="#a78bfa" roughness={0.2} />
      </mesh>

      {/* Middle layer */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.95, 1.0, 0.45, 32]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Middle frosting */}
      <mesh position={[0, 0.63, 0]}>
        <torusGeometry args={[0.95, 0.05, 8, 32]} />
        <meshStandardMaterial color="#fcd34d" roughness={0.2} />
      </mesh>

      {/* Top layer */}
      <mesh position={[0, 0.73, 0]}>
        <cylinderGeometry args={[0.7, 0.8, 0.4, 32]} />
        <meshStandardMaterial color="#ec4899" roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Top frosting */}
      <mesh position={[0, 0.94, 0]}>
        <torusGeometry args={[0.7, 0.05, 8, 32]} />
        <meshStandardMaterial color="#f9a8d4" roughness={0.2} />
      </mesh>

      {/* Decorative dots on bottom layer */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <mesh
            key={`dot-${i}`}
            position={[
              Math.cos(angle) * 1.22,
              -0.05 + (i % 2) * 0.15,
              Math.sin(angle) * 1.22,
            ]}
          >
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#ffd700" : "#00e5ff"}
              emissive={i % 2 === 0 ? "#ffd700" : "#00e5ff"}
              emissiveIntensity={0.5}
            />
          </mesh>
        );
      })}

      {/* Candles */}
      {candlePositions.map((pos, i) => (
        <CandleFlame key={`candle-${i}`} position={pos} />
      ))}

      {/* Plate */}
      <mesh position={[0, -0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.3, 1.6, 32]} />
        <meshStandardMaterial
          color="#e5e7eb"
          metalness={0.8}
          roughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
