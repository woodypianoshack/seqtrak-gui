# seqtrak-gui: notes for Claude

A browser-based **viewer** for the **Yamaha SEQTRAK** (OS V2.00): an external screen for a device that has
none. It shows what is going on (sound names, effects, patterns, tempo); it is **not an editor** and does
not change sounds or settings. It uses the Web MIDI API over USB-C or Bluetooth MIDI. Nothing to install:
a web page, hosted on GitHub Pages (HTTPS is needed for Web MIDI).

**Accessibility comes first:** very large text, high contrast (no grey on
grey), colour never the only cue, big touch targets, full keyboard use, optional spoken announcements
(speechSynthesis) and an ARIA live region for screen readers. Respect OS text size, reduced motion and
dark mode.

## Status

- `docs/feasibility.md`: the feasibility study (2026-12-20). Verdict: feasible, protocol documented.
  Phases: 0 probe → 1 "now playing" display → 2 selected track → 3 more detail (knob values,
  effect parameters) → 4 pattern view.
- `index.html` + `style.css` + `seqtrak.js` (2026-12-20): **the current page, plain vanilla HTML.**
  `index.html` uses standard HTML only: `<body bgcolor="antiquewhite">` and tables with only
  `border="1"` (no other attributes); elements `table`, `tr`, `th`, `td`, `h3`, `p`, `small` and `a` (the disclaimer), `br` (between the
  SELECTED TRACK tables) and `strong` for the selected row. `style.css` is kept tiny: **only what plain
  HTML cannot do** (the user's rule, 2026-12-20). For now: single 1px cell borders
  (border-collapse) in a fainter darkgray, horizontal cell padding (0.6em left and right), no wrapping in cells (nowrap) and
  the system sans-serif font (`font-family: system-ui, sans-serif`; no font file to download).
  Value bars (2026-12-20): the 12 value columns (Pitch, Pan, Volume, Attack, Decay, EQ High, EQ Low, Filter,
  Resonance, FX level, Reverb send, Delay send) show a bar: in ALL TRACKS only the bar, in SELECTED TRACK
  the bar with the exact value under it. `meterHtml` in `seqtrak.js` builds it from the shown text and `METER_RANGES`
  (Sampler keys: `SAMPLER_KEY_RANGES`); a `.bar` box (gainsboro, gray border) with a dimgray `.fill`;
  bipolar ranges (below and above 0) have a black `.zero` line and fill from it. Custom bar chosen over
  native `<meter>` (which cannot fill from the centre and is coloured green by Chrome). The MASTER sliders (FX level,
  Parameter 2, Parameter 3, High pass, Repeater, 0-127) show the bar then the value once moved (`barHtml`). The value is on its own line
  under the bar (`.value`, min 5em wide, tabular digits; bar cells centred) so columns keep their width. All script is in `seqtrak.js`. No accessibility controls yet: the user wants baby steps
  and reads the files themselves.
  Column names use Yamaha's terms in normal sentence case (e.g. FX level, High pass, EQ High). Every value shows "?"
  until it is read (before connecting too); a field that does not apply to a track (Pitch on Synth/DX, Mode
  on drums and Sampler, an empty Sampler key, the category of "No effect") is left empty (2026-12-21). A
  Connect button and, under `<h3>` headings:
  - **Top table** (above SELECTED TRACK, 2026-12-20): Project (number 1-8, `01 10 15`), Tempo, Swing,
    Transport (Playing/Stopped, from `01 10 20` SequencerStatus, asked on connect and sent on
    play/stop, and MIDI Start/Stop; moved here from PATTERNS), Key (`30 40 7F`, shown as the Data List writes it,
    0 ... +11), Scale (`30 40 7E`, Scale 1-8), Project volume (`30 40 66`, bar), Battery (`01 10 02`, %, bar;
    asked again every minute). Asked on connect and project load. The project name has no Parameter Request
    (one byte only); not shown.
  - **SELECTED TRACK**: three separate tables, each a row of names and a row of values: #/Track/
    Category/Sound/Mode; Pitch/Pan/Volume/Attack/Decay/EQ High/EQ Low (the sound's settings; per key on
    the Sampler); Filter/Resonance/Effect category/Effect/FX level/Reverb send/Delay send (per track). For the Sampler they show the sample on the selected Synth key
    only, with a line "Sampler: Synth key k" above them.
  - **PATTERNS** (below SELECTED TRACK): one row per
    track: #, Track, Sound (as in ALL TRACKS; on the Sampler the selected Synth key's sample), Pattern (a bar of 6 segments,
    the selected one filled; the number in its title and aria-label, `patternBar`), Length (steps of the selected pattern), Mute and Solo (a centred dimgray filled circle ● when on,
    empty when off), Activity (the note name while the track sounds, e.g. C3; kept at least 150 ms so drum
    hits are visible).
  - **Track types** (2026-12-21, tested on the device with Perc 2 set to Synth): the drum tracks 1-7 can be
    Drum, Synth or DrumKit (User Guide 6.7; seqtrak-docs `docs/13-track-types.md`). The page asks `01 1t 3C`
    (1 Drum, 2 Synth, 3 DrumKit, 4 DX, 5 Sampler) for tracks 1-7 on connect and project load; the SEQTRAK
    sends `01 33 00` (track, type), `01 1t 3C` and `01 33 01` (done) by itself when one is changed. A drum
    track of another type shows it after its name ("Perc 2 (Synth)") in every table (`trackName`). A Synth
    track (and DX) has Mode (`31 1t 23`, CC26) and no Pitch (`hasMode`); Synth Attack/Decay are `2C`/`00`.
    Tracks 8-11 are fixed.
  - The **#** column (first in SELECTED TRACK, PATTERNS and ALL TRACKS) is the track number 1-11, which
    is also its MIDI channel (Kick 1 ... Sampler 11).
  - **ALL TRACKS**: one row per track, columns in the same order as SELECTED TRACK: #, Track, Category,
    Sound, Mode (Data List: Mono/Poly Mode; Mono/Poly/Chord, only Synth 1, Synth 2, DX and Synth-type drum tracks: block `31 1t` byte 23,
    live CC26 = 0/1/2; stored as `texts` column 17, shown after Sound via `ORDER`), Pitch, Pan, Volume, Attack, Decay, EQ High, EQ Low, Filter, Resonance, Effect category,
    Effect (the Single effect, Insertion A), FX level, Reverb send, Delay send.
  - **MASTER**: the master effect (Master Effect 1): Effect category, Effect, FX level (Parameter 1),
    Parameter 2, Parameter 3, HIGH PASS, REPEATER. Slider values show "?" until a slider is moved. The selected track's row is in
  `<strong>`. On the Sampler row, the cells that belong to a sample (Category, Sound, Pitch, Pan,
  Volume, Attack, Decay, EQ) have 7 lines, one per Synth key (`<br>` between); Filter, Resonance,
  Effect and sends are per track. Every column updates live when a knob is turned on the device.
  Values are shown as the Data List writes them (e.g. Pan L63…C…R63, EQ in dB); names exactly as the
  SEQTRAK sends them, never trimmed or rewritten.
