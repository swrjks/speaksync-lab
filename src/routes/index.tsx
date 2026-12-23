import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/speaksync/Header";
import { FeatureComparison, VoicePanel } from "@/components/speaksync/VoicePanel";
import { ComparisonDashboard } from "@/components/speaksync/ComparisonDashboard";
import { GenerationPanel } from "@/components/speaksync/GenerationPanel";
import { TranslatePanel } from "@/components/speaksync/TranslatePanel";
import { SessionProvider, STATIC_DEMO, useSession } from "@/lib/session";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SpeakSync — AI Voice Cloning & Acoustic Analysis Console" },
      {
        name: "description",
        content:
          "SpeakSync is a research-grade voice cloning workstation: compare original and cloned speech across spectrograms, MFCC, pitch, formants and speaker-similarity scores.",
      },
      { property: "og:title", content: "SpeakSync — AI Voice Cloning Console" },
      {
        property: "og:description",
        content:
          "Original vs cloned voice, side by side: mel spectrograms, MFCC, pitch contours, formants and a speaker-similarity meter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <SessionProvider>
      <Dashboard />
    </SessionProvider>
  );
}

function Dashboard() {
  const { tab } = useSession();
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-[1800px] px-4 py-6 sm:px-6">
        <h1 className="sr-only">SpeakSync AI voice cloning and acoustic analysis dashboard</h1>

        {tab === "Translate" ? <TranslatePanel /> : <>
        <div className="space-y-6">
          <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
            <VoicePanel variant="original" />
            <VoicePanel variant="clone" />
          </div>
          <FeatureComparison />
        </div>

        <div className="mt-8 space-y-6">
          <ComparisonDashboard />
          <GenerationPanel />
        </div>
        </>}

        <footer className="mt-8 flex items-center justify-between border-t border-border pt-3">
          <span className="label-xs">SpeakSync Acoustic Workstation</span>
          <span className="label-xs">{STATIC_DEMO ? "Stored samples · no live processing" : "Local · XTTS-v2 / Chatterbox"}</span>
        </footer>
      </main>
    </div>
  );
}
