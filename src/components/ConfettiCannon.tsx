"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ConfettiPiece {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: THREE.Euler;
  rotSpeed: THREE.Vector3;
  color: THREE.Color;
  life: number;
  scale: number;
}

export default function ConfettiCannon() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const groupRef = useRef<THREE.Group>(null);

  const colors = [
    new THREE.Color("#ffd700"),
    new THREE.Color("#ff6ec7"),
    new THREE.Color("#00e5ff"),
    new THREE.Color("#ff4444"),
    new THREE.Color("#aa66ff"),
    new THREE.Color("#00ff88"),
    new THREE.Color("#ff8800"),
    new THREE.Color("#ffffff"),
  ];

  const lastFireRef = useRef(0);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (t - lastFireRef.current > 6 + Math.random() * 4) {
      lastFireRef.current = t;
      const origin = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        -2,
        (Math.random() - 0.5) * 5 - 3
      );
      const newPieces: ConfettiPiece[] = [];
      for (let i = 0; i < 80; i++) {
        const angle = Math.random() * Math.PI * 2;
        const upForce = 5 + Math.random() * 8;
        const spread = 2 + Math.random() * 4;
        newPieces.push({
          position: origin.clone(),
          velocity: new THREE.Vector3(
            Math.cos(angle) * spread,
            upForce,
            Math.sin(angle) * spread
          ),
          rotation: new THREE.Euler(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
          ),
          rotSpeed: new THREE.Vector3(
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 10
          ),
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 120 + Math.random() * 60,
          scale: 0.05 + Math.random() * 0.1,
        });
      }
      setPieces((prev) => [...prev, ...newPieces]);
    }

    setPieces((prev) =>
      prev
        .map((p) => {
          p.position.add(p.velocity.clone().multiplyScalar(0.016));
          p.velocity.y -= 0.08;
          p.velocity.multiplyScalar(0.995);
          p.rotation.x += p.rotSpeed.x * 0.016;
          p.rotation.y += p.rotSpeed.y * 0.016;
          p.rotation.z += p.rotSpeed.z * 0.016;
          p.life--;
          return p;
        })
        .filter((p) => p.life > 0)
    );
  });

  return (
    <group ref={groupRef}>
      {pieces.map((p, i) => {
        const alpha = Math.min(1, p.life / 30);
        return (
          <mesh key={i} position={p.position} rotation={p.rotation}>
            <planeGeometry args={[p.scale, p.scale * 1.5]} />
            <meshBasicMaterial
              color={p.color}
              transparent
              opacity={alpha}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}
