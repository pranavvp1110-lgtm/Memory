import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('public/audio');
fs.mkdirSync(OUT_DIR, { recursive: true });

function writeWav(filename, samples, sampleRate = 22050) {
  const numChannels = 1;
  const bitsPerSample = 16;
  const blockAlign = numChannels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }

  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
  const kb = ((44 + dataSize) / 1024).toFixed(1);
  console.log(`Generated ${filename} (${kb} KB, ${(samples.length / sampleRate).toFixed(1)}s)`);
}

function makeReverb(samples, sampleRate, delaysMs = [79, 131, 197, 271], feedback = 0.34, mix = 0.32) {
  const out = new Float32Array(samples.length);
  out.set(samples);
  const lines = delaysMs.map((ms) => new Float32Array(Math.floor((ms / 1000) * sampleRate)));
  const idxs = delaysMs.map(() => 0);

  for (let i = 0; i < samples.length; i++) {
    let wet = 0;
    for (let d = 0; d < lines.length; d++) {
      const buf = lines[d];
      const idx = idxs[d];
      const val = buf[idx];
      wet += val;
      buf[idx] = samples[i] + val * feedback;
      idxs[d] = (idx + 1) % buf.length;
    }
    out[i] = samples[i] * (1 - mix) + (wet / lines.length) * mix;
  }
  return out;
}

function loopableCrossfade(samples, fadeSamples) {
  const out = new Float32Array(samples.length - fadeSamples);
  const n = out.length;
  for (let i = 0; i < n; i++) {
    if (i < fadeSamples) {
      const t = i / fadeSamples;
      const wIn = Math.sin(t * Math.PI * 0.5);
      const wOut = Math.cos(t * Math.PI * 0.5);
      out[i] = samples[i] * wIn + samples[n + i] * wOut;
    } else {
      out[i] = samples[i];
    }
  }
  return out;
}

function lowPass(samples, cutoffHz, sampleRate) {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / sampleRate;
  const alpha = dt / (rc + dt);
  const out = new Float32Array(samples.length);
  let y = 0;
  for (let i = 0; i < samples.length; i++) {
    y += alpha * (samples[i] - y);
    out[i] = y;
  }
  return out;
}

function normalize(samples, peak = 0.85) {
  let max = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > max) max = a;
  }
  if (max < 1e-6) return samples;
  const scale = peak / max;
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] * scale;
  return out;
}

// 1. Realistic soft cardiac lub-dub heartbeat loop (2 beats cleanly looping ~1.88s = ~64 BPM)
function generateHeartbeat() {
  const sr = 22050;
  const duration = 1.92; // 2 cycles = 0.96s each (~62.5 BPM calm intimate heartbeat)
  const n = Math.floor(sr * duration);
  const raw = new Float32Array(n);

  const addThump = (timeSec, freqStart, freqEnd, dur, amp, valveFreq, valveAmp) => {
    const start = Math.floor(timeSec * sr);
    const len = Math.floor(dur * sr);
    let phase = 0;
    let vPhase = 0;
    for (let i = 0; i < len && start + i < n; i++) {
      const t = i / sr;
      const u = i / len;
      const f = freqEnd + (freqStart - freqEnd) * Math.exp(-t * 22);
      phase += (2 * Math.PI * f) / sr;
      const env = Math.sin(Math.min(1, u / 0.14) * Math.PI * 0.5) * Math.exp(-t * 14);
      let s = Math.sin(phase) * env * amp;
      // Second soft sub harmonic for chest warmth
      s += Math.sin(phase * 0.5) * env * amp * 0.42;
      // Subtle muffled heart valve resonance
      vPhase += (2 * Math.PI * valveFreq) / sr;
      const vEnv = Math.exp(-t * 36);
      s += Math.sin(vPhase) * vEnv * valveAmp;
      raw[start + i] += s;
    }
  };

  for (const offset of [0.06, 1.02]) {
    // LUB (S1 - deeper, fuller)
    addThump(offset, 78, 36, 0.24, 0.95, 118, 0.11);
    // DUB (S2 - slightly softer, tighter, higher)
    addThump(offset + 0.24, 92, 46, 0.18, 0.62, 148, 0.08);
  }

  const filtered = lowPass(raw, 165, sr);
  const wet = makeReverb(filtered, sr, [43, 71, 107], 0.22, 0.18);
  writeWav('heartbeat.wav', normalize(wet, 0.88), sr);
}

