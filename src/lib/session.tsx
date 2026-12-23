import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Analysis, Comparison, Health } from "@/lib/acoustic-data";

// One reference voice ("profile") lives on the backend under this key; uploading a new reference replaces it.
const PROFILE = "lab";

// Static demo (deployed build): no backend; the numbers were baked once from the stored samples in public/demo/.
export const STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === "1";
export type DemoVoice = { id: string; name: string; has_output: boolean };

type Settings = {
  text: string;
  language: string;
  temperature: number;
  seed: number;
  consent: boolean;
  license: boolean;
  sameText: boolean;
  engine: string;
};

type Reference = { url: string; name: string; analysis: Analysis | null; busy: boolean; error: string };
type Holdout = { name: string; seconds: number | null; busy: boolean; error: string };
type Clone = {
  url: string;
  analysis: Analysis | null;
  comparison: Comparison | null;
  busy: boolean;
  stage: string;
  error: string;
  elapsed: number | null;
  device: string | null;
  engine: string;
};

type Session = {
  online: boolean;
  health: Health | null;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  reference: Reference;
  clone: Clone;
  setReference: (file: File) => Promise<void>;
  holdout: Holdout;
  setHoldout: (file: File) => Promise<void>;
  clearHoldout: () => Promise<void>;
  generate: () => Promise<void>;
  clearClone: () => void;
  voices: DemoVoice[];
  voiceId: string;
  setVoice: (id: string) => Promise<void>;
  tab: string;
  setTab: (t: string) => void;
};

const Ctx = createContext<Session | null>(null);

export const useSession = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSession must be used inside <SessionProvider>");
  return s;
};

const emptyHoldout: Holdout = { name: "", seconds: null, busy: false, error: "" };
const emptyRef: Reference = { url: "", name: "", analysis: null, busy: false, error: "" };
const emptyClone: Clone = {
  url: "", analysis: null, comparison: null, busy: false, stage: "", error: "", elapsed: null, device: null,
  engine: "xtts",
};

