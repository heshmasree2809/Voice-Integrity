export type DegradationType = "noise" | "reverb" | "codec" | "telephone";

export interface SignalMetrics {
  peak: number;
  rms: number;
  peakDb: number;
  rmsDb: number;
  clippedPercent: number;
  zeroCrossingRate: number;
}

export function analyzeSignal(samples: Float32Array): SignalMetrics {
  if (samples.length === 0) {
    return {
      peak: 0,
      rms: 0,
      peakDb: -120,
      rmsDb: -120,
      clippedPercent: 0,
      zeroCrossingRate: 0,
    };
  }

  let peak = 0;
  let sumSquares = 0;
  let clipped = 0;
  let crossings = 0;
  let previous = samples[0] ?? 0;

  for (let index = 0; index < samples.length; index += 1) {
    const sample = samples[index] ?? 0;
    const magnitude = Math.abs(sample);
    peak = Math.max(peak, magnitude);
    sumSquares += sample * sample;
    if (magnitude >= 0.999) clipped += 1;
    if (index > 0 && (sample >= 0) !== (previous >= 0)) crossings += 1;
    previous = sample;
  }

  const rms = Math.sqrt(sumSquares / samples.length);
  const toDb = (value: number) => (value > 0 ? 20 * Math.log10(value) : -120);

  return {
    peak,
    rms,
    peakDb: toDb(peak),
    rmsDb: toDb(rms),
    clippedPercent: (clipped / samples.length) * 100,
    zeroCrossingRate: crossings / Math.max(1, samples.length - 1),
  };
}

function clampSample(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

function applyLowPass(samples: Float32Array, sampleRate: number, cutoff: number): Float32Array {
  const output = new Float32Array(samples.length);
  const safeRate = Math.max(sampleRate, 1);
  const alpha = 1 - Math.exp((-2 * Math.PI * Math.min(cutoff, safeRate * 0.48)) / safeRate);
  let previous = 0;

  for (let index = 0; index < samples.length; index += 1) {
    previous += alpha * ((samples[index] ?? 0) - previous);
    output[index] = previous;
  }

  return output;
}

function seededNoise(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return (state / 4294967296) * 2 - 1;
  };
}

export function applyDegradation(
  source: Float32Array,
  sampleRate: number,
  type: DegradationType,
  strength: number,
): Float32Array {
  const level = Math.max(0, Math.min(100, strength)) / 100;
  const samples = source.slice();
  if (level === 0 || samples.length === 0) return samples;

  if (type === "noise") {
    const random = seededNoise(8675309 + Math.round(level * 1000));
    const noiseAmount = 0.018 + level * 0.13;
    const dryAmount = 1 - level * 0.1;
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = clampSample((samples[index] ?? 0) * dryAmount + random() * noiseAmount);
    }
    return samples;
  }

  if (type === "reverb") {
    const output = new Float32Array(samples.length);
    const delayTimes = [0.037, 0.071, 0.119];
    const echoes = [0.28, 0.19, 0.12];
    for (let index = 0; index < samples.length; index += 1) {
      let value = samples[index] ?? 0;
      for (let tap = 0; tap < delayTimes.length; tap += 1) {
        const delay = Math.round((delayTimes[tap] ?? 0) * sampleRate);
        const delayed = index - delay;
        if (delayed >= 0) value += (samples[delayed] ?? 0) * (echoes[tap] ?? 0) * level;
      }
      output[index] = clampSample(value);
    }
    return output;
  }

  if (type === "codec") {
    const cutoff = Math.max(2600, sampleRate * (0.46 - level * 0.2));
    const filtered = applyLowPass(samples, sampleRate, cutoff);
    const bitDepth = Math.round(14 - level * 8);
    const quantizationLevels = 2 ** (bitDepth - 1) - 1;
    return filtered.map((sample) => clampSample(Math.round(sample * quantizationLevels) / quantizationLevels));
  }

  const cutoff = Math.min(3400, Math.max(1800, sampleRate * (0.43 - level * 0.12)));
  const filtered = applyLowPass(samples, sampleRate, cutoff);
  const targetRate = Math.max(4000, 12000 - level * 4000);
  const holdLength = Math.max(1, Math.round(sampleRate / targetRate));
  const output = new Float32Array(filtered.length);

  for (let index = 0; index < filtered.length; index += holdLength) {
    const held = filtered[index] ?? 0;
    const end = Math.min(filtered.length, index + holdLength);
    for (let cursor = index; cursor < end; cursor += 1) output[cursor] = held;
  }

  return output;
}

export function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const bytesPerSample = 2;
  const dataLength = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);
  const writeText = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index += 1) {
      view.setUint8(offset + index, value.charCodeAt(index));
    }
  };

  writeText(0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, Math.round(sampleRate), true);
  view.setUint32(28, Math.round(sampleRate) * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true);
  view.setUint16(34, bytesPerSample * 8, true);
  writeText(36, "data");
  view.setUint32(40, dataLength, true);

  for (let index = 0; index < samples.length; index += 1) {
    const sample = clampSample(samples[index] ?? 0);
    const encoded = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    view.setInt16(44 + index * bytesPerSample, Math.round(encoded), true);
  }

  return buffer;
}