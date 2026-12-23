import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { SectionTitle } from "@/components/speaksync/primitives";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

type Phrase = { id: string; label: string; text: Record<string, string> };
type Catalog = { languages: { id: string; name: string }[]; phrases: Phrase[] };

const fieldCls =
  "w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm outline-none focus-visible:border-primary";

type PlayerHandle = { snapshot: () => void };

// Audio player that survives a change of clip: after `snapshot()`, the next `src` resumes at the same relative position
// (and keeps playing if it was playing). Without a snapshot (e.g. another phrase) the new clip starts from the beginning.
const ClipPlayer = forwardRef<PlayerHandle, { src: string }>(function ClipPlayer({ src }, ref) {
  const el = useRef<HTMLAudioElement>(null);
  const resume = useRef<{ playing: boolean; fraction: number } | null>(null);
  useImperativeHandle(ref, () => ({
    snapshot() {
      const a = el.current;
      const ok = a && Number.isFinite(a.duration) && a.duration > 0;
      resume.current = ok ? { playing: !a.paused && !a.ended, fraction: a.currentTime / a.duration } : null;
    },
  }));
  useEffect(() => {
    const a = el.current;
    if (!a || !resume.current) return;
    const apply = () => {
      const r = resume.current;
      resume.current = null;
      if (!r) return;
      a.currentTime = Math.min(r.fraction, 0.999) * a.duration;
      if (r.playing) void a.play().catch(() => undefined);
    };
    a.addEventListener("loadedmetadata", apply, { once: true });
    return () => a.removeEventListener("loadedmetadata", apply);
  }, [src]);
  return <audio ref={el} src={src} controls preload="metadata" className="mt-3 w-full" />;
});

// Stored clips: every phrase was spoken once, offline, in each demo voice and each language (scripts/bake_translate.py).
export function TranslatePanel() {
  const { voices, voiceId, setTab } = useSession();
  const [cat, setCat] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [from, setFrom] = useState("en");
  const [to, setTo] = useState("hi");
  const [phraseId, setPhraseId] = useState("");

  useEffect(() => {
    fetch("/demo/translate.json").then((r) => r.json()).then((c: Catalog) => {
      setCat(c);
      setPhraseId(c.phrases[0]?.id ?? "");
    }).catch(() => setFailed(true));
  }, []);

  const voice = voices.find((v) => v.id === voiceId);
  const phrase = cat?.phrases.find((p) => p.id === phraseId);
  const clip = (lang: string) => `/demo/${voiceId}/translate/${phraseId}_${lang}.wav`;

  const players = [useRef<PlayerHandle>(null), useRef<PlayerHandle>(null)];
  const snap = () => players.forEach((p) => p.current?.snapshot());
  const changeFrom = (v: string) => { if (v !== from) snap(); setFrom(v); };
  const changeTo = (v: string) => { if (v !== to) snap(); setTo(v); };
  const swap = () => { if (from !== to) snap(); setFrom(to); setTo(from); };

  return (
    <section className="rounded-lg border border-border bg-panel shadow-sm">
      <SectionTitle
        title="Translate"
        subtitle="Same voice, another language · stored clips"
        className="border-b border-border px-4 pt-4"
      />
      <div className="space-y-4 p-4">
        {failed ? <p className="text-xs text-destructive">Could not load the translation clips.</p> : null}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2.5">
          <div>
            <span className="label-xs">Voice (selected in Voice Analysis)</span>
            <p className="font-display text-sm font-semibold">{voice ? voice.name : "No voice selected"}</p>
          </div>
          <button
            onClick={() => setTab("Dashboard")}
            className="rounded-md border border-border px-3 py-2 text-xs uppercase tracking-[0.12em] transition-colors hover:bg-accent"
          >
            {voice ? "Change voice" : "Choose a voice"}
          </button>
        </div>

        {cat && voice ? (
          <>
            <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
              <label className="block">
                <span className="label-xs">From</span>
                <select className={fieldCls} value={from} onChange={(e) => changeFrom(e.target.value)}>
                  {cat.languages.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </label>
              <button
                onClick={swap}
                aria-label="Swap languages"
                className="rounded-md border border-border px-3 py-1.5 transition-colors hover:bg-accent"
              >
                <ArrowRight className="size-4" />
              </button>
              <label className="block">
                <span className="label-xs">To</span>
                <select className={fieldCls} value={to} onChange={(e) => changeTo(e.target.value)}>
                  {cat.languages.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </label>
            </div>

            <div>
              <span className="label-xs">Phrase</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {cat.phrases.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPhraseId(p.id)}
                    className={cn(
                      "max-w-full rounded-md border px-3 py-2 text-left text-xs transition-colors",
                      p.id === phraseId ? "border-foreground bg-accent" : "border-border hover:bg-accent",
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {phrase ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[from, to].map((lang, i) => (
                  <div key={i} className="rounded-lg border border-border bg-background px-3 py-3">
                    <div className="flex items-baseline justify-between">
                      <span className="label-xs">{i === 0 ? "Original" : "Translated"} · {cat.languages.find((l) => l.id === lang)?.name}</span>
                      <span className="label-xs">{voice.name}'s voice</span>
                    </div>
                    <p className="mt-2 min-h-[4.5rem] text-sm leading-relaxed" lang={lang}>{phrase.text[lang]}</p>
                    <ClipPlayer ref={players[i]} src={clip(lang)} />
                  </div>
                ))}
              </div>
            ) : null}

            <p className="label-xs normal-case tracking-normal">
              Text translations were prepared in advance and every clip was generated offline with XTTS-v2 from the
              selected speaker's reference recording; this page only plays them. The speaker never recorded these languages.
            </p>
          </>
        ) : !voice ? (
          <p className="label-xs normal-case tracking-normal">
            Pick a voice under Voice Analysis (the Dashboard tab) first; the translation will be spoken in that voice.
          </p>
        ) : null}
      </div>
    </section>
  );
}