// 2. Delicate harmonic door-opening shimmer + soft velvet latch
function generateDoorOpen() {
  const sr = 22050;
  const duration = 2.1;
  const n = Math.floor(sr * duration);
  const raw = new Float32Array(n);

  // Subtle wooden-brass latch click at t=0.05s
  for (let i = Math.floor(0.04 * sr); i < Math.floor(0.11 * sr); i++) {
    const t = (i / sr) - 0.04;
    const env = Math.exp(-t * 95);
    raw[i] += Math.sin(2 * Math.PI * 195 * t) * env * 0.25;
    raw[i] += Math.sin(2 * Math.PI * 480 * t) * Math.exp(-t * 150) * 0.12;
  }

  // Warm celestial harp-glass arpeggio chord (Fmaj9)
  const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 659.25];
  notes.forEach((freq, idx) => {
    const start = Math.floor((0.12 + idx * 0.09) * sr);
    for (let i = 0; start + i < n; i++) {
      const t = i / sr;
      const env = (1 - Math.exp(-t * 45)) * Math.exp(-t * 2.1);
      const val =
        Math.sin(2 * Math.PI * freq * t) * 0.6 +
        Math.sin(2 * Math.PI * freq * 2 * t) * 0.16 * Math.exp(-t * 5);
      raw[start + i] += val * env * 0.2;
    }
  });

  // Soft warm air bloom sweep
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const sweep = Math.sin(Math.min(1, t / 0.85) * Math.PI * 0.5) * Math.exp(-Math.max(0, t - 0.5) * 2.2);
    raw[i] += Math.sin(2 * Math.PI * (130.81 + t * 2) * t) * sweep * 0.18;
  }

  const wet = makeReverb(raw, sr, [89, 149, 223, 311], 0.42, 0.45);
  writeWav('door-open.wav', normalize(wet, 0.78), sr);
}

// Helper for lush ambient pad + gentle melody loops
function generateAmbientTrack(filename, chords, melodyFreqs, opts = {}) {
  const sr = 22050;
  const chordDur = opts.chordDur ?? 4.0;
  const fadeSec = 2.0;
  const totalSec = chords.length * chordDur + fadeSec;
  const n = Math.floor(sr * totalSec);
  const raw = new Float32Array(n);
  const shimmerRate = opts.shimmerRate ?? 0.22;
  const lpCutoff = opts.lpCutoff ?? 950;
  const melAmp = opts.melAmp ?? 0.11;
  const padAmp = opts.padAmp ?? 0.2;
  const melStep = opts.melStep ?? 1.6;
  const melDecay = opts.melDecay ?? 1.3;
  const harmonic2 = opts.harmonic2 ?? 0.18;

  // Warm breathing chords
  chords.forEach((chord, cIdx) => {
    const startSec = cIdx * chordDur;
    const start = Math.floor(startSec * sr);
    const len = Math.floor((chordDur + 1.8) * sr);
    chord.forEach((freq, fIdx) => {
      const detune = (fIdx % 2 === 0 ? 1 : -1) * 0.0022;
      const phaseOffset = (cIdx * 1.7 + fIdx * 0.9) % (Math.PI * 2);
      for (let i = 0; i < len && start + i < n; i++) {
        const t = i / sr;
        const u = t / (chordDur + 1.8);
        const env = Math.pow(Math.sin(u * Math.PI), 1.35);
        const breath = 0.78 + 0.22 * Math.sin(2 * Math.PI * shimmerRate * (startSec + t) + phaseOffset);
        const p1 = Math.sin(2 * Math.PI * freq * (1 + detune) * t + phaseOffset);
        const p2 = Math.sin(2 * Math.PI * freq * (1 - detune) * t);
        const h2 = Math.sin(2 * Math.PI * freq * 2 * t) * harmonic2 * 0.5;
        const sub = fIdx === 0 ? Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.45 : 0;
        raw[start + i] += ((p1 + p2) * 0.5 + h2 + sub) * env * breath * (padAmp / chord.length);
      }
    });
  });

  // Gentle delicate melody / harp / celesta droplets
  if (melodyFreqs.length > 0) {
    let tCursor = 0.4;
    let mIdx = 0;
    while (tCursor < totalSec - 0.8) {
      const freq = melodyFreqs[mIdx % melodyFreqs.length];
      if (freq > 0) {
        const start = Math.floor(tCursor * sr);
        const noteLen = Math.floor(2.6 * sr);
        for (let i = 0; i < noteLen && start + i < n; i++) {
          const t = i / sr;
          const env = (1 - Math.exp(-t * 32)) * Math.exp(-t * melDecay);
          const s =
            Math.sin(2 * Math.PI * freq * t) * 0.72 +
            Math.sin(2 * Math.PI * freq * 2 * t) * 0.14 * Math.exp(-t * 4);
          raw[start + i] += s * env * melAmp;
        }
      }
      tCursor += melStep;
      mIdx++;
    }
  }

  const filtered = lowPass(raw, lpCutoff, sr);
  const wet = makeReverb(filtered, sr, [109, 179, 263, 353], 0.42, 0.42);
  const looped = loopableCrossfade(wet, Math.floor(fadeSec * sr));
  writeWav(filename, normalize(looped, opts.peak ?? 0.55), sr);
}

