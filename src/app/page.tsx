"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import HUDOverlay from "@/components/HUDOverlay";

const BirthdayScene = dynamic(() => import("@/components/BirthdayScene"), {
  ssr: false,
});

export type Phase = "intro" | "hero" | "3d" | "timeline";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [openedCount, setOpenedCount] = useState(0);

  const handleGiftOpen = useCallback(() => {
    setOpenedCount((prev) => {
      const next = prev + 1;
      if (next >= 5) {
        // Small delay to let the last reveal play, then unlock timeline
        setTimeout(() => setPhase("timeline"), 1800);
      }
      return next;
    });
  }, []);

  return (
    <main>
      <BirthdayScene
        interactive={phase === "3d"}
        onGiftOpen={handleGiftOpen}
      />
      <HUDOverlay
        phase={phase}
        setPhase={setPhase}
        openedCount={openedCount}
      />
    </main>
  );
}
