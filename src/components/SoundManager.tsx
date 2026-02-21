"use client";

import { useCallback, useRef } from "react";

// Singleton audio context + master chain
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let reverbNode: ConvolverNode | null = null;
let reverbGain: GainNode | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.6;
    masterGain.connect(audioCtx.destination);

    // Create simple reverb impulse
    reverbNode = audioCtx.createConvolver();
    const rate = audioCtx.sampleRate;
    const len = rate * 1.5;
    const impulse = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
      }
    }
    reverbNode.buffer = impulse;
    reverbGain = audioCtx.createGain();
    reverbGain.gain.value = 0.15;
    reverbNode.connect(reverbGain);
    reverbGain.connect(masterGain);
  }
  return audioCtx;
}

function getMaster(): GainNode {
  getAudioContext();
  return masterGain!;
}

function getReverb(): ConvolverNode {
  getAudioContext();
  return reverbNode!;
}

// ── 8-bit style square wave with duty cycle ──
function playSquare(
  freq: number,
  startTime: number,
  duration: number,
  volume = 0.2,
  detune = 0
) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.value = freq;
  osc.detune.value = detune;
  // Punchy 8-bit envelope
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
  gain.gain.setValueAtTime(volume * 0.8, startTime + 0.02);
  gain.gain.linearRampToValueAtTime(volume * 0.6, startTime + duration * 0.3);
  gain.gain.linearRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(getMaster());
  gain.connect(getReverb());
  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

// ── Triangle bass (NES triangle channel) ──
function playBass(freq: number, startTime: number, duration: number, volume = 0.25) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.linearRampToValueAtTime(volume * 0.7, startTime + duration * 0.5);
  gain.gain.linearRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(getMaster());
  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

// ── Noise drum (hi-hat / snare) ──
function playNoise(startTime: number, duration: number, highpass: number, volume = 0.08) {
  const ctx = getAudioContext();
  const bufLen = Math.floor(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 3);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = highpass;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  src.connect(filter).connect(gain).connect(getMaster());
  src.start(startTime);
}

// ── Kick drum ──
function playKick(startTime: number, volume = 0.2) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(150, startTime);
  osc.frequency.exponentialRampToValueAtTime(40, startTime + 0.12);
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
  osc.connect(gain).connect(getMaster());
  osc.start(startTime);
  osc.stop(startTime + 0.15);
}

// ── Arpeggio helper ──
function playArpeggio(
  freqs: number[],
  startTime: number,
  totalDuration: number,
  volume = 0.1
) {
  const noteLen = totalDuration / freqs.length;
  freqs.forEach((freq, i) => {
    playSquare(freq, startTime + i * noteLen, noteLen * 0.9, volume, 5);
  });
}

