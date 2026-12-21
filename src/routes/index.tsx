import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { Activity, AudioLines, ArrowDownToLine, AudioWaveform, Check, ChevronDown, CircleHelp, FileAudio, Headphones, LoaderCircle, LockKeyhole, Radio, Sparkles, Upload, Volume2, Waves } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";

import { analyzeSignal, applyDegradation, encodeWav, type DegradationType, type SignalMetrics } from "@/lib/audio-processing";

const SignalConstellation = lazy(() => import("@/components/signal-constellation").then((module) => ({ default: module.SignalConstellation })));

const degradationOptions: { id: DegradationType; label: string; detail: string }[] = [
  { id: "noise", label: "Background noise", detail: "Environmental" },
  { id: "reverb", label: "Room reverb", detail: "Echo & space" },
  { id: "codec", label: "Compression", detail: "Messaging codec" },
  { id: "telephone", label: "Telephone band", detail: "Narrow bandwidth" },
];

const waveformBars = Array.from({ length: 64 }, (_, index) => {
  const envelope = 0.2 + Math.sin((index / 63) * Math.PI) * 0.68;
  const texture = 0.2 + Math.abs(Math.sin(index * 2.37) * Math.cos(index * 0.71)) * 0.8;
  return Math.round(14 + envelope * texture * 72);
});

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function formatDb(value: number) {
  return `${value.toFixed(1)} dB`;
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="metric-cell">
      <span className="metric-label">{label}</span>
      <strong>{value}</strong>
      <span className="metric-note">{note}</span>
    </div>
  );
}

