"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { getDailyIndex, msUntilNextOnePm, mulberry32 } from '@/lib/daily';

type Composition = 'gradient' | 'blobs' | 'stripes';

function pickComposition(index: number): Composition {
  const rnd = mulberry32(index)();
  if (rnd < 0.33) return 'gradient';
  if (rnd < 0.66) return 'blobs';
  return 'stripes';
}

export default function DailyShort() {
  const [index, setIndex] = useState<number>(() => getDailyIndex(new Date()));
  const composition = useMemo(() => pickComposition(index), [index]);

  useEffect(() => {
    const updateIndex = () => setIndex(getDailyIndex(new Date()));
    updateIndex();
    const tick = () => {
      const ms = msUntilNextOnePm(new Date());
      setTimeout(() => {
        updateIndex();
        tick();
      }, Math.max(5_000, Math.min(ms, 60 * 60 * 1000)));
    };
    tick();
  }, []);

  // WebAudio ? soft filtered noise with slow tremolo
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const startAudio = async () => {
    if (isPlaying) return;
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    filter.Q.value = 0.0001;

    const tremolo = ctx.createOscillator();
    tremolo.type = 'sine';
    tremolo.frequency.value = 0.2; // very slow

    const gain = ctx.createGain();
    gain.gain.value = 0.15;

    const tremoloDepth = ctx.createGain();
    tremoloDepth.gain.value = 0.10;

    tremolo.connect(tremoloDepth);
    tremoloDepth.connect(gain.gain);

    noise.connect(filter).connect(gain).connect(ctx.destination);

    tremolo.start();
    noise.start();

    audioCtxRef.current = ctx;
    gainRef.current = gain;
    setIsPlaying(true);
  };

  const stopAudio = () => {
    if (!audioCtxRef.current) return;
    audioCtxRef.current.close();
    audioCtxRef.current = null;
    gainRef.current = null;
    setIsPlaying(false);
  };

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="caption">Today?s satisfying short</div>
          <div className="small">Changes exactly at 1:00 PM your time</div>
        </div>
        <div className="controls">
          {!isPlaying ? (
            <button className="btn" onClick={startAudio}>Play sound</button>
          ) : (
            <button className="btn secondary" onClick={stopAudio}>Mute</button>
          )}
        </div>
      </div>

      <div className="frame" style={{ marginTop: 12 }}>
        {composition === 'gradient' && <GradientFlow key="g" />}
        {composition === 'blobs' && <MorphingBlobs key="b" />}
        {composition === 'stripes' && <SatisfyingStripes key="s" />}
      </div>
      <div className="small" style={{ marginTop: 8 }}>Composition: {composition}</div>
    </div>
  );
}

function GradientFlow() {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'conic-gradient(from 0deg at 50% 50%, #0ea5e9, #22c55e, #a78bfa, #f59e0b, #ef4444, #0ea5e9)',
      animation: 'spin 18s linear infinite'
    }}>
      <style>{`@keyframes spin { from { filter: blur(32px); transform: rotate(0deg) scale(1.1);} to { filter: blur(32px); transform: rotate(360deg) scale(1.1);} }`}</style>
    </div>
  );
}

function MorphingBlobs() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%', display: 'block', background: '#020617' }}>
      <defs>
        <radialGradient id="g1" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#38bdf8"/>
          <stop offset="100%" stopColor="#1d4ed8"/>
        </radialGradient>
        <radialGradient id="g2" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#a7f3d0"/>
          <stop offset="100%" stopColor="#10b981"/>
        </radialGradient>
        <filter id="goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur"/>
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8" result="goo"/>
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
      </defs>
      <g filter="url(#goo)">
        <circle r="18" cx="30" cy="40" fill="url(#g1)">
          <animate attributeName="cx" values="25;35;25" dur="10s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="35;55;35" dur="12s" repeatCount="indefinite"/>
        </circle>
        <circle r="16" cx="70" cy="60" fill="url(#g2)">
          <animate attributeName="cx" values="75;65;75" dur="9s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="65;45;65" dur="11s" repeatCount="indefinite"/>
        </circle>
        <circle r="10" cx="50" cy="50" fill="#f472b6">
          <animate attributeName="r" values="8;14;8" dur="8s" repeatCount="indefinite"/>
        </circle>
      </g>
    </svg>
  );
}

function SatisfyingStripes() {
  return (
    <div style={{ width: '100%', height: '100%', background: 'black', position: 'relative' }}>
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'repeating-linear-gradient(45deg, #0ea5e9 0, #0ea5e9 8px, transparent 8px, transparent 24px)',
        animation: 'slide 12s linear infinite', opacity: 0.9
      }} />
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.15), rgba(0,0,0,0.6))'
      }} />
      <style>{`@keyframes slide { from { background-position: 0 0; } to { background-position: 1000px 0; } }`}</style>
    </div>
  );
}
