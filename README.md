# SpeakSync Lab

Here's a detailed prompt you can directly paste into Lovable. It tells Lovable exactly how the dashboard should look, behave, and match the aesthetic of the image you've shared.

Prompt for Lovable

Design a modern AI Voice Cloning Dashboard for a project called SpeakSync.

The overall UI should closely follow the aesthetic of the reference image I have attached (NieR: Automata inspired UI).

Design Theme

Use the attached image as the primary design inspiration.

The dashboard should have:

Minimalist layout

Beige / off-white background (#EDE7D8)

Dark charcoal text (#2E2E2E)

Thin separators instead of heavy cards

Clean typography

Industrial futuristic aesthetic

Monochrome graphs with subtle accent colors only when necessary

No glassmorphism

No colorful gradients

Sharp rectangular panels

Plenty of whitespace

Thin horizontal divider lines

Menu style similar to the reference image

Think:

NieR Automata + AI Research Dashboard

Layout

The screen should be split into two major columns.

 ---------------------------------------------------------------
|                       HEADER                                  |
---------------------------------------------------------------
|             |                                                 |
|             |                                                 |
| LEFT PANEL  |             RIGHT PANEL                         |
|             |                                                 |
|             |                                                 |
---------------------------------------------------------------
|                  TEXT INPUT + OUTPUT                          |
---------------------------------------------------------------


Header

Top navigation bar similar to the reference image.

Logo:

SpeakSync

Navigation Tabs

Dashboard

Voice Analysis

Clone

Compare

History

Settings

The currently active tab should have a dark underline exactly like the reference UI.

LEFT SIDE

Title:

ORIGINAL VOICE

Subtitle:

Upload Reference Sample

Large upload area.

Allow

Drag and Drop

Browse Files

Record Audio

Accepted formats

wav

mp3

flac

m4a

After upload, display

Audio Player

Duration

Sampling Rate

Bitrate

Speaker Name

Language Detected

Emotion Detected

Audio Analysis Section

Below the upload section show analysis graphs.

Arrange them vertically.

Each graph inside a clean bordered panel.

Graphs should include:

1. Mel Spectrogram

Large heatmap

2. Waveform

Amplitude vs Time

3. Frequency Spectrum (FFT)

Frequency vs Magnitude

4. MFCC Visualization

13 coefficient heatmap

5. Pitch Contour

Pitch over Time

6. Energy Curve

Energy vs Time

7. Formant Frequencies

F1

F2

F3

8. Harmonic-to-Noise Ratio

9. Zero Crossing Rate

10. Chroma Features

Each graph should have

Graph Title

Expand Button

Download Button

RIGHT SIDE

Title

CLONED VOICE

This section mirrors the original voice panel.

Display

Generated Audio Player

Clone Status

Model Used

Inference Time

Similarity Score

Language

Emotion

Then show the exact same graphs

Mel Spectrogram

Waveform

FFT

MFCC

Pitch

Energy

Formants

HNR

Zero Crossing

Chroma

All aligned with the corresponding graph from the left side.

Comparison Scores

Under every cloned graph display a comparison card.

Example

Mel Spectrogram Match

98.7%

Waveform Similarity

96.5%

Pitch Match

95.8%

MFCC Similarity

99.1%

Frequency Spectrum

97.2%

Energy Match

98%

Formant Match

94%

Emotion Similarity

96%

Pronunciation Similarity

97%

Accent Similarity

93%

Naturalness

95%

Overall Voice Match

97.6%

Use progress bars similar to the theme.

No bright colors.

Use

Dark gray

Muted olive

Muted bronze

Bottom Section

Full width panel.

Title

Voice Generation

Large text box.

Placeholder

Enter text that should be spoken by the cloned voice...

Buttons

Generate Voice

Clear

Copy

Download Audio

Play

Stop

The generated audio player appears underneath.

Right Sidebar

Small statistics panel inspired by the reference image.

Show

PROJECT STATUS

Model Loaded

GPU Status

Inference Time

Dataset Size

Model

Embedding Size

Sampling Rate

Duration

Noise Reduction

Emotion Transfer

Language

Latency

Use simple labels exactly like the game's STATUS section.

Charts

Use real chart placeholders.

Not dummy rectangles.

Use

Line charts

Heatmaps

Waveforms

Spectrograms

Bar charts

Radar chart for similarity

Circular progress for Overall Match

Comparison Dashboard

Add a dedicated comparison section showing

Original vs Clone

Radar Chart including

Pitch

Energy

MFCC

Formants

Spectral Features

Emotion

Accent

Pronunciation

Speaking Rate

Naturalness

Also include

Overall AI Similarity Meter

Example

97.6%

displayed prominently.

Animations

Very subtle.

Fade in graphs.

Progress bars animate smoothly.

Waveforms animate while audio plays.

Hover effects are minimal.

No bouncing.

No flashy transitions.

Fonts

Use

Inter

IBM Plex Sans

or Space Grotesk

Uppercase section headings.

Small labels.

Clean scientific appearance.

Tech Stack

Generate using

React

TypeScript

TailwindCSS

Shadcn UI

Recharts for charts

Framer Motion for subtle animations

Responsive layout

Component-based architecture

Reusable graph components

Dark mode support optional, but default theme should match the attached reference image.

Overall Goal

The interface should feel like a professional AI speech analysis workstation used in a research laboratory rather than a consumer application. It should immediately communicate that the system is performing advanced voice cloning and acoustic feature analysis, with the original speaker on the left, the cloned output on the right, and clear visual and numerical comparisons between them. The visual style should strongly resemble the clean, minimalist, industrial UI of the attached reference image while remaining fully modern and responsive.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/77e85635-8d35-47aa-a29a-c528e25b615b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
