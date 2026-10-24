import { Maximize2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function SectionTitle({
  title,
  subtitle,
  className,
}: {
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={cn("pb-3", className)}>
      <h2 className="font-display text-2xl font-semibold uppercase tracking-[0.08em]">
        {title}
      </h2>
      {subtitle ? <p className="label-xs mt-1">{subtitle}</p> : null}
    </div>
  );
}

export function GraphPanel({
  title,
  meta,
  children,
  footer,
}: {
  title: string;
  meta?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="fade-rise rounded-lg border border-border bg-panel shadow-sm">
      <header className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.16em]">
            {title}
          </h3>
          {meta ? <span className="label-xs">{meta}</span> : null}
        </div>
        <div className="flex items-center gap-1">
          <Dialog>
            <DialogTrigger
              aria-label={`Expand ${title}`}
              className="border border-transparent p-1 text-muted-foreground transition-colors hover:border-border hover:text-foreground"
            >
              <Maximize2 className="size-3.5" />
            </DialogTrigger>
            <DialogContent className="max-w-4xl border-border bg-panel">
              <DialogHeader>
                <DialogTitle className="font-display uppercase tracking-[0.16em]">
                  {title}
                </DialogTitle>
              </DialogHeader>
              <div className="h-[440px]">{children}</div>
            </DialogContent>
          </Dialog>
        </div>
      </header>
      <div className="h-[150px] px-2 py-2">{children}</div>
      {footer ? <div className="border-t border-border">{footer}</div> : null}
    </section>
  );
}

export function ScoreBar({
  label,
  value,
  tone = "ink",
  detail,
}: {
  label: string;
  value: number;
  tone?: "ink" | "olive" | "bronze";
  detail?: string;
}) {
  const bar =
    tone === "olive" ? "bg-olive" : tone === "bronze" ? "bg-bronze" : "bg-primary";
  return (
    <div className="px-3 py-2">
      <div className="flex items-baseline justify-between">
        <span className="label-xs">{label}</span>
        <span className="font-display text-sm font-semibold tabular-nums">
          {value.toFixed(1)}%
        </span>
      </div>
      {detail ? <div className="label-xs mt-0.5 normal-case tracking-normal">{detail}</div> : null}
      <div className="mt-1.5 h-[3px] w-full bg-accent">
        <div
          className={cn("h-full transition-[width] duration-1000 ease-out", bar)}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-border/60 py-1.5 text-sm last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-display font-medium tabular-nums">{value}</span>
    </div>
  );
}
