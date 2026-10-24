import { useState } from "react";
import { cn } from "@/lib/utils";
import { STATIC_DEMO, useSession } from "@/lib/session";

const TABS = ["Dashboard", "Voice Analysis", "Clone", "Compare", "History", "Settings"];

export function Header() {
  const [active, setActive] = useState("Dashboard");
  const { online } = useSession();
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 sm:px-6">
        <span className="font-display text-sm font-bold uppercase tracking-[0.28em]">
          SpeakSync
        </span>
        <nav className="flex flex-wrap items-center gap-x-6 gap-y-1">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setActive(t)}
              className={cn(
                "border-b-2 pb-1 text-[0.7rem] uppercase tracking-[0.16em] transition-colors",
                active === t
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t}
            </button>
          ))}
        </nav>
        <span className="label-xs ml-auto hidden md:block">{STATIC_DEMO ? "Static demo · stored samples" : online ? "Clone server · Online" : "Clone server · Offline"}</span>
      </div>
    </header>
  );
}