function AudioWorkbench() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [variantUrl, setVariantUrl] = useState<string | null>(null);
  const [samples, setSamples] = useState<Float32Array | null>(null);
  const [sampleRate, setSampleRate] = useState(0);
  const [degradation, setDegradation] = useState<DegradationType>("noise");
  const [strength, setStrength] = useState(55);
  const [variantMetrics, setVariantMetrics] = useState<SignalMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cleanMetrics = useMemo(() => (samples ? analyzeSignal(samples) : null), [samples]);

  useEffect(() => {
    if (!sourceUrl) return;
    return () => URL.revokeObjectURL(sourceUrl);
  }, [sourceUrl]);

  useEffect(() => {
    if (!samples || sampleRate === 0) {
      setVariantUrl(null);
      setVariantMetrics(null);
      return;
    }
    const changed = applyDegradation(samples, sampleRate, degradation, strength);
    const url = URL.createObjectURL(new Blob([encodeWav(changed, sampleRate)], { type: "audio/wav" }));
    setVariantUrl(url);
    setVariantMetrics(analyzeSignal(changed));
    return () => URL.revokeObjectURL(url);
  }, [samples, sampleRate, degradation, strength]);

  async function loadFile(nextFile: File | undefined) {
    if (!nextFile) return;
    setError(null);
    setLoading(true);
    try {
      const context = new window.AudioContext();
      try {
        const decoded = await context.decodeAudioData(await nextFile.arrayBuffer());
        setSamples(Float32Array.from(decoded.getChannelData(0)));
        setSampleRate(decoded.sampleRate);
        setFile(nextFile);
        setSourceUrl(URL.createObjectURL(nextFile));
      } finally {
        await context.close();
      }
    } catch {
      setError("This file could not be opened as audio. Try a WAV, MP3, M4A, or OGG recording.");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const duration = samples && sampleRate > 0 ? samples.length / sampleRate : 0;
  const selectedMode = degradationOptions.find((option) => option.id === degradation);

  return (
    <section className="workbench" id="playground" aria-labelledby="workbench-title">
      <div className="section-heading">
        <div>
          <div className="eyebrow"><span className="live-dot" /> INTERACTIVE PLAYGROUND</div>
          <h2 id="workbench-title">Hear the signal change.</h2>
          <p>Apply a controlled distortion to your own recording and compare the audio side by side.</p>
        </div>
        <div className="local-badge"><LockKeyhole size={13} /> STAYS ON THIS DEVICE</div>
      </div>

      <div className="lab-grid">
        <div className="panel source-panel">
          <div className="panel-topline">
            <div className="panel-label"><span className="step-number">01</span> SOURCE RECORDING</div>
            <span className="tiny-status">{file ? "LOADED" : "AWAITING INPUT"}</span>
          </div>

          {!file ? (
            <div className="upload-state">
              <div className="upload-mark"><Upload size={19} strokeWidth={1.6} /></div>
              <strong>Bring a voice sample into the lab</strong>
              <span>Choose an audio file from your device to get started.</span>
              <button className="button button-primary upload-button" onClick={() => inputRef.current?.click()} disabled={loading}>
                {loading ? <LoaderCircle className="spin" size={16} /> : <FileAudio size={16} />}
                {loading ? "Reading recording…" : "Choose audio file"}
              </button>
              <span className="format-note">WAV · MP3 · M4A · OGG</span>
              <input ref={inputRef} className="visually-hidden" type="file" accept="audio/*" aria-label="Choose an audio recording" onChange={(event) => void loadFile(event.currentTarget.files?.[0])} />
            </div>
          ) : (
            <div className="loaded-state">
              <div className="file-summary">
                <div className="file-icon"><AudioLines size={18} /></div>
                <div className="file-name-wrap"><strong title={file.name}>{file.name}</strong><span>{formatDuration(duration)} <span className="meta-separator">·</span> {(sampleRate / 1000).toFixed(1)} kHz <span className="meta-separator">·</span> Mono analysis</span></div>
                <button className="quiet-icon-button" aria-label="Choose another recording" onClick={() => inputRef.current?.click()}><ChevronDown size={16} /></button>
              </div>
              <div className="waveform" aria-label="Waveform preview" role="img">
                {waveformBars.map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}
              </div>
              <audio className="audio-player" src={sourceUrl ?? undefined} controls aria-label="Play original recording" />
              <div className="audio-caption"><Volume2 size={13} /> ORIGINAL · UNALTERED</div>
            </div>
          )}
          {error && <p className="inline-error" role="alert">{error}</p>}
          <div className="privacy-note"><LockKeyhole size={13} /><span>Your audio is decoded and transformed locally. Nothing is uploaded.</span></div>
        </div>

        <div className="panel controls-panel">
          <div className="panel-topline">
            <div className="panel-label"><span className="step-number">02</span> DEGRADATION PROFILE</div>
            <span className="tiny-status">SIMULATED</span>
          </div>
          <div className="control-copy">
            <strong>Choose a real-world condition</strong>
            <span>Explore how common transmission effects reshape a voice signal.</span>
          </div>
          <div className="degradation-list" role="group" aria-label="Degradation type">
            {degradationOptions.map((option, index) => (
              <button key={option.id} className={`degradation-option ${degradation === option.id ? "is-selected" : ""}`} aria-pressed={degradation === option.id} onClick={() => setDegradation(option.id)}>
                <span className="option-icon">{index === 0 ? <Radio size={16} /> : index === 1 ? <Waves size={16} /> : index === 2 ? <AudioWaveform size={16} /> : <Headphones size={16} />}</span>
                <span className="option-text"><strong>{option.label}</strong><small>{option.detail}</small></span>
                <span className="option-check">{degradation === option.id && <Check size={12} />}</span>
              </button>
            ))}
          </div>
          <div className="strength-control">
            <div className="strength-heading"><div><strong>Distortion strength</strong><span>Adjust the intensity of the effect</span></div><output htmlFor="strength-range">{strength}<small> / 100</small></output></div>
            <input id="strength-range" type="range" min="0" max="100" value={strength} onChange={(event) => setStrength(Number(event.currentTarget.value))} aria-label="Distortion strength" />
            <div className="range-labels"><span>SUBTLE</span><span>SEVERE</span></div>
          </div>
          <div className="profile-footnote"><Sparkles size={14} /><span>{selectedMode?.label ?? "Effect"} is applied to a working copy; your source stays unchanged.</span></div>
        </div>
      </div>

      <div className="comparison-panel panel">
        <div className="comparison-head">
          <div><div className="panel-label"><span className="step-number">03</span> A / B COMPARISON</div><h3>Same voice. Different conditions.</h3></div>
          <span className={`comparison-state ${file ? "is-ready" : ""}`}><span /> {file ? "VARIANT READY" : "WAITING FOR AUDIO"}</span>
        </div>
        <div className="comparison-audio-grid">
          <div className="audio-column">
            <div className="audio-column-title"><span className="audio-dot original-dot" /> <strong>A · ORIGINAL</strong><span>REFERENCE</span></div>
            {file && sourceUrl ? <audio className="audio-player" src={sourceUrl} controls aria-label="Play original audio in comparison" /> : <div className="empty-player"><AudioWaveform size={15} /> Load a sample to listen</div>}
          </div>
          <div className="comparison-divider"><span>VS</span></div>
          <div className="audio-column">
            <div className="audio-column-title"><span className="audio-dot altered-dot" /> <strong>B · DEGRADED</strong><span>{selectedMode?.label.toUpperCase()}</span></div>
            {variantUrl ? <audio className="audio-player" src={variantUrl} controls aria-label="Play degraded audio" /> : <div className="empty-player"><Waves size={15} /> Your transformed sample appears here</div>}
          </div>
        </div>
        <div className="comparison-footer">
          <div className="metric-strip">
            <Metric label="ORIGINAL RMS" value={cleanMetrics ? formatDb(cleanMetrics.rmsDb) : "—"} note="Average signal level" />
            <Metric label="DEGRADED RMS" value={variantMetrics ? formatDb(variantMetrics.rmsDb) : "—"} note="After selected effect" />
            <Metric label="CLIPPED SAMPLES" value={variantMetrics ? `${variantMetrics.clippedPercent.toFixed(2)}%` : "—"} note="Output at full scale" />
          </div>
          {variantUrl && file && <a className="button button-outline download-button" href={variantUrl} download={`${file.name.replace(/\.[^.]+$/, "")}-${degradation}.wav`}><ArrowDownToLine size={15} /> Export WAV</a>}
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  return (
    <main className="site-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand-lockup" href="#top" aria-label="Voice Integrity Lab home"><span className="brand-mark"><AudioWaveform size={18} /></span><span>VOICE<span className="brand-light">/</span>INTEGRITY<span className="brand-lab">LAB</span></span></a>
        <nav className="top-nav" aria-label="Main navigation"><a href="#playground">Playground</a><a href="#method">The research</a><a href="#about">About this demo</a></nav>
        <a className="top-cta" href="#playground">Open workbench <span>↗</span></a>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> ROBUST SPEECH · RESEARCH PROTOTYPE</div>
          <h1>When voices<br />travel, <em>trust</em> should<br />stay in the signal.</h1>
          <p className="hero-description">A hands-on research workbench for exploring how noise, compression, and real-world audio conditions reshape speech.</p>
          <div className="hero-actions"><a className="button button-primary" href="#playground">Explore the audio lab <span>↓</span></a><a className="text-link" href="#method">Understand the idea <span>↗</span></a></div>
          <div className="hero-meta"><span className="research-tag"><span className="tag-dot" /> DEGRADATION-CONSISTENT LEARNING</span><span className="hero-meta-sep">/</span><span>RESEARCH DEMO · NOT A DETECTOR</span></div>
        </div>
        <div className="hero-visual" aria-label="Abstract animated visualization of a voice signal"><div className="visual-orbit orbit-a" /><div className="visual-orbit orbit-b" /><div className="visual-label visual-label-top"><span>VOICE EMBEDDING</span><i>01</i></div><div className="visual-caption"><span className="caption-line" /><div><strong>Signal integrity</strong><small>Representation across conditions</small></div></div><ClientOnly fallback={<div className="constellation-fallback" />}><Suspense fallback={<div className="constellation-fallback" />}><SignalConstellation /></Suspense></ClientOnly><div className="visual-crosshair crosshair-one" /><div className="visual-crosshair crosshair-two" /></div>
        <div className="hero-scroll-cue"><span /> SCROLL TO EXPLORE</div>
      </section>

      <div className="signal-ribbon" aria-label="Audio degradation types explored in the demo"><span>NOISE</span><i>✳</i><span>REVERBERATION</span><i>✳</i><span>CODEC COMPRESSION</span><i>✳</i><span>BANDWIDTH LOSS</span><i>✳</i><span>NOISE</span></div>

      <AudioWorkbench />

      <section className="research-section" id="method">
        <div className="research-intro"><div className="eyebrow"><span className="eyebrow-line" /> THE RESEARCH QUESTION</div><h2>Can a model recognize<br />the voice beneath the noise?</h2><p>A synthetic voice may sound obvious in a clean recording, then blend in after compression or room echo. The challenge is to preserve the cues that matter—without mistaking poor audio quality for a sign of fakery.</p></div>
        <div className="research-cards">
          <article className="research-card"><span className="card-index">01 / CLASSIFY</span><div className="card-symbol"><Activity size={19} /></div><h3>Distinguish the source</h3><p>Learn to separate genuine and synthetic speech, regardless of how polished or degraded the recording sounds.</p></article>
          <article className="research-card featured-card"><span className="card-index">02 / STAY CONSISTENT</span><div className="card-symbol"><Waves size={19} /></div><h3>Hold on to the signal</h3><p>Encourage clean and degraded versions of the same recording to retain compatible deepfake-related representations.</p></article>
          <article className="research-card"><span className="card-index">03 / GENERALIZE</span><div className="card-symbol"><Radio size={19} /></div><h3>Meet real conditions</h3><p>Train across varied distortion types and severities so a model is less dependent on studio-quality audio.</p></article>
        </div>
        <div className="research-note"><CircleHelp size={15} /><p><strong>A research direction, not a result.</strong> The framework shown here is a proposed idea. This demo transforms audio; it does not contain a trained deepfake detector or reproduce experimental results.</p></div>
      </section>

      <section className="closing-band" id="about"><div className="closing-icon"><AudioWaveform size={20} /></div><div><span className="eyebrow">VOICE INTEGRITY LAB · INTERACTIVE PROTOTYPE</span><h2>Listen closely. Question carefully.</h2></div><a href="#playground" className="button button-outline">Back to the workbench <span>↑</span></a></section>

      <footer className="footer"><a className="brand-lockup footer-brand" href="#top"><span className="brand-mark"><AudioWaveform size={16} /></span><span>VOICE<span className="brand-light">/</span>INTEGRITY<span className="brand-lab">LAB</span></span></a><span>AN EXPLORATION OF ROBUST SPEECH AUTHENTICITY RESEARCH</span><span>2025 — RESEARCH PROTOTYPE</span></footer>
    </main>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Voice Integrity Lab — Robust Speech Research" },
      { name: "description", content: "Explore audio degradation and the research ideas behind robust speech deepfake detection in an interactive, local-first audio workbench." },
      { property: "og:title", content: "Voice Integrity Lab — Robust Speech Research" },
      { property: "og:description", content: "An interactive research demo for exploring real-world audio distortions and robust speech authenticity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});