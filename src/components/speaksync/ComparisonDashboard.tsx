import { CircularMatch, SimilarityRadar } from "@/components/speaksync/charts";
import { ScoreBar } from "@/components/speaksync/primitives";
import { STATIC_DEMO, useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export function ComparisonDashboard() {
  const { clone } = useSession();
  const c = clone.comparison;
  const cal = c?.calibration;
  const al = c?.aligned;
  return (
    <section className="rounded-lg border border-border bg-panel shadow-sm">
      <header className="flex items-baseline justify-between border-b border-border px-4 py-3">
        <h2 className="font-display text-xl font-semibold uppercase tracking-[0.1em]">
          Comparison · Original vs Clone
        </h2>
        <span className="label-xs">Acoustic Feature Delta Report</span>
      </header>

      {!c || !cal ? (
        <p className="label-xs px-4 py-12 text-center">
          {clone.busy
            ? clone.stage || "Working…"
            : c
              ? "The clone server is running an older version and did not send the new comparison data. Close its window and start app\run_backend.bat again, then generate once more."
              : STATIC_DEMO
                ? "Choose a voice with a stored cloned output to see how it compares with the original"
                : "Generate a clone to see how it compares with the original voice"}
        </p>
      ) : (
        <>
          <div className="grid gap-0 lg:grid-cols-[1fr_300px_1fr]">
            <div className="h-[340px] border-border p-3 lg:border-r">
              <SimilarityRadar data={c.radar} />
            </div>

            <div className="flex flex-col items-center justify-center gap-3 border-border p-4 lg:border-r">
              <CircularMatch value={c.speaker_meter} />
              <p className="label-xs text-center">
                {cal.relative_pct !== null ? "Speaker similarity vs the speaker's own voice" : "Speaker similarity · ECAPA cosine × 100"}
              </p>
              {cal.accepted !== null ? (
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium",
                    cal.accepted ? "bg-olive/20 text-foreground" : "bg-destructive/15 text-destructive",
                  )}
                >
                  {cal.accepted ? "Same speaker · accepted" : "Different speaker · rejected"}
                </span>
              ) : null}
              <div className="w-full space-y-0.5 text-xs">
                <Row k="Clone vs reference" v={cal.clone_cosine.toFixed(3)} />
                <Row k={cal.real_source === "second" ? "Real vs real (2nd recording)" : "Real vs real (halves of ref.)"} v={cal.real_cosine.toFixed(3)} />
                {cal.clone_vs_second !== null ? <Row k="Clone vs 2nd recording" v={cal.clone_vs_second.toFixed(3)} /> : null}
                {cal.threshold !== null ? <Row k="Accept threshold (real-speech EER)" v={cal.threshold.toFixed(3)} /> : null}
              </div>
              {cal.real_source === "halves" ? (
                <p className="text-center text-[0.68rem] leading-snug text-muted-foreground">
                  No second recording added: the baseline comes from two halves of the reference (same session, so the
                  percentage is conservative). Add a second recording for a fairer number.
                </p>
              ) : null}
              {cal.real_source === "second" && cal.relative_pct === null ? (
                <p className="text-center text-[0.68rem] leading-snug text-destructive">
                  The second recording does not match the reference speaker (real-vs-real cosine is very low), so no
                  percentage can be given. Check that it is the same person.
                </p>
              ) : null}
              <div className="flex gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-[3px] w-4 rounded bg-chart-1" /> Original
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-[3px] w-4 rounded bg-bronze" /> Clone
                </span>
              </div>
            </div>

            <div className="max-h-[340px] overflow-y-auto">
              {c.scores.map((s) => (
                <ScoreBar
                  key={s.key}
                  label={s.label}
                  value={s.value}
                  detail={s.detail}
                  tone={s.value >= 80 ? "olive" : s.value >= 50 ? "ink" : "bronze"}
                />
              ))}
            </div>
          </div>

          {al ? (
            <div className="border-t border-border px-4 py-3">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.16em]">
                  Frame-by-frame vs the original
                </h3>
                <span className="label-xs">DTW-aligned · same words · lower is better · app scale, not comparable with other papers</span>
              </div>
              <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Metric label="Mel spectrogram error" value={`${al.mel_mae_db.toFixed(2)} dB`} />
                <Metric label="MFCC distortion (MCD-style)" value={`${al.mcd_db.toFixed(2)} dB`} />
                <Metric
                  label="Pitch error (F0 RMSE)"
                  value={al.f0_rmse_hz !== null ? `${al.f0_rmse_hz} Hz · ${al.f0_rmse_st} st` : "—"}
                />
                <Metric label="Speaking-rate ratio" value={`${al.duration_ratio.toFixed(2)}×`} />
              </div>
              {al.duration_ratio < 0.6 || al.duration_ratio > 1.6 ? (
                <p className="mt-2 text-xs text-destructive">
                  The clone is much longer or shorter than the reference, so the text probably is not its transcript;
                  these numbers are not reliable.
                </p>
              ) : null}
            </div>
          ) : null}

          <details className="border-t border-border px-4 py-3 text-xs">
            <summary className="label-xs cursor-pointer">How these scores are computed</summary>
            <p className="mt-2 text-muted-foreground">
              Each score is measured from the audio; the formula is listed below. A raw ECAPA cosine is not a
              percentage, so speaker similarity is divided by the same speaker's real-vs-real cosine. Without the
              &quot;transcript&quot; tick the clone says different words, so features are compared as long-term
              statistics; with it, the two signals are aligned frame by frame (DTW) and compared directly.
            </p>
            <ul className="mt-2 space-y-1">
              {c.scores.map((s) => (
                <li key={s.key}>
                  <span className="font-medium">{s.label}:</span> {s.how}
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 py-1 last:border-b-0">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-display font-medium tabular-nums">{v}</span>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-background px-3 py-2">
      <div className="label-xs">{label}</div>
      <div className="mt-1 font-display text-lg font-semibold tabular-nums">{value}</div>
    </div>
  );
}