- **Live:** https://woodypianoshack.github.io/seqtrak-gui/ (GitHub Pages from `main`, set up
  on 2026-12-20). It is public; the disclaimer is at the bottom of the page (2026-12-20).
- The dark page and `rules="all"` were dropped on 2026-12-20 in favour of plain default HTML. The
  default `border="1"` stays at the user's request.
- The first big page (themes, text size, speech, effects overview, demo mode) was removed on purpose
  (2026-12-20). Styling and accessibility controls come last, after the data views work.
- **Tested on the real SEQTRAK (2026-12-20), USB, OS 2.00.** Identity reply
  `F0 7E 7F 06 02 43 00 41 64 06 0A 00 00 7F F7`. USB SysEx transmit was already on.

## Next

- Scale names (the user's request, 2026-12-20, for the next session): the top table shows "Scale 1"-"Scale 8"
  (`30 40 7E`). Add a lookup table of the scale names. The default scales are in the User Guide figure
  in 7.4 "Changing the Scale" (p.48); a project's scales can be edited in the app, so check whether the
  device sends the scale's notes or name.
- Track type DrumKit: only labelled ("Kick (DrumKit)"); its 7 per-key sounds (like the Sampler) are not shown.
  A DrumKit key's sound change (Bank MSB 32 + track, Program Change on the key's channel) re-reads that
  drum track. Needs testing on the device before more.

## Layout

