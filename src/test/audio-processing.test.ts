import { describe, expect, it } from "vitest";

import { analyzeSignal, applyDegradation, encodeWav, type DegradationType } from "@/lib/audio-processing";

function makeTone(sampleCount = 8000): Float32Array {
  return Float32Array.from({ length: sampleCount }, (_, index) => Math.sin((2 * Math.PI * 440 * index) / 16000) * 0.4);
}

describe("audio signal processing", () => {
  it("reports measurable signal level and clipping from the uploaded samples", () => {
    const metrics = analyzeSignal(Float32Array.from([0, 0.5, -0.5, 1, -1]));

    expect(metrics.peak).toBe(1);
    expect(metrics.clippedPercent).toBe(40);
    expect(metrics.rmsDb).toBeGreaterThan(-10);
  });

  it("leaves the source untouched and returns a same-length degraded variant", () => {
    const source = makeTone();
    const before = source.slice();
    const modes: DegradationType[] = ["noise", "reverb", "codec", "telephone"];

    for (const mode of modes) {
      const variant = applyDegradation(source, 16000, mode, 65);
      expect(variant).toHaveLength(source.length);
      expect(variant).not.toEqual(source);
      expect(source).toEqual(before);
    }
  });

  it("encodes a playable mono PCM WAV with a valid RIFF header", () => {
    const wav = encodeWav(Float32Array.from([0, 0.25, -0.25]), 16000);
    const view = new DataView(wav);

    expect(new TextDecoder().decode(wav.slice(0, 4))).toBe("RIFF");
    expect(new TextDecoder().decode(wav.slice(8, 12))).toBe("WAVE");
    expect(view.getUint32(24, true)).toBe(16000);
    expect(view.getUint32(40, true)).toBe(6);
  });
});