async function detail(r: Response): Promise<string> {
  const e = await r.json().catch(() => ({}));
  return typeof e.detail === "string" ? e.detail : `Server error ${r.status}`;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [health, setHealth] = useState<Health | null>(null);
  const [online, setOnline] = useState(false);
  const [settings, setSettingsState] = useState<Settings>({
    text: "", language: "en", temperature: 0.65, seed: 42, consent: false, license: false, sameText: false, engine: "xtts",
  });
  const [reference, setRef] = useState<Reference>(emptyRef);
  const [clone, setClone] = useState<Clone>(emptyClone);
  const [holdout, setHold] = useState<Holdout>(emptyHoldout);
  const [voices, setVoices] = useState<DemoVoice[]>([]);
  const [voiceId, setVoiceId] = useState("");
  const [tab, setTab] = useState("Dashboard");
  const refUrl = useRef("");
  const cloneUrl = useRef("");

  const poll = useCallback(async () => {
    if (STATIC_DEMO) return;
    try {
      const r = await fetch("/api/health");
      if (!r.ok) throw new Error();
      setHealth(await r.json());
      setOnline(true);
    } catch {
      setOnline(false);
    }
  }, []);

  useEffect(() => {
    if (STATIC_DEMO) {
      setOnline(true);
      fetch("/demo/index.json").then((r) => r.json()).then(setVoices).catch(() => undefined);
      return;
    }
    void poll();
    const id = setInterval(poll, 4000);
    return () => clearInterval(id);
  }, [poll]);

  const setSettings = useCallback((p: Partial<Settings>) => setSettingsState((s) => ({ ...s, ...p })), []);

  const clearClone = useCallback(() => {
    if (cloneUrl.current) URL.revokeObjectURL(cloneUrl.current);
    cloneUrl.current = "";
    setClone(emptyClone);
  }, []);

  const setReference = useCallback(async (file: File) => {
    if (refUrl.current) URL.revokeObjectURL(refUrl.current);
    refUrl.current = URL.createObjectURL(file);
    clearClone();
    setHold(emptyHoldout); // the server drops the second recording when the reference is replaced
    setRef({ url: refUrl.current, name: file.name, analysis: null, busy: true, error: "" });
    try {
      const up = new FormData();
      up.append("file", file, file.name);
      const an = new FormData();
      an.append("file", file, file.name);
      const q = new URLSearchParams({ name: "Reference", replace: "true" });
      const [u, a] = await Promise.all([
        fetch(`/api/profiles/${PROFILE}/samples?${q}`, { method: "POST", body: up }),
        fetch("/api/analyze", { method: "POST", body: an }),
      ]);
      if (!u.ok) throw new Error(await detail(u));
      if (!a.ok) throw new Error(await detail(a));
      const analysis: Analysis = await a.json();
      setRef((r) => ({ ...r, analysis, busy: false }));
    } catch (e) {
      setRef((r) => ({
        ...r, busy: false,
        error: e instanceof TypeError ? "Cannot reach the clone server (port 8000)." : String((e as Error).message),
      }));
    }
  }, [clearClone]);

  const setHoldout = useCallback(async (file: File) => {
    setHold({ name: file.name, seconds: null, busy: true, error: "" });
    try {
      const f = new FormData();
      f.append("file", file, file.name);
      const r = await fetch(`/api/profiles/${PROFILE}/holdout`, { method: "POST", body: f });
      if (!r.ok) throw new Error(await detail(r));
      const j = await r.json();
      setHold({ name: file.name, seconds: j.seconds, busy: false, error: "" });
    } catch (e) {
      setHold({
        name: "", seconds: null, busy: false,
        error: e instanceof TypeError ? "Cannot reach the clone server (port 8000)." : String((e as Error).message),
      });
    }
  }, []);

  const clearHoldout = useCallback(async () => {
    setHold(emptyHoldout);
    await fetch(`/api/profiles/${PROFILE}/holdout`, { method: "DELETE" }).catch(() => undefined);
  }, []);

  const generate = useCallback(async () => {
    setClone((c) => ({ ...c, busy: true, error: "", stage: "Generating speech (the first run of a model loads it, ~1-2 min)…" }));
    try {
      const r = await fetch("/api/clone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: PROFILE, text: settings.text, language: settings.language, temperature: settings.temperature,
          seed: settings.seed, consent: settings.consent, accept_license: settings.license, engine: settings.engine,
        }),
      });
      if (!r.ok) throw new Error(await detail(r));
      const blob = await r.blob();
      const elapsed = parseFloat(r.headers.get("X-Elapsed") ?? "");
      const device = r.headers.get("X-Device");
      const engine = r.headers.get("X-Engine") ?? settings.engine;
      if (cloneUrl.current) URL.revokeObjectURL(cloneUrl.current);
      cloneUrl.current = URL.createObjectURL(blob);
      setClone({
        url: cloneUrl.current, analysis: null, comparison: null, busy: true, error: "",
        stage: "Analysing and comparing…", elapsed: Number.isFinite(elapsed) ? elapsed : null, device, engine,
      });

      const form = new FormData();
      form.append("clone", blob, "clone.wav");
      form.append("profile", PROFILE);
      form.append("text", settings.text);
      form.append("language", settings.language);
      form.append("same_text", String(settings.sameText));
      const c = await fetch("/api/compare", { method: "POST", body: form });
      if (!c.ok) throw new Error(await detail(c));
      const comparison: Comparison = await c.json();
      setClone((s) => ({ ...s, comparison, analysis: comparison.clone, busy: false, stage: "" }));
      setRef((s) => ({ ...s, analysis: comparison.reference }));
      void poll();
    } catch (e) {
      setClone((s) => ({
        ...s, busy: false, stage: "",
        error: e instanceof TypeError ? "Cannot reach the clone server (port 8000)." : String((e as Error).message),
      }));
    }
  }, [settings, poll]);

  // Static demo: choosing a voice just loads its stored numbers and audio; nothing is computed.
  const setVoice = useCallback(async (id: string) => {
    setVoiceId(id);
    if (!id) {
      setRef(emptyRef);
      setClone(emptyClone);
      setSettingsState((s) => ({ ...s, text: "" }));
      return;
    }
    setRef({ ...emptyRef, busy: true });
    try {
      const d = await (await fetch(`/demo/${id}/data.json`)).json();
      setRef({ url: `/demo/${id}/${d.input_audio}`, name: d.input_file, analysis: d.reference, busy: false, error: "" });
      setClone({
        ...emptyClone, url: d.output_audio ? `/demo/${id}/${d.output_audio}` : "", analysis: d.clone,
        comparison: d.comparison, engine: "xtts",
      });
      setSettingsState((s) => ({ ...s, text: d.text }));
    } catch {
      setRef({ ...emptyRef, error: "Could not load the stored data for this voice." });
    }
  }, []);

  const value = useMemo<Session>(
    () => ({
      online, health, settings, setSettings, reference, clone, setReference, holdout, setHoldout, clearHoldout,
      generate, clearClone, voices, voiceId, setVoice, tab, setTab,
    }),
    [online, health, settings, setSettings, reference, clone, setReference, holdout, setHoldout, clearHoldout,
      generate, clearClone, voices, voiceId, setVoice, tab],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
