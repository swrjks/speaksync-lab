import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FileAudio, Loader2, Mic, Pause, Play, Square, Upload } from "lucide-react";
import {
  BarFeatureChart,
  Heatmap,
  LineFeatureChart,
  WaveformChart,
} from "@/components/speaksync/charts";
import { GraphPanel, ScoreBar, SectionTitle, StatRow } from "@/components/speaksync/primitives";
import type { Analysis } from "@/lib/acoustic-data";
import { STATIC_DEMO, useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

type Variant = "original" | "clone";

const mmss = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(2).padStart(5, "0")}`;

function AudioStrip({ url, analysis }: { url: string; analysis: Analysis | null }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const bars = useMemo(() => {
    const w = analysis?.waveform ?? [];
    if (!w.length) return Array.from({ length: 90 }, () => 0.08);
    return Array.from({ length: 90 }, (_, i) => {
      const seg = w.slice(
        Math.floor((i * w.length) / 90),
        Math.floor(((i + 1) * w.length) / 90) + 1,
      );
      return Math.max(0.06, Math.max(...seg.map((p) => Math.abs(p.v ?? 0))));
    });
  }, [analysis]);
  const dur = analysis?.stats.duration ?? 0;
  useEffect(() => {
    setPlaying(false);
    setPos(0);
  }, [url]);

  return (
    <div className="rounded-lg border border-border bg-panel shadow-sm">
      <div className="flex items-center gap-3 px-3 py-2">
        <button
          disabled={!url}
          onClick={() => {
            const a = audio.current;
            if (!a) return;
            if (a.paused) void a.play();
            else a.pause();
          }}
          aria-label={playing ? "Pause" : "Play"}
          className="grid size-8 shrink-0 place-items-center rounded-full border border-border transition-colors hover:bg-accent disabled:opacity-40"
        >
          {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        </button>
        <div
          className="flex h-9 min-w-0 flex-1 cursor-pointer items-end gap-[2px]"
          onClick={(e) => {
            const a = audio.current;
            if (!a || !dur) return;
            const r = e.currentTarget.getBoundingClientRect();
            a.currentTime = ((e.clientX - r.left) / r.width) * dur;
          }}
        >
          {bars.map((h, i) => (
            <span
              key={i}
              className={cn(
                "flex-1 rounded-sm bg-chart-1 transition-opacity",
                !url ? "opacity-15" : dur && i / 90 <= pos / dur ? "opacity-90" : "opacity-40",
              )}
              style={{ height: `${h * 100}%` }}
            />
          ))}
        </div>
        <span className="label-xs shrink-0 tabular-nums">
          {url ? `${mmss(pos)} / ${mmss(dur)}` : "No audio"}
        </span>
        <audio
          ref={audio}
          src={url || undefined}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setPos(e.currentTarget.currentTime)}
        />
      </div>
    </div>
  );
}

function UploadArea() {
  const { setReference, reference } = useSession();
  const [over, setOver] = useState(false);
  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  const startRec = async () => {
    setMicError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const type = mr.mimeType || "audio/webm";
        const ext = type.includes("ogg") ? "ogg" : type.includes("mp4") ? "m4a" : "webm";
        void setReference(new File(chunks.current, `recording.${ext}`, { type }));
      };
      mr.start();
      rec.current = mr;
      setRecording(true);
    } catch {
      setMicError("Microphone unavailable or permission denied.");
    }
  };
  const stopRec = () => {
    rec.current?.stop();
    setRecording(false);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files?.[0];
        if (f) void setReference(f);
      }}
      className={cn(
        "rounded-lg border border-dashed border-border px-4 py-6 text-center transition-colors",
        over ? "bg-accent" : "bg-panel",
      )}
    >
      <Upload className="mx-auto size-5 text-muted-foreground" />
      <p className="mt-2 font-display text-sm uppercase tracking-[0.14em]">
        Drag and drop reference sample
      </p>
      <div className="mt-3 flex justify-center gap-2">
        <label className="cursor-pointer rounded-md border border-border px-3 py-1.5 text-xs uppercase tracking-[0.12em] transition-colors hover:bg-accent">
          <FileAudio className="mr-1.5 inline size-3" />
          Browse Files
          <input
            type="file"
            accept=".wav,.mp3,.flac,.m4a,.ogg,.webm,audio/*"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void setReference(f);
              e.target.value = "";
            }}
          />
        </label>
        <button
          onClick={recording ? stopRec : startRec}
          className={cn(
            "rounded-md border border-border px-3 py-1.5 text-xs uppercase tracking-[0.12em] transition-colors hover:bg-accent",
            recording && "bg-destructive text-destructive-foreground hover:bg-destructive",
          )}
        >
          {recording ? (
            <Square className="mr-1.5 inline size-3" />
          ) : (
            <Mic className="mr-1.5 inline size-3" />
          )}
          {recording ? "Stop Recording" : "Record Audio"}
        </button>
      </div>
      <p className="label-xs mt-3">
        {reference.busy ? (
          <>
            <Loader2 className="mr-1 inline size-3 animate-spin" />
            Uploading and analysing…
          </>
        ) : (
          "Accepted · wav · mp3 · flac · m4a · ogg · webm — 15–30 s of clean speech works best"
        )}
      </p>
      {micError || reference.error ? (
        <p className="mt-2 text-xs text-destructive">{micError || reference.error}</p>
      ) : null}
    </div>
  );
}

function HoldoutArea() {
  const { reference, holdout, setHoldout, clearHoldout } = useSession();
  return (
    <div className="rounded-lg border border-border bg-panel px-3 py-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em]">
            Second recording <span className="label-xs ml-1">optional</span>
          </p>
          <p className="label-xs mt-0.5 normal-case tracking-normal">
            {holdout.busy ? (
              <>
                <Loader2 className="mr-1 inline size-3 animate-spin" />
                Uploading…
              </>
            ) : holdout.seconds !== null ? (
              `${holdout.name} · ${holdout.seconds.toFixed(1)} s · not used for cloning`
            ) : (
              "Another real clip of the same speaker. Measures how close the speaker is to themselves, so the clone score can be read as a percentage."
            )}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <label
            className={cn(
              "cursor-pointer rounded-md border border-border px-3 py-1.5 text-xs uppercase tracking-[0.12em] transition-colors hover:bg-accent",
              !reference.url && "pointer-events-none opacity-40",
            )}
          >
            <FileAudio className="mr-1.5 inline size-3" />
            {holdout.seconds !== null ? "Replace" : "Add"}
            <input
              type="file"
              accept=".wav,.mp3,.flac,.m4a,.ogg,.webm,audio/*"
              className="sr-only"
              disabled={!reference.url || holdout.busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void setHoldout(f);
                e.target.value = "";
              }}
            />
          </label>
          {holdout.seconds !== null ? (
            <button
              onClick={() => void clearHoldout()}
              className="rounded-md border border-border px-3 py-1.5 text-xs uppercase tracking-[0.12em] transition-colors hover:bg-accent"
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {holdout.error ? <p className="mt-2 text-xs text-destructive">{holdout.error}</p> : null}
    </div>
  );
}

function VoicePicker() {
  const { voices, voiceId, setVoice, reference } = useSession();
  return (
    <div className="rounded-lg border border-border bg-panel px-3 py-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em]">
            Choose voice <span className="label-xs ml-1">stored sample</span>
          </p>
          <p className="label-xs mt-0.5 normal-case tracking-normal">
            {reference.busy
              ? "Loading…"
              : reference.name
                ? `${reference.name} · values and graphs below are stored, not computed live`
                : "Pick a speaker to show the stored analysis of their recording and of the cloned output."}
          </p>
        </div>
        <select
          value={voiceId}
          onChange={(e) => void setVoice(e.target.value)}
          aria-label="Choose voice"
          className="w-40 shrink-0 rounded-md border border-border bg-background px-2 py-1.5 text-xs outline-none focus-visible:border-primary"
        >
          <option value="">Select a voice…</option>
          {voices.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </div>
      {reference.error ? <p className="mt-2 text-xs text-destructive">{reference.error}</p> : null}
    </div>
  );
}

function StaticNote({ text }: { text: string }) {
  return (
    <div className="flex h-full flex-col justify-center rounded-lg border border-border bg-panel px-4 py-4 text-center shadow-sm">
      <p className="label-xs">{text}</p>
    </div>
  );
}

function EngineCard() {
  const { online, health, clone, settings, setSettings } = useSession();
  const engines = health?.engines ?? [{ id: "xtts", label: "XTTS-v2", available: true, note: "" }];
  const current = engines.find((e) => e.id === settings.engine);
  const last = health?.last;
  const rows: { label: string; value: string }[] = [
    { label: "Backend", value: online ? "Online" : "Offline" },
    { label: "Sampling rate", value: health ? `${health.sample_rate / 1000} kHz` : "—" },
    {
      label: "XTTS loaded",
      value: health ? (health.model_loaded ? "Yes" : "No (loads on first use)") : "—",
    },
    { label: "Last generation", value: last ? `${last.seconds.toFixed(1)} s` : "—" },
    {
      label: "Real-time factor",
      value: last && last.audio_seconds ? (last.seconds / last.audio_seconds).toFixed(2) : "—",
    },
  ];
  return (
    <div className="flex h-full flex-col justify-center rounded-lg border border-border bg-panel px-4 py-4 shadow-sm">
      <label className="block">
        <span className="flex items-center justify-between gap-3">
          <span className="label-xs">Voice model</span>
          <select
            value={settings.engine}
            onChange={(e) => setSettings({ engine: e.target.value })}
            disabled={clone.busy}
            className="w-40 rounded-md border border-border bg-background px-2 py-1 text-xs outline-none focus-visible:border-primary disabled:opacity-50"
          >
            {engines.map((e) => (
              <option key={e.id} value={e.id} disabled={!e.available}>
                {e.label}
                {e.available ? "" : " (not running)"}
              </option>
            ))}
          </select>
        </span>
        {current?.note ? (
          <span className="mt-1 block text-[0.68rem] leading-snug text-muted-foreground">
            {current.note}
          </span>
        ) : null}
      </label>
      <div className="mt-2 border-t border-border pt-1">
        {rows.map((r) => (
          <StatRow key={r.label} label={r.label} value={r.value} />
        ))}
      </div>
    </div>
  );
}

export function VoicePanel({ variant }: { variant: Variant }) {
  const { reference, clone, voiceId } = useSession();
  const a = variant === "original" ? reference.analysis : clone.analysis;
  const url = variant === "original" ? reference.url : clone.url;
  const cmp = variant === "clone" ? clone.comparison : null;

  const st = a?.stats;
  const rows: { label: string; value: string }[] = !st
    ? []
    : [
        { label: "Duration", value: `${st.duration.toFixed(2)} s` },
        { label: "Median F0", value: st.f0_median ? `${st.f0_median} Hz` : "—" },
        {
          label: "F0 range (5–95 %)",
          value: st.f0_p5 && st.f0_p95 ? `${st.f0_p5}–${st.f0_p95} Hz` : "—",
        },
        { label: "Voiced frames", value: `${st.voiced_pct} %` },
        { label: "Level (RMS)", value: `${st.rms_db} dBFS` },
        { label: "Spectral centroid", value: `${st.centroid_hz} Hz` },
        ...(variant === "clone" && cmp
          ? [
              {
                label: "Speaker similarity",
                value: `${cmp.speaker_cosine.toFixed(3)} (ECAPA cosine)`,
              },
            ]
          : []),
      ];

  const busy = variant === "original" ? reference.busy : clone.busy;
  return (
    <div className="flex flex-col gap-4 md:row-span-5 md:grid md:grid-rows-subgrid">
      <SectionTitle
        title={variant === "original" ? "Original Voice" : "Cloned Voice"}
        subtitle={variant === "original" ? "Upload Reference Sample" : "Synthesized Output"}
        className="border-b border-border"
      />

      {STATIC_DEMO ? (
        variant === "original" ? (
          <StaticNote text="Stored reference recording" />
        ) : (
          <StaticNote text="Stored cloned output · no model runs on this page" />
        )
      ) : variant === "original" ? (
        <UploadArea />
      ) : (
        <EngineCard />
      )}
      {variant === "original" ? STATIC_DEMO ? <VoicePicker /> : <HoldoutArea /> : <div className="hidden md:block" />}
      <AudioStrip url={url} analysis={a} />

      {!a ? (
        <div className="rounded-lg border border-border bg-panel px-4 py-10 text-center">
          <p className="label-xs">
            {busy
              ? variant === "clone" && clone.stage
                ? clone.stage
                : "Analysing…"
              : STATIC_DEMO
                ? variant === "original"
                  ? "Choose a voice to see its acoustic analysis"
                  : voiceId && !clone.url
                    ? "The cloned output for this voice has not been added yet"
                    : "Choose a voice to see the cloned output's analysis"
                : variant === "original"
                  ? "Upload or record a reference voice to see its acoustic analysis"
                  : "Generate speech to see the clone's acoustic analysis"}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-panel px-3 py-2 shadow-sm">
          {rows.map((m) => (
            <StatRow key={m.label} label={m.label} value={m.value} />
          ))}
        </div>
      )}
    </div>
  );
}

type Feature = {
  title: string;
  meta: string;
  score?: string[];
  render: (a: Analysis, v: Variant) => ReactNode;
};

const colorOf = (v: Variant) => (v === "clone" ? "var(--bronze)" : "var(--chart-1)");
const tintOf = (v: Variant) => (v === "clone" ? "olive" : "ink");

const FEATURES: Feature[] = [
  {
    title: "Mel Spectrogram",
    meta: "32 mel bands",
    render: (a, v) => <Heatmap matrix={a.mel} xLabel="Time" yLabel="Mel band" tint={tintOf(v)} />,
  },
  {
    title: "Waveform",
    meta: "Amplitude / Time (s)",
    render: (a) => <WaveformChart data={a.waveform} />,
  },
  {
    title: "Frequency Spectrum",
    meta: "Long-term average · dB",
    score: ["spectral"],
    render: (a, v) => <LineFeatureChart data={a.spectrum} color={colorOf(v)} fill />,
  },
  {
    title: "MFCC",
    meta: "13 coefficients",
    score: ["mfcc"],
    render: (a, v) => (
      <Heatmap matrix={a.mfcc} xLabel="Time" yLabel="Coefficient" tint={tintOf(v)} />
    ),
  },
  {
    title: "Pitch Contour",
    meta: "F0 · Hz · pYIN 65–500",
    score: ["pitch", "pitch_var"],
    render: (a, v) => <LineFeatureChart data={a.pitch} color={colorOf(v)} />,
  },
  {
    title: "Energy Curve",
    meta: "RMS / Time (relative)",
    render: (a, v) => <LineFeatureChart data={a.energy} color={colorOf(v)} fill />,
  },
  {
    title: "Formant Frequencies",
    meta: "F1 · F2 · F3 · approximate (LPC)",
    render: (a, v) =>
      a.formants.length ? (
        <BarFeatureChart data={a.formants} color={colorOf(v)} />
      ) : (
        <p className="label-xs grid h-full place-items-center">Not enough voiced frames</p>
      ),
  },
  {
    title: "Harmonic-to-Noise Ratio",
    meta: "dB · autocorrelation estimate",
    score: ["hnr"],
    render: (a, v) => <LineFeatureChart data={a.hnr} color={colorOf(v)} />,
  },
  {
    title: "Zero Crossing Rate",
    meta: "Rate / Frame",
    render: (a, v) => <LineFeatureChart data={a.zcr} color={colorOf(v)} fill />,
  },
  {
    title: "Chroma Features",
    meta: "12 pitch classes",
    score: ["chroma"],
    render: (a, v) => <BarFeatureChart data={a.chroma} color={colorOf(v)} />,
  },
];

/** Every feature is one row: the original on the left and the clone on the right, same height. */
export function FeatureComparison() {
  const { reference, clone } = useSession();
  const cmp = clone.comparison;
  if (!reference.analysis && !clone.analysis) return null;

  const cell = (f: Feature, v: Variant) => {
    const a = v === "original" ? reference.analysis : clone.analysis;
    const sc =
      v === "clone" && cmp
        ? f.score?.map((k) => cmp.scores.find((x) => x.key === k)).find(Boolean)
        : undefined;
    const footer = sc ? (
      <ScoreBar
        label={sc.label}
        value={sc.value}
        detail={sc.detail}
        tone={sc.value >= 80 ? "olive" : "bronze"}
      />
    ) : undefined;
    return (
      <GraphPanel
        title={`${f.title} · ${v === "original" ? "Original" : "Clone"}`}
        meta={f.meta}
        footer={footer}
      >
        {a ? (
          f.render(a, v)
        ) : (
          <p className="label-xs grid h-full place-items-center">
            {v === "original" ? "No reference yet" : STATIC_DEMO ? "No cloned output yet" : "Generate speech to see this"}
          </p>
        )}
      </GraphPanel>
    );
  };

  return (
    <section className="space-y-4">
      <SectionTitle
        title="Acoustic Features"
        subtitle="Original (left) vs Clone (right), row by row"
        className="border-b border-border"
      />
      {FEATURES.map((f) => (
        <div key={f.title} className="grid items-stretch gap-6 md:grid-cols-2">
          {cell(f, "original")}
          {cell(f, "clone")}
        </div>
      ))}
    </section>
  );
}
