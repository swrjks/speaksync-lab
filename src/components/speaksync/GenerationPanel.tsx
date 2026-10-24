import { useMemo, useRef, useState } from "react";
import { Copy, Download, Eraser, Loader2, Play, Sparkles, Square } from "lucide-react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { SectionTitle } from "@/components/speaksync/primitives";
import { STATIC_DEMO, useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const LANGUAGES: [string, string][] = [
  ["en", "English"], ["hi", "Hindi"], ["es", "Spanish"], ["fr", "French"], ["de", "German"],
  ["it", "Italian"], ["pt", "Portuguese"], ["ar", "Arabic"], ["ja", "Japanese"], ["ko", "Korean"],
];

const fieldCls =
  "w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm outline-none focus-visible:border-primary";
const btnCls =
  "rounded-md border border-border px-3 py-2 text-xs uppercase tracking-[0.12em] transition-colors hover:bg-accent disabled:opacity-40";

function StaticOutput() {
  const { settings, clone, voiceId } = useSession();
  return (
    <section className="rounded-lg border border-border bg-panel shadow-sm">
      <SectionTitle
        title="Voice Generation"
        subtitle="Text → Cloned Speech · stored output"
        className="border-b border-border px-4 pt-4"
      />
      <div className="space-y-4 p-4">
        <div>
          <span className="label-xs">Text spoken by the cloned voice</span>
          <p className="mt-1 rounded-md border border-border bg-background px-3 py-2 text-sm leading-relaxed">
            {settings.text || "Choose a voice to see the text its stored output speaks."}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-background px-3 py-3">
          <div className="flex items-baseline justify-between">
            <span className="label-xs">Generated Output</span>
            <span className="label-xs tabular-nums">
              {clone.analysis ? `${clone.analysis.stats.duration.toFixed(2)} s` : voiceId ? "Not added yet" : "—"}
            </span>
          </div>
          {clone.url ? <audio src={clone.url} controls className="mt-3 w-full" /> : null}
        </div>
      </div>
    </section>
  );
}

export function GenerationPanel() {
  if (STATIC_DEMO) return <StaticOutput />;
  return <LiveGenerationPanel />;
}

function LiveGenerationPanel() {
  const { settings, setSettings, reference, clone, generate, clearClone, online, health } = useSession();
  const engineLabel = health?.engines?.find((e) => e.id === settings.engine)?.label ?? "XTTS-v2";
  const needsLicense = settings.engine === "xtts";
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const bars = useMemo(() => {
    const w = clone.analysis?.waveform ?? [];
    if (!w.length) return null;
    return Array.from({ length: 96 }, (_, i) => {
      const seg = w.slice(Math.floor((i * w.length) / 96), Math.floor(((i + 1) * w.length) / 96) + 1);
      return Math.max(4, Math.max(...seg.map((p) => Math.abs(p.v ?? 0))) * 100);
    });
  }, [clone.analysis]);

  const ready =
    online && !!reference.url && !reference.busy && !!settings.text.trim() && settings.consent &&
    (settings.license || !needsLicense) && !clone.busy;
  const hint = !online
    ? "Backend offline — start run_backend.bat"
    : !reference.url
      ? "Upload or record a reference voice first"
      : !settings.text.trim()
        ? "Enter some text"
        : !settings.consent || (needsLicense && !settings.license)
          ? "Tick the confirmations below"
          : "";

  const secondary = [
    { label: "Clear", icon: Eraser, action: () => { setSettings({ text: "" }); clearClone(); } },
    {
      label: "Copy", icon: Copy,
      action: () => { void navigator.clipboard?.writeText(settings.text); toast("Text copied"); },
    },
    { label: "Play", icon: Play, action: () => void audio.current?.play() },
    {
      label: "Stop", icon: Square,
      action: () => { audio.current?.pause(); if (audio.current) audio.current.currentTime = 0; },
    },
  ];

  return (
    <section className="rounded-lg border border-border bg-panel shadow-sm">
      <SectionTitle
        title="Voice Generation"
        subtitle={`Text → Cloned Speech · ${engineLabel}`}
        className="border-b border-border px-4 pt-4"
      />
      <div className="space-y-4 p-4">
        <div className="grid items-stretch gap-4 md:grid-cols-[1fr_260px]">
          <Textarea
            value={settings.text}
            onChange={(e) => setSettings({ text: e.target.value })}
            maxLength={1500}
            placeholder="Enter text that should be spoken by the cloned voice..."
            className="min-h-[150px] resize-none rounded-md border-border bg-background font-sans text-sm focus-visible:ring-0 md:h-full"
          />

          <div className="flex flex-col gap-2">
            <button
              onClick={() => void generate()}
              disabled={!ready}
              title={hint}
              className="rounded-md bg-primary px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {clone.busy ? <Loader2 className="mr-1.5 inline size-3 animate-spin" /> : <Sparkles className="mr-1.5 inline size-3" />}
              {clone.busy ? "Working…" : "Generate Voice"}
            </button>
            <div className="grid grid-cols-2 gap-2">
              {secondary.map(({ label, icon: Icon, action }) => (
                <button
                  key={label}
                  onClick={action}
                  disabled={(label === "Play" || label === "Stop") && !clone.url}
                  className={btnCls}
                >
                  <Icon className="mr-1.5 inline size-3" />
                  {label}
                </button>
              ))}
            </div>
            {clone.url ? (
              <a href={clone.url} download="speaksync-clone.wav" className={cn(btnCls, "text-center")}>
                <Download className="mr-1.5 inline size-3" />
                Download Audio
              </a>
            ) : null}
            {hint && !clone.busy ? <span className="label-xs">{hint}</span> : null}
            {clone.error ? <p className="text-xs text-destructive">{clone.error}</p> : null}
            {clone.stage ? <p className="label-xs">{clone.stage}</p> : null}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="label-xs">Language</span>
            <select
              className={fieldCls}
              value={settings.language}
              onChange={(e) => setSettings({ language: e.target.value })}
            >
              {LANGUAGES.map(([k, n]) => (
                <option key={k} value={k}>{n}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="label-xs">Temperature · {settings.temperature.toFixed(2)}</span>
            <input
              type="range" min={0.3} max={1} step={0.05} value={settings.temperature}
              onChange={(e) => setSettings({ temperature: parseFloat(e.target.value) })}
              className="mt-2 w-full"
            />
          </label>
          <label className="block">
            <span className="label-xs">Seed</span>
            <input
              type="number" min={0} className={fieldCls} value={settings.seed}
              onChange={(e) => setSettings({ seed: Math.max(0, parseInt(e.target.value || "0", 10)) })}
            />
          </label>
        </div>

        <div className="space-y-1.5 text-xs">
          <label className="flex items-start gap-2">
            <input type="checkbox" checked={settings.consent} onChange={(e) => setSettings({ consent: e.target.checked })} className="mt-0.5" />
            This is my own voice, or I have the speaker's permission to clone it.
          </label>
          {needsLicense ? (
            <label className="flex items-start gap-2">
              <input type="checkbox" checked={settings.license} onChange={(e) => setSettings({ license: e.target.checked })} className="mt-0.5" />
              I accept the XTTS-v2 Coqui Public Model License (non-commercial use only).
            </label>
          ) : null}
          <label className="flex items-start gap-2">
            <input type="checkbox" checked={settings.sameText} onChange={(e) => setSettings({ sameText: e.target.checked })} className="mt-0.5" />
            The text above is the transcript of the reference recording (adds a frame-by-frame comparison with the original).
          </label>
        </div>

        <div className="rounded-lg border border-border bg-background px-3 py-3">
          <div className="flex items-baseline justify-between">
            <span className="label-xs">Generated Output</span>
            <span className="label-xs tabular-nums">
              {clone.analysis
                ? `${clone.analysis.stats.duration.toFixed(2)} s · 24 kHz · WAV`
                : clone.busy ? "Working…" : "Awaiting synthesis"}
            </span>
          </div>
          <div className="mt-2 flex h-14 items-end gap-[2px]">
            {(bars ?? Array.from({ length: 96 }, () => 8)).map((h, i) => (
              <span
                key={i}
                className={cn("flex-1 rounded-sm bg-bronze transition-all duration-500", bars ? (playing ? "opacity-90" : "opacity-60") : "opacity-20")}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <audio
            ref={audio}
            src={clone.url || undefined}
            controls
            className={cn("mt-3 w-full", !clone.url && "hidden")}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
          />
        </div>
      </div>
    </section>
  );
}