| Path | What it is |
|---|---|
| `index.html` | The current page's layout only: the top table, headings and the SELECTED TRACK, PATTERNS, ALL TRACKS and MASTER tables (one element per line, 2 spaces per level) |
| `style.css` | Only what plain HTML cannot do: single fainter (darkgray) cell borders, horizontal cell padding, no wrapping, system sans-serif font, value bars and the 6-segment Pattern bar, dimgray Mute/Solo circles |
| `seqtrak.js` | All the script (Web MIDI, requests, decoding, live updates), loaded at the end of the body (2026-12-20). `onMessage` passes each message to `onBulk`, `onSelect`, `onEffectChange`, `onSoundSetting`, `onPatternChange`, `onProjectState` (SysEx) or `onKnob`, `onMasterSlider`, `onProjectLoad`, `onPlay`, `onSoundChange` (channel messages). Lines up to 120 characters, 2-space indent |
| `docs/feasibility.md` | Feasibility study |
| `.claude/launch.json` | Local server: `python3 -m http.server 8737 --bind 127.0.0.1` |

Run locally: start the server (`python3 -m http.server 8737 --bind 127.0.0.1` in this folder) and
open http://127.0.0.1:8737/ in **Chrome**. Chrome remembers the MIDI permission there; opening
`index.html` as a file works too but asks for permission on every reload. Safari has no Web MIDI.
The live site is https://woodypianoshack.github.io/seqtrak-gui/ (updates a minute or two after a push).

## Protocol reference: seqtrak-docs (consult it first)

Before any protocol work, read the community protocol reference **seqtrak-docs**: the
seqtrak-docs repo in the project folder (third-party, read only), cloned from https://github.com/jaeggerr/seqtrak-docs (MIT licence,
written for LLMs: start with its `AGENTS.md`; tables in `docs/`, CSV in `data/`, e.g. `data/parameters.csv`
has every address with range, default and display range, plus a hardware-verified column). Refer to it;
do not copy its content into this repo. Where it disagrees with our own findings on the device, say so.
Used by the page from its live-state table (`01 10 xx`): `15` CurrentProject, `02` Battery, `20`
SequencerStatus, `01 1p 3C` PartAwmType (track type). Not used yet: `16` CurrentProjectName (answered empty
on our SEQTRAK), `1E` EffectModeSelect (our unknown), `01 1p 39` PatternKnobMode.

## Protocol sources (local, in the SEQTRAK_resources repo)

Yamaha docs live in the SEQTRAK_resources repo, `reference/yamaha-docs/` (copyrighted, never copy
them into this repo).

- `SEQTRAK_data_list_En_D0.md`: MIDI Data Format p.111–116, Bank/Program table p.117–118, Parameter
  Base Address p.119, Bulk Dump blocks p.120–121, Parameter Change tables p.122–161, Effect Type List
  p.61 (effect name ↔ type MSB/LSB), Effect Parameters p.64. Each page starts with `<!-- page N -->`.
- `SEQTRAK_user_guide_En_D0.md`: operations; chapter 14 is the app, 15 connections, 16 settings.
- `data/sounds.json` in that repo: all 2,424 preset sounds `[engine, category, number, name]`.
- The SEQTRAK_resources repo's `CLAUDE.md` and `docs/controls-layout.md` give the panel's control names; use them.

## Protocol essentials

- SysEx header `F0 43 <n> 7F 1C [bh bl] 0C ah am al … F7`; n = 1x Parameter Change, 3x Parameter
  Request, 0x Bulk Dump (with byte count and checksum), 2x Dump Request.
- Identity Request `F0 7E 7F 06 01 F7`; reply family `64 06`.
- Parts p = 0–10: Kick, Snare, Clap, Hat 1, Hat 2, Perc 1, Perc 2, Synth 1, Synth 2, DX, Sampler.
- USB SysEx transmit is **off by default**: System `00 00 10` = 01 turns it on.
- Found on the device: names (sound `31 0p 00`, project `30 40 00`, sample `50 eA 00`) are 7-bit
  encoded: in each group of 8 bytes the first holds the top bit of the next 7. Sound block `31 0p 00`
  byte `65` = engine (1 Drum, 2 Synth, 4 DX, 5 Sampler), byte `67` = category number (order as in
  sounds.json). Bulk checksum covers Model ID `0C` + address + data, **not** the byte count (the Data
  List is wrong here). Byte count = bytes from `0C` to the end of the data.
- Found on the device: pressing a track button sends Parameter Change `01 10 27` = track 0–10;
  Parameter Request `01 10 27` returns the selected track. Turning SOUND sends CC0 = 63, CC32 = 0 and a
  Program Change on the track's channel (track 0 = channel 1), no SysEx. Dump Request `11 02 tt`
  returns one track's sound (`11 02 tt` … `12 02 tt`). Tempo `30 40 76` = 2 bytes MSB-first, 00 78 = 120.
