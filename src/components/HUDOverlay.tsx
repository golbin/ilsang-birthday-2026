"use client";

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { Phase } from "@/app/page";
import { useSound } from "./SoundManager";

interface HUDOverlayProps {
  phase: Phase;
  setPhase: Dispatch<SetStateAction<Phase>>;
  openedCount: number;
}

export default function HUDOverlay({
  phase,
  setPhase,
  openedCount,
}: HUDOverlayProps) {
  const { playPop, playWhoosh, playCelebration, toggleSong } = useSound();
  const [songPlaying, setSongPlaying] = useState(false);
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set());
  const sentinelRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // ── Phase transitions ──

  // intro → hero
  const handleStart = useCallback(() => {
    playCelebration();
    setPhase("hero");
  }, [playCelebration, setPhase]);

  // hero → 3d (when sentinel scrolls into view)
  useEffect(() => {
    if (phase !== "hero") return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPhase("3d");
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(sentinel);
    return () => obs.disconnect();
  }, [phase, setPhase]);

  // Lock body scroll during 3d phase (delayed so hero can scroll away)
  useEffect(() => {
    if (phase === "3d") {
      // Scroll the hero off-screen first, then lock
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      const timer = setTimeout(() => {
        document.body.style.overflow = "hidden";
      }, 800);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "";
      };
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [phase]);

  // Scroll to top when entering timeline
  useEffect(() => {
    if (phase === "timeline") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [phase]);

  // Scroll animations for timeline
  useEffect(() => {
    if (phase !== "timeline") return;
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-section");
            if (id) {
              setVisibleSections((prev) => new Set(prev).add(id));
              playWhoosh();
            }
          }
        });
      },
      { threshold: 0.15 }
    );
    setTimeout(() => {
      document.querySelectorAll("[data-section]").forEach((el) => {
        observerRef.current?.observe(el);
      });
    }, 100);
    return () => observerRef.current?.disconnect();
  }, [phase, playWhoosh]);

  const isVisible = (id: string) => visibleSections.has(id);

  const handleSongToggle = useCallback(() => {
    setSongPlaying(toggleSong());
  }, [toggleSong]);

  // Click sparkle
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      playPop();
      for (let i = 0; i < 10; i++) {
        const el = document.createElement("div");
        const angle = ((Math.PI * 2) / 10) * i;
        const dist = 30 + Math.random() * 50;
        const colors = ["#ffd700", "#ff6ec7", "#00e5ff", "#fff", "#aa66ff"];
        el.style.cssText = `
          position:fixed;pointer-events:none;z-index:9999;
          left:${e.clientX}px;top:${e.clientY}px;
          width:8px;height:8px;border-radius:50%;
          background:${colors[Math.floor(Math.random() * colors.length)]};
          box-shadow:0 0 8px currentColor;
        `;
        document.body.appendChild(el);
        el.animate(
          [
            { transform: "translate(0,0) scale(1)", opacity: "1" },
            {
              transform: `translate(${Math.cos(angle) * dist}px,${Math.sin(angle) * dist}px) scale(0)`,
              opacity: "0",
            },
          ],
          { duration: 600, easing: "ease-out" }
        );
        setTimeout(() => el.remove(), 600);
      }
    },
    [playPop]
  );

  // Floating emojis
  useEffect(() => {
    if (phase === "intro") return;
    const emojis = ["🎂", "🎉", "🥳", "🎈", "🎁", "💖", "🌟", "✨", "🍰", "🎊", "🥂", "🎵"];
    const interval = setInterval(() => {
      const el = document.createElement("div");
      el.className = "floating-emoji";
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = Math.random() * 100 + "vw";
      el.style.bottom = "-40px";
      const dur = 5 + Math.random() * 4;
      el.style.setProperty("--rise-dur", dur + "s");
      el.style.fontSize = 1.5 + Math.random() * 1.5 + "rem";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), dur * 1000);
    }, 1200);
    return () => clearInterval(interval);
  }, [phase]);

  // ════════════════════════════
  // Timeline data
  // ════════════════════════════
  const timeline = [
    { emoji: "👶", year: "1974", desc: "2월 21일, 세상에서 가장 특별한 작곡가가 태어나다.", id: "t1" },
    { emoji: "🎹", year: "1980", desc: "7살의 나이에 작곡을 시작! 어린 시절부터 음악 천재의 면모를 보이다.", id: "t2" },
    { emoji: "🎤", year: "1992~93", desc: "박준희 'Oh Boy'(1992)으로 데뷔, Mr.2 '난 단지 나일뿐'(1993) 가요 순위 1위 — 히트곡 메이커의 탄생!", id: "t3" },
    { emoji: "💿", year: "1996", desc: "DJ DOC 'Remember' 130만 장 판매. 영턱스클럽 '정' 작곡 — 트롯댄스 장르 개척. SBS 가요대전 최고 작곡가상 수상!", id: "t4" },
    { emoji: "🔥", year: "1997", desc: "터보 '회상 (December)' 120만 장, 쿨 '해변의 여인' 대히트. SBS 가요대전 최고 작곡가상 2년 연속!", id: "t5" },
    { emoji: "🎬", year: "2003", desc: "내가네트워크 설립. 드라마 '천국의 계단' OST 김범수 '보고싶다', '불새' OST 이승철 '인연' — 발라드 명곡의 시대를 열다.", id: "t6" },
    { emoji: "💖", year: "2005", desc: "이은미 '애인있어요' 작곡 — 이후 드라마 삽입곡으로 재조명되며 국민 애창곡으로 자리잡다.", id: "t7" },
    { emoji: "🎶", year: "2013", desc: "김연자 '아모르 파티' 작곡 — 대한민국 국민 애창곡의 탄생! 트로트 열풍의 시작점.", id: "t8" },
    { emoji: "🎥", year: "2022~", desc: "디즈니+ '카지노' 음악감독 (Original Score 90곡), 영화 '범죄도시4' 음악감독으로 영역 확장.", id: "t9" },
    { emoji: "🏆", year: "2025", desc: "제40회 골든디스크 '파워하우스 40' 선정 — 한국 대중음악사 가장 영향력 있는 40인!", id: "t10" },
    { emoji: "🎂", year: "2026", desc: "그리고 오늘, 52번째 생일! 🥳 700여 곡의 명곡을 만든 전설, 앞으로도 계속될 빛나는 여정!", id: "t11" },
  ];

  // ════════════════════════════
  // RENDER
  // ════════════════════════════
  return (
    <>
      {/* ── INTRO OVERLAY ── */}
      {phase === "intro" && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(10,0,21,0.85)",
            backdropFilter: "blur(10px)",
            cursor: "pointer",
          }}
          onClick={handleStart}
        >
          <div style={{ fontSize: "5rem", marginBottom: "2rem", animation: "float 3s ease-in-out infinite" }}>
            🎁
          </div>
          <div
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: "clamp(2rem, 6vw, 3.5rem)",
              fontWeight: 900,
              background: "linear-gradient(135deg, #ffd700, #ff6ec7, #00e5ff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              textAlign: "center",
            }}
          >
            윤일상 형을 위한<br />특별한 선물
          </div>
          <div
            style={{
              fontSize: "clamp(1rem, 2.5vw, 1.3rem)",
              color: "rgba(255,255,255,0.6)",
              animation: "pulse-text 2s ease-in-out infinite",
              marginTop: "2rem",
            }}
          >
            터치하여 열어보세요 ✨
          </div>
        </div>
      )}

      {/* ── HERO + SENTINEL (stays in DOM during hero & 3d phases) ── */}
      {(phase === "hero" || phase === "3d") && (
        <div
          onClick={phase === "hero" ? handleClick : undefined}
          style={{
            position: "relative",
            zIndex: 2,
            transition: phase === "3d" ? "opacity 0.6s ease-out, transform 0.8s ease-out" : "none",
            opacity: phase === "3d" ? 0 : 1,
            transform: phase === "3d" ? "translateY(-30vh)" : "none",
            pointerEvents: phase === "3d" ? "none" : "auto",
          }}
        >
          <section className="content">
            <div className="glow-ring">
              <div className="age-badge">
                <div className="age-number">52</div>
                <div className="age-label">years old</div>
              </div>
            </div>

            <div className="title-wrap">
              <div className="subtitle">✨ Happy Birthday ✨</div>
              <div className="name">윤일상</div>
              <div className="birthday-text">🎉 생일 축하합니다! 🎉</div>
            </div>

            <div className="message-card">
              <p>
                <span className="highlight">일상 형!</span><br />
                오늘은 형이 이 세상에 태어난<br />
                아주 특별한 날이에요. 🌟<br /><br />
                1974년 2월 21일, 이 세상이<br />
                형을 만나게 된 행운의 날!
              </p>
              <div className="heart-divider">♥ ♥ ♥ ♥ ♥</div>
              <p>
                올 한 해도 건강하고 행복하게,<br />
                하고 싶은 거 다 하면서,<br />
                웃을 일만 가득한<br />
                <span className="highlight">최고의 한 해</span>가 되길 바랍니다! 🥂
              </p>
            </div>

          </section>

          {/* Scroll-down prompt between hero and sentinel */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "2rem 1rem 1rem",
            }}
          >
            <p
              style={{
                color: "rgba(255,215,0,0.8)",
                fontSize: "clamp(1rem, 2.5vw, 1.2rem)",
                textAlign: "center",
                animation: "pulse-text 2s ease-in-out infinite",
                marginBottom: "0.8rem",
              }}
            >
              아래로 스크롤하세요
            </p>
            <div className="scroll-indicator" style={{ opacity: 1, animation: "none" }}>
              <div className="scroll-arrow" />
            </div>
          </div>

          {/* Scroll trigger zone */}
          <div
            ref={sentinelRef}
            style={{
              height: "30vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <p style={{
              color: "rgba(255,255,255,0.4)",
              fontSize: "clamp(1rem, 2.5vw, 1.2rem)",
              textAlign: "center",
            }}>
              🎂 선물을 열어볼까요? 🎁
            </p>
          </div>
        </div>
      )}

      {/* ── 3D OVERLAY UI (fixed on top during 3d phase) ── */}
      {phase === "3d" && (
        <>
          {/* Title bar at top */}
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              zIndex: 10,
              padding: "1rem",
              background: "linear-gradient(180deg, rgba(10,0,21,0.9) 0%, rgba(10,0,21,0) 100%)",
              textAlign: "center",
            }}
          >
            <h2 className="section-title visible" style={{ marginBottom: "0.5rem" }}>
              🎂 생일 케이크 & 선물 🎁
            </h2>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "clamp(0.85rem, 2vw, 1rem)" }}>
              드래그하여 돌려보고, 선물 상자를 터치해 열어보세요!
            </p>
          </div>

          {/* Progress at bottom */}
          <div
            style={{
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 10,
              padding: "1.5rem",
              background: "linear-gradient(0deg, rgba(10,0,21,0.9) 0%, rgba(10,0,21,0) 100%)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                maxWidth: "300px",
                margin: "0 auto 0.8rem",
                height: "6px",
                background: "rgba(255,255,255,0.1)",
                borderRadius: "3px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${(openedCount / 5) * 100}%`,
                  background: "linear-gradient(90deg, #ffd700, #ff6ec7)",
                  borderRadius: "3px",
                  transition: "width 0.5s ease-out",
                }}
              />
            </div>
            <p
              style={{
                color: openedCount >= 5 ? "#ffd700" : "rgba(255,255,255,0.7)",
                fontSize: "clamp(0.9rem, 2vw, 1.1rem)",
                fontWeight: openedCount >= 5 ? 700 : 400,
                transition: "all 0.3s",
              }}
            >
              {openedCount >= 5
                ? "✨ 모든 명곡을 발견했어요! ✨"
                : `🎁 선물 열기 ${openedCount} / 5`}
            </p>
          </div>
        </>
      )}

      {/* ── TIMELINE (scrollable, replaces hero) ── */}
      {phase === "timeline" && (
        <div
          onClick={handleClick}
          style={{
            position: "relative",
            zIndex: 2,
            animation: "fadeUp 0.8s ease-out",
          }}
        >
          <section className="section-timeline" style={{ paddingTop: "3rem" }}>
            <h2
              data-section="timeline-title"
              className={`section-title ${isVisible("timeline-title") ? "visible" : ""}`}
            >
              히트곡 메이커, 윤일상의 빛나는 여정 ✨
            </h2>
            <div className="timeline">
              {timeline.map((item) => (
                <div
                  key={item.id}
                  data-section={item.id}
                  className={`timeline-item ${isVisible(item.id) ? "visible" : ""}`}
                >
                  <div className="timeline-dot">{item.emoji}</div>
                  <div className="timeline-content">
                    <div className="timeline-year">{item.year}</div>
                    <div className="timeline-desc">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="section-wish">
            <div
              data-section="wish-text"
              className={`wish-text ${isVisible("wish-text") ? "visible" : ""}`}
            >
              Happy 52nd Birthday!
            </div>
            <div
              data-section="wish-sub"
              className={`wish-sub ${isVisible("wish-sub") ? "visible" : ""}`}
            >
              일상 형, 앞으로도 항상 행복하고 건강하세요!
            </div>
            <div
              data-section="wish-sub2"
              className={`wish-sub ${isVisible("wish-sub2") ? "visible" : ""}`}
              style={{ marginTop: "1rem", fontSize: "clamp(0.9rem, 2vw, 1.1rem)" }}
            >
              700곡이 넘는 명곡을 남긴 전설, 앞으로도 대한민국 음악의 역사를 써 나가길! 🎵
            </div>
            <div
              data-section="big-heart"
              className={`big-heart ${isVisible("big-heart") ? "visible" : ""}`}
            >
              ❤️
            </div>
          </section>
        </div>
      )}

      {/* ── Music Button (always visible except intro) ── */}
      {phase !== "intro" && (
        <MusicButton playing={songPlaying} onToggle={handleSongToggle} />
      )}
    </>
  );
}

function MusicButton({
  playing,
  onToggle,
}: {
  playing: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      className={`music-btn ${playing ? "playing" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      title="8-bit 생일축하곡 🎵"
    >
      {playing ? "🔊" : "🎵"}
    </button>
  );
}