// Execute all generators
generateHeartbeat();
generateDoorOpen();

// Hallway: grand dreamy Fmaj9 - Dm9 - Bbmaj7 - C9sus4 cathedral pad
generateAmbientTrack(
  'ambient-hallway.wav',
  [
    [174.61, 220.0, 261.63, 329.63, 392.0],
    [146.83, 220.0, 261.63, 329.63],
    [116.54, 174.61, 220.0, 293.66],
    [130.81, 196.0, 233.08, 293.66, 329.63],
  ],
  [523.25, 0, 659.25, 587.33, 0, 440.0, 523.25, 0, 698.46, 659.25],
  { chordDur: 4.2, melStep: 1.75, melAmp: 0.085, lpCutoff: 880, harmonic2: 0.22, peak: 0.52 }
);

// Room 01 - The Beginning: tender blush music-box piano/pad in G major
generateAmbientTrack(
  'ambient-room-1.wav',
  [
    [196.0, 246.94, 293.66, 369.99],
    [164.81, 246.94, 293.66, 392.0],
    [130.81, 196.0, 246.94, 329.63],
    [146.83, 220.0, 293.66, 369.99],
  ],
  [587.33, 739.99, 659.25, 587.33, 493.88, 587.33, 0, 659.25, 783.99, 739.99, 587.33, 0],
  { chordDur: 3.8, melStep: 1.25, melAmp: 0.11, melDecay: 1.5, lpCutoff: 1200, peak: 0.52 }
);

// Room 02 - Our Happiness: radiant sunlit D major harp arpeggios
generateAmbientTrack(
  'ambient-room-2.wav',
  [
    [146.83, 220.0, 277.18, 369.99],
    [196.0, 246.94, 293.66, 369.99],
    [123.47, 185.0, 220.0, 293.66],
    [164.81, 220.0, 277.18, 329.63],
  ],
  [587.33, 659.25, 739.99, 880.0, 739.99, 659.25, 587.33, 739.99, 987.77, 880.0, 739.99, 659.25],
  { chordDur: 3.5, melStep: 0.92, melAmp: 0.11, melDecay: 1.6, lpCutoff: 1450, harmonic2: 0.25, peak: 0.5 }
);

// Room 03 - Our Adventures: expansive starlight Lydian synth/chime in A major
generateAmbientTrack(
  'ambient-room-3.wav',
  [
    [110.0, 164.81, 220.0, 277.18, 329.63],
    [146.83, 220.0, 277.18, 369.99],
    [123.47, 185.0, 246.94, 329.63],
    [138.59, 207.65, 277.18, 329.63],
  ],
  [659.25, 0, 830.61, 739.99, 659.25, 987.77, 0, 830.61, 659.25, 554.37],
  { chordDur: 4.2, melStep: 1.45, melAmp: 0.095, melDecay: 1.15, lpCutoff: 1350, harmonic2: 0.3, peak: 0.5 }
);

// Room 04 - Our Special Moments: intimate warm burgundy cello/strings in E minor / C major
generateAmbientTrack(
  'ambient-room-4.wav',
  [
    [164.81, 196.0, 246.94, 293.66],
    [130.81, 196.0, 246.94, 329.63],
    [110.0, 164.81, 220.0, 261.63],
    [123.47, 185.0, 246.94, 293.66],
  ],
  [392.0, 0, 493.88, 440.0, 392.0, 0, 329.63, 369.99, 392.0, 0],
  { chordDur: 4.4, melStep: 1.9, melAmp: 0.075, melDecay: 1.0, lpCutoff: 740, harmonic2: 0.28, padAmp: 0.24, peak: 0.54 }
);

// Room 05 - The Memories I Never Want to Forget: ethereal pearl-choir eternal pad in Eb major
generateAmbientTrack(
  'ambient-room-5.wav',
  [
    [155.56, 233.08, 293.66, 392.0],
    [130.81, 196.0, 233.08, 311.13],
    [116.54, 174.61, 233.08, 293.66],
    [103.83, 155.56, 207.65, 261.63, 311.13],
  ],
  [622.25, 0, 783.99, 698.46, 0, 932.33, 783.99, 622.25, 0, 698.46],
  { chordDur: 4.5, melStep: 1.8, melAmp: 0.085, melDecay: 0.95, lpCutoff: 1120, harmonic2: 0.26, padAmp: 0.22, peak: 0.52 }
);