- Found on the device (2026-12-20): a sound change is answered in about 15 ms, already with the new sound, so
  the page asks at once (no delay). The FX knob in SINGLE mode sends Parameter Change `31 2t 00` mm ll (the
  track's new Single effect type; `31 2t 02` and `31 2t 43` follow); in MASTER mode it changes `30 43 00`
  (Master Effect 1). Reverb send = CC91, Delay send = CC94, on the track's channel. Block `31 1t 00`:
  byte 19 reverb send, 1A delay send, 29 bit 0 = Single effect on/off. Insertion B `31 3t` is always
  LP-HP FILTER.
- Sampler: 7 samples, one per Synth key. Dump `11 02 0A` also returns `50 kA 00` (k = key 0-6): bytes
  00-57 the sample name (7-bit encoded). The Sampler's own name in `31 0A 00` is empty. Pressing a Synth key
  sends `01 10 28` and `01 10 2C` = k. A sample change sends CC0 = 62, CC32, Program Change on channel k
  (the key, not the Sampler's channel), so it must not be read as a sound change of track k.
- Pitch, Pan, Volume (Sound Design page 1), found on the device: track Volume `30 5t 00` (0-127) and Pan
  `30 5t 01` (40 = C), read with Parameter Requests; the knobs send CC7 and CC10 on the track's channel.
  Drum Pitch = Note Shift `31 1t 1C` (40 = 0, -24..+24), knob sends CC25. Synth 1, Synth 2 and DX have no
  Pitch: knob 2 is MONO/POLY/CHORD (CC26). On the Sampler the three knobs are per key: Parameter Changes
  `41 kA 4F` (Coarse Tune), `41 kA 0B` (Pan), `41 kA 2E` (Element Level); no CCs.
- Sound Design page 2 (Attack, Decay, Filter, Resonance), found on the device: tracks send CC73, CC75,
  CC74, CC71 on their channel. Attack/Decay are offsets (40 = 0, -64..+63) in `31 1t`: drums `2C`/`2D`,
  Synth 1/2 `2C`/`00` (AEG Decay/Release Offset), DX `01`/`02` (Carrier Attack/Decay Offset); CC
  value = stored value. Filter and Resonance are the track's fixed DJ-style LP-HP FILTER (Insertion B
  `31 3t`): bytes 03-04 cutoff 0-512 (shown -256..+256: below 0 LPF, 0 Thru, above 0 HPF), byte 06
  resonance 0-127 (16 = 0 dB, 0.375 dB a step). CC71 = stored resonance, but CC74 is not the stored
  cutoff (CC 81 ↔ 341), so the page asks Parameter Request `31 3t 03` (answer: 2 bytes). The Sampler's
  Filter/Resonance are per track too (CC74/71 on channel 10); its Attack/Decay are per key: Parameter
  Changes `41 kA 33` (AEG Attack Time) and `41 kA 37` (AEG Release Time; in Trigger mode the knob is
  Decay 1 Time `41 kA 34`, not seen on the device yet).
- Sound Design page 3: Reverb send, Delay send, EQ High, EQ Low. "OTHER" on the device is only the
  index light for any parameter without its own light, not a parameter. Tracks: EQ High/Low = CC20/CC21,
  stored at `31 1t 4D`/`48` (28-58 hex, -12..+12 dB, 0.5 dB a step). Sampler: per key, Parameter
  Changes `42 kA 39` (EQ 2 Gain = High) and `42 kA 36` (EQ 1 Gain = Low), 20-60 hex, 0.375 dB a step.
- Effect categories: the device sends only the effect type (MSB LSB), not a category. The page groups
  its type list by the Data List's Effect Type List categories (REVERB, DELAY, FILTER, COMPRESSOR /
  DUCKER, DISTORTION, MODULATION, OTHER). An unknown type (e.g. after a firmware update) shows
  "type mm ll" and category "?". The FX knob picks a preset (= type + `02` Template Number); the
  preset name is not shown.
