# Between Algorithm and Silence

A self-contained terminal-style interactive art film for the browser.

The piece is intentionally minimal: black screen, neon green monospace text, slow cursor, typed fragments, long pauses, and a final decision (`A` or `E`).

## Run locally

No backend is required.

### Option 1 (double-click)
Open `index.html` directly in your browser.

### Option 2 (recommended local server)
From this folder:

```bash
python3 -m http.server 8000
```

Then open:

- `http://localhost:8000`

## Film behavior

- Auto-starts on load.
- Designed total runtime: ~8 to 9 minutes before the final `choose:` prompt.
- Audio uses the Web Audio API:
  - low-frequency ambient hum at start,
  - soft synthetic keystrokes during typing,
  - full silence during the silence section.
- Final interaction:
  - Press `A` → fade to black permanently.
  - Press `E` → alternate ending text appears.

## Export to MP4 (screen recording)

Use any desktop screen recorder (OBS, QuickTime, Xbox Game Bar, GNOME Screen Recorder, etc.).

Suggested flow:

1. Start recording your browser window.
2. Reload the page to capture from frame zero.
3. Let the film run until the ending.
4. Press `A` or `E` on camera.
5. Stop recording.
6. Export/transcode to MP4 (H.264 + AAC recommended).

### OBS quick settings (example)

- Canvas: 1920x1080
- FPS: 30
- Output: MP4 (or MKV then remux to MP4)
- Video Encoder: H.264
- Audio bitrate: 160 kbps+

## Adjust timing

Open `script.js`.

### Global timing constants

At the top of the file, edit `TIMING`:

- `regularCharMs`
- `slowCharMs`
- `lineBreakPauseMs`
- `spaceCursorOnlyMs`
- `longSilenceMs`

### Per-section pacing

Each section function has additional `wait(...)` calls to shape rhythm:

- `sectionBoot`
- `sectionAI`
- `sectionZarathustra`
- `sectionSatoshi`
- `sectionHuman`
- `sectionSpace`
- `sectionTime`
- `sectionSilence`

Increase waits for more contemplative pacing; decrease for shorter runtime.
