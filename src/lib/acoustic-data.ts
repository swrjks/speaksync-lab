// Types for the real acoustic analysis returned by the SpeakSync backend (/api/analyze, /api/compare).
// (This file used to generate synthetic demo data; every value shown in the UI now comes from actual audio.)

export type Point = { t: number; v: number | null };

export type Stats = {
  duration: number;
  rms_db: number;
  centroid_hz: number;
  f0_median: number | null;
  f0_p5: number | null;
  f0_p95: number | null;
  f0_spread_st: number | null;
  voiced_pct: number;
  hnr_db: number | null;
  formants: number[] | null;
};

export type Analysis = {
  stats: Stats;
  waveform: Point[];
  spectrum: Point[];
  mel: number[][];
  mfcc: number[][];
  pitch: Point[];
  energy: Point[];
  zcr: Point[];
  hnr: Point[];
  formants: { name: string; v: number }[];
  chroma: { t: string; key: string; v: number }[];
};

export type Score = { key: string; label: string; value: number; detail: string; how: string };

export type Calibration = {
  clone_cosine: number;
  real_cosine: number;
  real_source: "second" | "halves";
  relative_pct: number | null;
  clone_vs_second: number | null;
  threshold: number | null;
  accepted: boolean | null;
};

export type Aligned = {
  mcd_db: number;
  mel_mae_db: number;
  f0_rmse_hz: number | null;
  f0_rmse_st: number | null;
  voiced_pairs: number;
  duration_ratio: number;
};

export type Comparison = {
  scores: Score[];
  radar: { axis: string; original: number; clone: number }[];
  speaker_cosine: number;
  speaker_meter: number;
  calibration: Calibration;
  aligned: Aligned | null;
  cer: number | null;
  reference: Analysis;
  clone: Analysis;
};

export type Engine = { id: string; label: string; available: boolean; note: string };

export type Health = {
  ok: boolean;
  model_loaded: boolean;
  device: string | null;
  model: string;
  sample_rate: number;
  engines?: Engine[];
  gpu: { name: string; vram_total_mb: number; vram_used_mb: number } | null;
  last: { seconds: number; audio_seconds: number; language: string; reference_seconds: number } | null;
};