- Master effects (manual 10.1.3, Data List `30 43`-`30 47`): chain MASTER (Master Effect 1, `30 43`),
  HIGH PASS (`30 44`), REPEATER (`30 45`), COMPRESSOR (`30 46`, app only), 5 BAND EQ (`30 47`, app
  only). Found on the device: the FX knob in MASTER mode sends Parameter Changes `30 43 00` mm ll
  (type), `30 43 02` (template), `30 43 43`; Parameter Request `30 43 00` returns the type. Touch
  sliders send CC on channel 1 (0-127) plus Parameter Changes: FX LEVEL = CC102 (+ `30 43 15` for
  WAVE FOLDER), page 1 HIGH PASS = CC105 (+ `30 44 05`/`15`), page 1 REPEATER = CC106 (+ `30 45
  03`/`05`). Page 2 (found on the device 2026-12-20): HIGH PASS = CC103 (+ `30 43 07`), REPEATER = CC104
  (+ `30 43 09`), master effect parameters 2 and 3. The FX Page button sends `01 10 1A` 01 (page 2) /
  00 (page 1), with `01 10 2E` 34 then 03 (index display). The stored parameter address differs per
  effect type, so the page shows the slider (CC) values only. Unknown: `01 10 1E`, `01 10 31`.
- Project switch (found on the device, 2026-12-20): no project-number message seen reliably (the page asks
  `01 10 15` CurrentProject when it re-reads). Loading a
  project sends All Sound Off (CC120 = 0) on channels 1-11, then a burst of undocumented `01 1t 39`,
  `01 10 2D`, `01 10 2E` Parameter Changes (once also `01 10 26` 01). The page re-reads everything
  (`readAll`, the same requests as on connect) 300 ms after CC120 on channel 11; stopping playback
  may send CC120 too, which only causes a harmless re-read.
- FX LEVEL (found on the device, 2026-12-20): the FX LEVEL slider in SINGLE mode (manual: SINGLE EFFECT
  PARAMETER 1) sends CC107 on the track's channel plus Parameter Change `31 2t 15` mm ll (Insertion-A
  Parameter 10), the same value 0-127. Seen for AMP SIMULATOR 2 and the Synth 1 effect (and `30 43 15`
  for the master WAVE FOLDER). The page reads it from block `31 2t` bytes 15-16 and asks Parameter
  Request `31 2t 15` after an FX knob change. Shown as the number 0-127, as the manual's CC list does.
- Selected Synth key: Parameter Request `01 10 2C` returns it (and pressing a key sends it).
- Patterns (found on the device, 2026-12-20; addresses from the Data List p.119/134-135): per track `30 5t`:
  `0F` selected pattern 0-5, `16`/`18`/`1A`/`1C`/`1E`/`20` length of pattern 1-6 (2 bytes, 7 bits each, 1-128
  steps), `29` mute (00 off, 7D on). Project `30 40`: `76` tempo, `7C` swing (2 bytes, 128 = 0, -58..+58),
  `68` solo (0 off, n = track n-1). All readable with Parameter Requests. Sent live: pattern select
  (`30 5t 0F`; the global pattern select sends it for all 11 tracks, plus `01 10 2A` = pattern), mute
  (`30 5t 29`), solo (`30 40 68`), play/stop (MIDI Start FA / Stop FC, plus `01 10 20` 01/00), and the
  notes each track plays (Note On on its channel). Not seen yet: a pattern length change or tempo/swing
  change sent live (the page re-reads the length after a pattern change and on project load). Mute and
  solo also send undocumented `01 1t 39`, `01 10 2D`, `01 10 19`.
- Still undocumented: pattern step/note data (the official app's `PianoRollSysEx` messages). The official
  app is `/Applications/SEQTRAK.app` (Unity/IL2CPP).

## Conventions

- Plain HTML/CSS/JavaScript, no build step, no framework; keep pages self-contained.
- **Read-only.** The page only sends requests that read (Identity, Parameter Request, Dump Request).
  The one exception is the USB SysEx-out setting (`00 00 10`), and only behind an explained button.
- Unofficial fan project, not affiliated with Yamaha: keep that disclaimer in README and on the page
  (on the page since 2026-12-20: `<p><small>`, "An unofficial fan project by Woody Piano Shack" with a link to the
  YouTube channel https://www.youtube.com/@WoodyPianoShack, "Not affiliated with or endorsed by Yamaha. SEQTRAK is a
  trademark of Yamaha Corporation.").
- Show names exactly as the SEQTRAK sends them or as Yamaha's tables write them: no trimming or
  rewriting (extra logic can be buggy).
- Ask the user before committing or pushing.
- **Before every push, update the documentation** (this file and README.md) so it matches what is
  being pushed (the user's rule, 2026-12-20).

## Privacy

- Never write the owner's real name, contact details or health details into any file, commit message or
  git author; say "the user" or "the owner". Commits use the anonymous GitHub noreply identity set in this
  repo's git config. The git history was restarted from one clean commit on 2026-12-20.
