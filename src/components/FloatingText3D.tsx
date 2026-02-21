"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Float } from "@react-three/drei";
import * as THREE from "three";

export default function FloatingText3D() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = 4 + Math.sin(state.clock.elapsedTime * 0.5) * 0.3;
    }
  });

  return (
    <group ref={groupRef} position={[0, 4, -3]}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <Text
          fontSize={1.2}
          font="/fonts/NotoSansKR-Black.ttf"
          color="#ffd700"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#ff6ec7"
        >
          52
          <meshStandardMaterial
            color="#ffd700"
            emissive="#ffd700"
            emissiveIntensity={0.5}
            toneMapped={false}
          />
        </Text>
      </Float>
    </group>
  );
}
