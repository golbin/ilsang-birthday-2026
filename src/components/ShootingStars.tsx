"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Star {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
}

export default function ShootingStars() {
  const linesRef = useRef<THREE.Group>(null);
  const starsRef = useRef<Star[]>([]);

  useMemo(() => {
    starsRef.current = [];
    for (let i = 0; i < 8; i++) {
      starsRef.current.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 40,
          10 + Math.random() * 10,
          -10 - Math.random() * 15
        ),
        velocity: new THREE.Vector3(
          -2 - Math.random() * 3,
          -1 - Math.random() * 2,
          0
        ),
        life: Math.random() * 60,
        maxLife: 60 + Math.random() * 60,
      });
    }
  }, []);

  useFrame(() => {
    starsRef.current.forEach((star) => {
      star.position.add(star.velocity.clone().multiplyScalar(0.016));
      star.life++;
      if (star.life > star.maxLife) {
        star.position.set(
          15 + Math.random() * 15,
          8 + Math.random() * 10,
          -10 - Math.random() * 15
        );
        star.life = 0;
        star.maxLife = 60 + Math.random() * 60;
      }
    });

    if (linesRef.current) {
      linesRef.current.children.forEach((child, i) => {
        const star = starsRef.current[i];
        if (!star) return;
        const mesh = child as THREE.Mesh;
        mesh.position.copy(star.position);
        const alpha = Math.sin((star.life / star.maxLife) * Math.PI);
        (mesh.material as THREE.MeshBasicMaterial).opacity = alpha * 0.7;

        // Align line with velocity
        const dir = star.velocity.clone().normalize();
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      });
    }
  });

  return (
    <group ref={linesRef}>
      {starsRef.current.map((_, i) => (
        <mesh key={i}>
          <cylinderGeometry args={[0.01, 0.04, 1.5, 4]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.5}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
