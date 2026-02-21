"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function Balloon({
  position,
  color,
  delay,
}: {
  position: [number, number, number];
  color: string;
  delay: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime + delay;
    groupRef.current.position.x = position[0] + Math.sin(t * 0.5) * 0.3;
    groupRef.current.position.y = position[1] + Math.sin(t * 0.3) * 0.5;
    groupRef.current.position.z = position[2];
    groupRef.current.rotation.z = Math.sin(t * 0.4) * 0.1;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Balloon body */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial
          color={color}
          roughness={0.2}
          metalness={0.1}
          emissive={color}
          emissiveIntensity={0.15}
        />
      </mesh>
      {/* Balloon knot */}
      <mesh position={[0, -0.42, 0]}>
        <coneGeometry args={[0.06, 0.1, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* String - simple line */}
      <mesh position={[0, -0.8, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.7, 4]} />
        <meshBasicMaterial color="#aaa" />
      </mesh>
    </group>
  );
}

export default function FloatingBalloons() {
  const balloons = [
    { pos: [-4, 3, -5] as [number, number, number], color: "#ff6ec7", delay: 0 },
    { pos: [-2.5, 4.5, -7] as [number, number, number], color: "#ffd700", delay: 1 },
    { pos: [3, 3.5, -6] as [number, number, number], color: "#00e5ff", delay: 2 },
    { pos: [5, 4, -8] as [number, number, number], color: "#aa66ff", delay: 0.5 },
    { pos: [-5, 5, -9] as [number, number, number], color: "#ff4444", delay: 1.5 },
    { pos: [1, 5.5, -10] as [number, number, number], color: "#00ff88", delay: 3 },
    { pos: [4.5, 6, -7] as [number, number, number], color: "#ff8800", delay: 2.5 },
    { pos: [-3.5, 6.5, -8] as [number, number, number], color: "#ff6ec7", delay: 0.8 },
  ];

  return (
    <group>
      {balloons.map((b, i) => (
        <Balloon key={i} position={b.pos} color={b.color} delay={b.delay} />
      ))}
    </group>
  );
}
