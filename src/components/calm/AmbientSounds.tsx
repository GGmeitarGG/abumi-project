"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface SoundDef {
  id: string;
  label: string;
  emoji: string;
  color: string;
  generate: (ctx: AudioContext) => { source: AudioNode; gain: GainNode };
}

function createNoise(ctx: AudioContext, type: "brown" | "pink" | "white"): AudioBufferSourceNode {
  const bufferSize = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  if (type === "white") {
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  } else if (type === "brown") {
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const w = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * w) / 1.02;
      last = data[i];
      data[i] *= 3.5;
    }
  } else {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362;
      data[i] *= 0.11;
      b6 = w * 0.115926;
    }
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

const SOUNDS: SoundDef[] = [
  {
    id: "rain",
    label: "גשם",
    emoji: "🌧️",
    color: "bg-primary-light",
    generate: (ctx) => {
      const source = createNoise(ctx, "pink");
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1200;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      source.connect(filter);
      filter.connect(gain);
      return { source, gain };
    },
  },
  {
    id: "ocean",
    label: "ים",
    emoji: "🌊",
    color: "bg-mint-light",
    generate: (ctx) => {
      const source = createNoise(ctx, "brown");
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 600;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      source.connect(filter);
      filter.connect(gain);
      return { source, gain };
    },
  },
  {
    id: "wind",
    label: "רוח",
    emoji: "💨",
    color: "bg-lavender",
    generate: (ctx) => {
      const source = createNoise(ctx, "white");
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 400;
      filter.Q.value = 0.5;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      source.connect(filter);
      filter.connect(gain);
      return { source, gain };
    },
  },
  {
    id: "chime",
    label: "פעמון",
    emoji: "🔔",
    color: "bg-peach-light",
    generate: (ctx) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 528;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      osc.connect(gain);
      return { source: osc, gain };
    },
  },
];

interface ActiveSound {
  source: AudioNode & { start?: () => void };
  gain: GainNode;
  volume: number;
}

export function AmbientSounds() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSoundsRef = useRef<Map<string, ActiveSound>>(new Map());
  const [activeIds, setActiveIds] = useState<Set<string>>(new Set());
  const [volumes, setVolumes] = useState<Record<string, number>>({});

  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  useEffect(() => {
    return () => {
      activeSoundsRef.current.forEach((s) => {
        try { s.gain.disconnect(); } catch {}
      });
      audioCtxRef.current?.close();
    };
  }, []);

  const toggleSound = useCallback((sound: SoundDef) => {
    const existing = activeSoundsRef.current.get(sound.id);

    if (existing) {
      existing.gain.gain.linearRampToValueAtTime(0, getCtx().currentTime + 0.3);
      setTimeout(() => {
        try { existing.gain.disconnect(); } catch {}
      }, 400);
      activeSoundsRef.current.delete(sound.id);
      setActiveIds((prev) => {
        const next = new Set(prev);
        next.delete(sound.id);
        return next;
      });
      return;
    }

    const ctx = getCtx();
    const { source, gain } = sound.generate(ctx);
    gain.connect(ctx.destination);
    const vol = volumes[sound.id] ?? 0.5;
    gain.gain.linearRampToValueAtTime(vol * 0.3, ctx.currentTime + 0.5);
    if ("start" in source && typeof source.start === "function") source.start();
    activeSoundsRef.current.set(sound.id, { source, gain, volume: vol });
    setActiveIds((prev) => new Set(prev).add(sound.id));
  }, [getCtx, volumes]);

  const changeVolume = useCallback((id: string, vol: number) => {
    setVolumes((prev) => ({ ...prev, [id]: vol }));
    const s = activeSoundsRef.current.get(id);
    if (s) {
      const ctx = getCtx();
      s.gain.gain.linearRampToValueAtTime(vol * 0.3, ctx.currentTime + 0.1);
      s.volume = vol;
    }
  }, [getCtx]);

  const stopAll = useCallback(() => {
    const ctx = getCtx();
    activeSoundsRef.current.forEach((s) => {
      s.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
      setTimeout(() => {
        try { s.gain.disconnect(); } catch {}
      }, 400);
    });
    activeSoundsRef.current.clear();
    setActiveIds(new Set());
  }, [getCtx]);

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SOUNDS.map((sound) => {
          const isActive = activeIds.has(sound.id);
          return (
            <div key={sound.id} className="flex flex-col gap-2">
              <button
                onClick={() => toggleSound(sound)}
                className={`flex flex-col items-center gap-1.5 rounded-2xl p-4 transition-all duration-300 sm:p-5 ${
                  isActive
                    ? `${sound.color} ring-2 ring-primary shadow-md`
                    : "border border-edge bg-surface hover:bg-surface-hover"
                }`}
              >
                <span className={`text-3xl transition-transform sm:text-4xl ${isActive ? "animate-pulse-soft" : ""}`}>
                  {sound.emoji}
                </span>
                <span className="text-sm font-medium text-heading">{sound.label}</span>
                <span className={`text-[10px] ${isActive ? "text-primary-dark" : "text-muted"}`}>
                  {isActive ? "פעיל" : "לחצו להפעלה"}
                </span>
              </button>
              {isActive && (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volumes[sound.id] ?? 0.5}
                  onChange={(e) => changeVolume(sound.id, parseFloat(e.target.value))}
                  className="mx-auto w-full accent-primary"
                />
              )}
            </div>
          );
        })}
      </div>

      {activeIds.size > 0 && (
        <div className="mt-4 text-center">
          <button
            onClick={stopAll}
            className="rounded-2xl bg-rose-light px-6 py-2.5 text-sm font-medium text-heading transition-all hover:bg-rose"
          >
            ⏹️ עצור הכל
          </button>
        </div>
      )}
    </div>
  );
}