export function useSound() {
  const playingRef = useRef(false);
  const songTimeoutsRef = useRef<number[]>([]);

  // ── Pop: 8-bit coin sound ──
  const playPop = useCallback(() => {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    playSquare(987.77, now, 0.08, 0.15); // B5
    playSquare(1318.5, now + 0.08, 0.15, 0.15); // E6
  }, []);

  // ── Sparkle: ascending 8-bit arpeggio ──
  const playSparkle = useCallback(() => {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    playArpeggio([523, 659, 784, 1047, 1319, 1568], now, 0.4, 0.12);
  }, []);

  // ── Firework: whoosh + burst ──
  const playFirework = useCallback(() => {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    // Rising square wave whoosh
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.25);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain).connect(getMaster());
    osc.start(now);
    osc.stop(now + 0.3);
    // 8-bit burst: rapid random notes
    for (let i = 0; i < 6; i++) {
      const freq = 400 + Math.random() * 1200;
      playSquare(freq, now + 0.25 + i * 0.03, 0.06, 0.08);
    }
    playNoise(now + 0.25, 0.3, 2000, 0.12);
  }, []);

  // ── Whoosh: quick sweep ──
  const playWhoosh = useCallback(() => {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain).connect(getMaster());
    osc.start(now);
    osc.stop(now + 0.2);
  }, []);

  // ── Celebration: 8-bit fanfare ──
  const playCelebration = useCallback(() => {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    // Fanfare melody
    const fanfare: [number, number, number][] = [
      [523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12],
      [1047, 0.36, 0.3],
    ];
    fanfare.forEach(([f, t, d]) => playSquare(f, now + t, d, 0.15));
    // Harmony
    const harmony: [number, number, number][] = [
      [330, 0, 0.12], [392, 0.12, 0.12], [523, 0.24, 0.12],
      [659, 0.36, 0.3],
    ];
    harmony.forEach(([f, t, d]) => playSquare(f, now + t, d, 0.08, 7));
    // Bass
    playBass(131, now, 0.36, 0.2);
    playBass(262, now + 0.36, 0.3, 0.2);
    // Drums
    playKick(now, 0.15);
    playKick(now + 0.36, 0.15);
    playNoise(now + 0.12, 0.08, 5000, 0.06);
    playNoise(now + 0.24, 0.08, 5000, 0.06);
  }, []);

  // ── Gift open: power-up sound ──
  const playGiftOpen = useCallback(() => {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const notes = [262, 330, 392, 523, 659, 784, 1047];
    notes.forEach((f, i) => {
      playSquare(f, now + i * 0.06, 0.12, 0.12);
    });
    playBass(131, now, 0.5, 0.2);
    playNoise(now + 0.42, 0.15, 3000, 0.1);
  }, []);

  // ══════════════════════════════════════
  // 8-BIT BIRTHDAY SONG - Full arrangement
  // ══════════════════════════════════════
  const NOTE: Record<string, number> = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 784.0, A5: 880.0,
  };

  // Melody (square wave lead)
  const melody: [string, number][] = [
    ["C4", 0.75], ["C4", 0.25], ["D4", 1], ["C4", 1], ["F4", 1], ["E4", 2],
    ["C4", 0.75], ["C4", 0.25], ["D4", 1], ["C4", 1], ["G4", 1], ["F4", 2],
    ["C4", 0.75], ["C4", 0.25], ["C5", 1], ["A4", 1], ["F4", 1], ["E4", 1], ["D4", 1],
    ["Bb4", 0.75], ["Bb4", 0.25], ["A4", 1], ["F4", 1], ["G4", 1], ["F4", 2],
  ];

  // Harmony (square wave, quieter, slight detune for richness)
  const harmony: [string, number][] = [
    ["E4", 0.75], ["E4", 0.25], ["F4", 1], ["E4", 1], ["A4", 1], ["G4", 2],
    ["E4", 0.75], ["E4", 0.25], ["F4", 1], ["E4", 1], ["Bb4", 1], ["A4", 2],
    ["E4", 0.75], ["E4", 0.25], ["E5", 1], ["C5", 1], ["A4", 1], ["G4", 1], ["F4", 1],
    ["D5", 0.75], ["D5", 0.25], ["C5", 1], ["A4", 1], ["Bb4", 1], ["A4", 2],
  ];

  // Bass line (triangle wave - NES style)
  const bassLine: [string, number][] = [
    ["F3", 2], ["C3", 2], ["F3", 1], ["C3", 1],
    ["F3", 2], ["C3", 2], ["G3", 1], ["C3", 1],
    ["F3", 2], ["A3", 2], ["Bb3", 1], ["C3", 1],
    ["Bb3", 2], ["F3", 2], ["C3", 1], ["F3", 1],
  ];

  // Drum pattern per 2 beats
  const drumPattern = (startTime: number, beats: number, tempo: number) => {
    for (let b = 0; b < beats; b++) {
      const t = startTime + b * tempo;
      if (b % 2 === 0) playKick(t, 0.12);
      if (b % 2 === 1) playNoise(t, 0.06, 6000, 0.05);
      if (b % 1 === 0) playNoise(t + tempo * 0.5, 0.03, 10000, 0.03); // hi-hat
    }
  };

  const toggleSong = useCallback(() => {
    if (playingRef.current) {
      playingRef.current = false;
      songTimeoutsRef.current.forEach(clearTimeout);
      songTimeoutsRef.current = [];
      return false;
    }
    playingRef.current = true;

    function playSongLoop() {
      if (!playingRef.current) return;
      const ctx = getAudioContext();
      const tempo = 0.35; // faster, punchier
      const t0 = ctx.currentTime + 0.1;

      // Play melody
      let t = t0;
      melody.forEach(([note, beats]) => {
        playSquare(NOTE[note], t, beats * tempo * 0.85, 0.15);
        t += beats * tempo;
      });

      // Play harmony
      t = t0;
      harmony.forEach(([note, beats]) => {
        playSquare(NOTE[note], t, beats * tempo * 0.85, 0.07, 7);
        t += beats * tempo;
      });

      // Play bass
      t = t0;
      bassLine.forEach(([note, beats]) => {
        playBass(NOTE[note], t, beats * tempo * 0.9, 0.18);
        t += beats * tempo;
      });

      // Play drums
      const totalBeats = melody.reduce((s, [, b]) => s + b, 0);
      drumPattern(t0, totalBeats, tempo);

      // Loop
      const totalDuration = totalBeats * tempo;
      const id = window.setTimeout(() => {
        if (playingRef.current) playSongLoop();
      }, totalDuration * 1000 + 300);
      songTimeoutsRef.current.push(id);
    }

    playSongLoop();
    return true;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { playPop, playSparkle, playFirework, playWhoosh, playCelebration, playGiftOpen, toggleSong };
}
