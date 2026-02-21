"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

export interface SongData {
  title: string;
  artist: string;
  year: string;
}

interface SongRevealProps {
  song: SongData;
  position: [number, number, number];
  visible: boolean;
}

// Floating music note
function MusicNote({
  offset,
  color,
  parentVisible,
}: {
  offset: [number, number, number];
  color: string;
  parentVisible: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const startY = useRef(offset[1]);

  useFrame((state) => {
    if (!ref.current || !parentVisible) return;
    const t = state.clock.elapsedTime;
    ref.current.position.x = offset[0] + Math.sin(t * 2 + offset[0] * 5) * 0.2;
    ref.current.position.y = startY.current + ((t * 0.5 + offset[0]) % 3);
    ref.current.position.z = offset[2];
    ref.current.rotation.z = Math.sin(t * 3 + offset[0]) * 0.3;
    const alpha = 1 - (((t * 0.5 + offset[0]) % 3) / 3);
    ref.current.scale.setScalar(alpha * 0.8 + 0.2);
  });

  if (!parentVisible) return null;

  return (
    <group ref={ref} position={offset}>
      {/* Note head */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, -0.3]}>
        <sphereGeometry args={[0.08, 8, 6]} />
        <meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.9} />
      </mesh>
      {/* Note stem */}
      <mesh position={[0.07, 0.2, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.35, 4]} />
        <meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.9} />
      </mesh>
      {/* Note flag */}
      <mesh position={[0.12, 0.35, 0]} rotation={[0, 0, -0.5]}>
        <planeGeometry args={[0.1, 0.08]} />
        <meshBasicMaterial
          color={color}
          toneMapped={false}
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// Vinyl record spinning
function VinylRecord({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current || !visible) return;
    ref.current.rotation.z = state.clock.elapsedTime * 2;
    ref.current.position.y = 0.8 + Math.sin(state.clock.elapsedTime * 0.8) * 0.1;
  });

  if (!visible) return null;

  return (
    <group ref={ref} rotation={[Math.PI * 0.15, 0, 0]}>
      {/* Outer disc */}
      <mesh>
        <ringGeometry args={[0.15, 0.5, 32]} />
        <meshStandardMaterial
          color="#111"
          metalness={0.9}
          roughness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Grooves */}
      <mesh position={[0, 0, 0.001]}>
        <ringGeometry args={[0.2, 0.48, 32]} />
        <meshBasicMaterial
          color="#222"
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Label */}
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[0.15, 32]} />
        <meshBasicMaterial color="#ffd700" toneMapped={false} />
      </mesh>
      {/* Center hole */}
      <mesh position={[0, 0, 0.003]}>
        <circleGeometry args={[0.03, 16]} />
        <meshBasicMaterial color="#111" />
      </mesh>
    </group>
  );
}

export default function SongReveal({ song, position, visible }: SongRevealProps) {
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!groupRef.current || !visible) return;
    // Gentle float
    groupRef.current.position.y =
      position[1] + 1.2 + Math.sin(state.clock.elapsedTime * 0.6) * 0.15;

    // Light beam glow
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.15 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
    }
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={[position[0], position[1] + 1.2, position[2]]}>
      {/* Golden light beam */}
      <mesh ref={glowRef} position={[0, 2, 0]}>
        <cylinderGeometry args={[0.02, 0.6, 5, 16, 1, true]} />
        <meshBasicMaterial
          color="#ffd700"
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Vinyl record */}
      <VinylRecord visible={visible} />

      {/* Song title */}
      <Text
        position={[0, 1.5, 0]}
        fontSize={0.22}
        color="#ffd700"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#000"
        maxWidth={3}
        textAlign="center"
      >
        {song.title}
        <meshBasicMaterial color="#ffd700" toneMapped={false} />
      </Text>

      {/* Artist */}
      <Text
        position={[0, 1.2, 0]}
        fontSize={0.15}
        color="#ff6ec7"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.008}
        outlineColor="#000"
      >
        {song.artist}
        <meshBasicMaterial color="#ff6ec7" toneMapped={false} />
      </Text>

      {/* Year */}
      <Text
        position={[0, 1.0, 0]}
        fontSize={0.12}
        color="#00e5ff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.006}
        outlineColor="#000"
      >
        {song.year}
        <meshBasicMaterial color="#00e5ff" toneMapped={false} />
      </Text>

      {/* "작곡: 윤일상" credit */}
      <Text
        position={[0, 0.8, 0]}
        fontSize={0.1}
        color="#aaa"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.005}
        outlineColor="#000"
      >
        작곡: 윤일상
      </Text>

      {/* Floating music notes */}
      <MusicNote offset={[-0.6, 0.5, 0.2]} color="#ffd700" parentVisible={visible} />
      <MusicNote offset={[0.5, 0.3, -0.1]} color="#ff6ec7" parentVisible={visible} />
      <MusicNote offset={[-0.3, 0.8, 0.3]} color="#00e5ff" parentVisible={visible} />
      <MusicNote offset={[0.7, 0.6, 0.1]} color="#aa66ff" parentVisible={visible} />
      <MusicNote offset={[-0.8, 0.2, -0.2]} color="#ffd700" parentVisible={visible} />

      {/* Sparkle ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <ringGeometry args={[0.6, 0.65, 32]} />
        <meshBasicMaterial
          color="#ffd700"
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
