"use client";

import { useRef, useState, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Particle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  color: THREE.Color;
  life: number;
  maxLife: number;
}

interface Burst {
  particles: Particle[];
}

export default function Fireworks3D() {
  const groupRef = useRef<THREE.Group>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const burstIdRef = useRef(0);

  const colors = [
    new THREE.Color("#ffd700"),
    new THREE.Color("#ff6ec7"),
    new THREE.Color("#00e5ff"),
    new THREE.Color("#ff4444"),
    new THREE.Color("#aa66ff"),
    new THREE.Color("#00ff88"),
  ];

  const createBurst = useCallback((x: number, y: number, z: number) => {
    const particles: Particle[] = [];
    const burstColor = colors[Math.floor(Math.random() * colors.length)];
    const count = 80 + Math.floor(Math.random() * 40);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2 + Math.random() * 4;
      particles.push({
        position: new THREE.Vector3(x, y, z),
        velocity: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.sin(phi) * Math.sin(theta) * speed,
          Math.cos(phi) * speed
        ),
        color: burstColor.clone().offsetHSL(Math.random() * 0.1 - 0.05, 0, 0),
        life: 60 + Math.random() * 30,
        maxLife: 60 + Math.random() * 30,
      });
    }
    setBursts((prev) => [...prev, { particles }]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (Math.floor(t * 1.2) > burstIdRef.current) {
      burstIdRef.current = Math.floor(t * 1.2);
      createBurst(
        (Math.random() - 0.5) * 20,
        2 + Math.random() * 8,
        -5 - Math.random() * 10
      );
    }

    setBursts((prev) =>
      prev
        .map((burst) => ({
          particles: burst.particles
            .map((p) => {
              p.position.add(p.velocity.clone().multiplyScalar(0.016));
              p.velocity.multiplyScalar(0.97);
              p.velocity.y -= 0.02;
              p.life--;
              return p;
            })
            .filter((p) => p.life > 0),
        }))
        .filter((b) => b.particles.length > 0)
    );
  });

  return (
    <group ref={groupRef}>
      {bursts.map((burst, bi) =>
        burst.particles.map((p, pi) => {
          const alpha = p.life / p.maxLife;
          return (
            <mesh key={`${bi}-${pi}`} position={p.position}>
              <sphereGeometry args={[0.04 * alpha + 0.01, 4, 4]} />
              <meshBasicMaterial
                color={p.color}
                transparent
                opacity={alpha}
                toneMapped={false}
              />
            </mesh>
          );
        })
      )}
    </group>
  );
}
