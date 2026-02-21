"use client";

import { Suspense, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import ParticleField from "./ParticleField";
import Fireworks3D from "./Fireworks3D";
import FloatingCake from "./FloatingCake";
import FloatingBalloons from "./FloatingBalloons";
import ShootingStars from "./ShootingStars";
import ConfettiCannon from "./ConfettiCannon";
import GiftBox from "./GiftBox";
import { useSound } from "./SoundManager";

const SONGS = [
  {
    title: "보고싶다",
    artist: "김범수",
    year: "2003 · 천국의 계단 OST",
  },
  {
    title: "아모르 파티",
    artist: "김연자",
    year: "2013 · 국민 애창곡",
  },
  {
    title: "회상 (December)",
    artist: "터보",
    year: "1997 · 120만 장 판매",
  },
  {
    title: "해변의 여인",
    artist: "쿨",
    year: "1997 · 한국의 비치 보이스",
  },
  {
    title: "애인있어요",
    artist: "이은미",
    year: "2005 · 국민 발라드",
  },
];

function SceneContent({
  enableRotate,
  onGiftOpen,
}: {
  enableRotate: boolean;
  onGiftOpen: () => void;
}) {
  const { playGiftOpen } = useSound();

  const handleGiftOpen = useCallback(() => {
    playGiftOpen();
    onGiftOpen();
  }, [playGiftOpen, onGiftOpen]);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#ffd700" />
      <pointLight position={[-10, 5, -10]} intensity={0.6} color="#ff6ec7" />
      <pointLight position={[0, -3, 8]} intensity={0.4} color="#00e5ff" />
      <spotLight
        position={[0, 8, 5]}
        angle={0.5}
        penumbra={0.5}
        intensity={0.8}
        color="#fff"
      />

      {/* Background stars */}
      <Stars radius={50} depth={60} count={3000} factor={4} fade speed={1.5} />

      <ParticleField />
      <ShootingStars />
      <Fireworks3D />
      <ConfettiCannon />
      <FloatingBalloons />
      <FloatingCake />

      {/* Gift boxes - arc around cake */}
      <GiftBox
        position={[-3.2, -1.8, 1]}
        color="#ff6b6b"
        ribbonColor="#ffd700"
        size={0.95}
        delay={0}
        song={SONGS[0]}
        onOpen={handleGiftOpen}
      />
      <GiftBox
        position={[-1.5, -2, 2.8]}
        color="#74b9ff"
        ribbonColor="#ff6ec7"
        size={0.9}
        delay={0.8}
        song={SONGS[1]}
        onOpen={handleGiftOpen}
      />
      <GiftBox
        position={[0.5, -2, 3.2]}
        color="#55efc4"
        ribbonColor="#ffd700"
        size={0.85}
        delay={1.6}
        song={SONGS[2]}
        onOpen={handleGiftOpen}
      />
      <GiftBox
        position={[2.2, -2, 2.5]}
        color="#fdcb6e"
        ribbonColor="#00e5ff"
        size={0.9}
        delay={2.4}
        song={SONGS[3]}
        onOpen={handleGiftOpen}
      />
      <GiftBox
        position={[3.5, -1.8, 0.8]}
        color="#e056a0"
        ribbonColor="#ffd700"
        size={0.95}
        delay={3.2}
        song={SONGS[4]}
        onOpen={handleGiftOpen}
      />

      {/* Post-processing */}
      <EffectComposer>
        <Bloom
          luminanceThreshold={0.5}
          luminanceSmoothing={0.4}
          intensity={1.5}
        />
      </EffectComposer>

      {/* Controls */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={enableRotate}
        autoRotate
        autoRotateSpeed={0.5}
        maxPolarAngle={Math.PI * 0.6}
        minPolarAngle={Math.PI * 0.3}
        maxDistance={14}
        minDistance={6}
      />
    </>
  );
}

export default function BirthdayScene({
  interactive,
  onGiftOpen,
}: {
  interactive: boolean;
  onGiftOpen: () => void;
}) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1,
        pointerEvents: interactive ? "auto" : "none",
        touchAction: interactive ? "none" : "auto",
      }}
    >
      <Canvas
        camera={{ position: [0, 1.5, 9], fov: 55 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
        style={{ touchAction: interactive ? "none" : "auto" }}
      >
        <Suspense fallback={null}>
          <SceneContent enableRotate={interactive} onGiftOpen={onGiftOpen} />
        </Suspense>
      </Canvas>
    </div>
  );
}
