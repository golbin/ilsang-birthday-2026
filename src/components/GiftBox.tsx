"use client";

import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import SongReveal, { type SongData } from "./SongReveal";

interface GiftBoxProps {
  position: [number, number, number];
  color: string;
  ribbonColor: string;
  size?: number;
  delay?: number;
  song: SongData;
  onOpen?: () => void;
}

// 3D Music note ornament on top of gift box
function MusicNoteOrnament({
  color,
  opened,
}: {
  color: string;
  opened: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    if (!opened) {
      // Gentle bobbing and rotation to attract attention
      groupRef.current.rotation.y = Math.sin(t * 1.5) * 0.4;
      groupRef.current.rotation.z = Math.sin(t * 2) * 0.1;
      groupRef.current.position.y = 0.15 + Math.sin(t * 2.5) * 0.04;
    } else {
      // Float up and fade out when opened
      groupRef.current.position.y += 0.02;
      groupRef.current.rotation.y += 0.05;
      groupRef.current.scale.multiplyScalar(0.97);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.15, 0]}>
      {/* Note head - tilted oval */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, -0.3]}>
        <sphereGeometry args={[0.07, 12, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>
      {/* Stem */}
      <mesh position={[0.06, 0.18, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.32, 6]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* Flag */}
      <mesh position={[0.1, 0.3, 0]} rotation={[0, 0, -0.6]}>
        <planeGeometry args={[0.1, 0.09]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Glow sphere around note */}
      <mesh>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.12}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export default function GiftBox({
  position,
  color,
  ribbonColor,
  size = 1,
  delay = 0,
  song,
  onOpen,
}: GiftBoxProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const [opened, setOpened] = useState(false);
  const openProgress = useRef(0);
  const sparklesRef = useRef<THREE.Points>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  // Ribbon refs for cross-ribbon unwrap
  const ribbonH1Ref = useRef<THREE.Mesh>(null);
  const ribbonH2Ref = useRef<THREE.Mesh>(null);
  const ribbonVRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime + delay;
    groupRef.current.position.y = position[1] + Math.sin(t * 0.7) * 0.15;

    if (!opened) {
      // Wobble invitingly
      groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.15;
      groupRef.current.rotation.z = Math.sin(t * 0.7) * 0.04;
    } else {
      groupRef.current.rotation.y *= 0.97;
      groupRef.current.rotation.z *= 0.97;
    }

    // Pulsing glow ring when not opened
    if (pulseRef.current) {
      if (!opened) {
        const scale = 1 + Math.sin(t * 3) * 0.15;
        pulseRef.current.scale.set(scale, scale, 1);
        (pulseRef.current.material as THREE.MeshBasicMaterial).opacity =
          0.3 + Math.sin(t * 3) * 0.15;
      } else {
        (pulseRef.current.material as THREE.MeshBasicMaterial).opacity *= 0.95;
      }
    }

    if (opened && openProgress.current < 1) {
      openProgress.current = Math.min(1, openProgress.current + 0.012);
    }
    const p = openProgress.current;

    // Lid opens
    if (lidRef.current) {
      lidRef.current.rotation.x = -p * Math.PI * 0.75;
      lidRef.current.position.y = 0.52 + p * 0.35;
      lidRef.current.position.z = -p * 0.25;
    }

    // Ribbon cross-strips fall away
    if (ribbonH1Ref.current) {
      ribbonH1Ref.current.rotation.z = p * 1.2;
      ribbonH1Ref.current.position.y = 0.25 - p * 0.5;
      (ribbonH1Ref.current.material as THREE.MeshStandardMaterial).opacity = 1 - p;
    }
    if (ribbonH2Ref.current) {
      ribbonH2Ref.current.rotation.x = p * 1.2;
      ribbonH2Ref.current.position.y = 0.25 - p * 0.5;
      (ribbonH2Ref.current.material as THREE.MeshStandardMaterial).opacity = 1 - p;
    }
    if (ribbonVRef.current) {
      ribbonVRef.current.scale.y = Math.max(0, 1 - p * 1.5);
      (ribbonVRef.current.material as THREE.MeshStandardMaterial).opacity = 1 - p;
    }

    // Sparkles
    if (sparklesRef.current) {
      sparklesRef.current.visible = opened;
      if (opened) {
        const geo = sparklesRef.current.geometry;
        const posAttr = geo.getAttribute("position");
        for (let i = 0; i < posAttr.count; i++) {
          let y = posAttr.getY(i);
          y += 0.04;
          if (y > 4) {
            y = 0;
            posAttr.setX(i, (Math.random() - 0.5) * 1.2);
            posAttr.setZ(i, (Math.random() - 0.5) * 1.2);
          }
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;
        sparklesRef.current.rotation.y += 0.015;
      }
    }
  });

  const handleClick = (e: THREE.Event) => {
    (e as unknown as { stopPropagation: () => void }).stopPropagation();
    if (!opened) {
      setOpened(true);
      onOpen?.();
    }
  };

  const sparklePositions = useMemo(() => {
    const arr = new Float32Array(60 * 3);
    for (let i = 0; i < 60; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 1.2;
      arr[i * 3 + 1] = Math.random() * 3;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
    }
    return arr;
  }, []);

  return (
    <group ref={groupRef} position={position} scale={size}>
      {/* Pulse glow ring (click hint) */}
      <mesh
        ref={pulseRef}
        position={[0, 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.5, 0.7, 32]} />
        <meshBasicMaterial
          color={ribbonColor}
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Box body - bright & slightly emissive */}
      <mesh position={[0, 0.25, 0]} onClick={handleClick}>
        <boxGeometry args={[0.8, 0.5, 0.8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.15}
          roughness={0.25}
          metalness={0.15}
        />
      </mesh>

      {/* Lid */}
      <group ref={lidRef} position={[0, 0.52, 0]}>
        <mesh position={[0, 0.04, 0]} onClick={handleClick}>
          <boxGeometry args={[0.85, 0.08, 0.85]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.15}
            roughness={0.25}
            metalness={0.15}
          />
        </mesh>
        {/* Music note ornament on lid */}
        <MusicNoteOrnament color={ribbonColor} opened={opened} />
      </group>

      {/* Cross ribbon - horizontal front */}
      <mesh ref={ribbonH1Ref} position={[0, 0.25, 0]}>
        <boxGeometry args={[0.84, 0.07, 0.1]} />
        <meshStandardMaterial
          color={ribbonColor}
          emissive={ribbonColor}
          emissiveIntensity={0.3}
          transparent
        />
      </mesh>
      {/* Cross ribbon - horizontal side */}
      <mesh ref={ribbonH2Ref} position={[0, 0.25, 0]}>
        <boxGeometry args={[0.1, 0.07, 0.84]} />
        <meshStandardMaterial
          color={ribbonColor}
          emissive={ribbonColor}
          emissiveIntensity={0.3}
          transparent
        />
      </mesh>
      {/* Cross ribbon - vertical */}
      <mesh ref={ribbonVRef} position={[0, 0.25, 0]}>
        <boxGeometry args={[0.1, 0.54, 0.1]} />
        <meshStandardMaterial
          color={ribbonColor}
          emissive={ribbonColor}
          emissiveIntensity={0.3}
          transparent
        />
      </mesh>

      {/* Golden sparkle particles */}
      <points ref={sparklesRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparklePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          color="#ffd700"
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Song reveal hologram */}
      <SongReveal song={song} position={[0, 0.5, 0]} visible={opened} />
    </group>
  );
}
