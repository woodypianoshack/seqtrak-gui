# SEQTRAK browser viewer: feasibility study

> Goal (clarified 2026-12-20): a **viewer**, an external screen for the SEQTRAK, not an editor.
> The page reads and displays; it does not change sounds or settings.

Date: 2026-12-20 · SEQTRAK OS V2.00 · official app 2.0.0 (macOS)

## Verdict

**Feasible, and easier than expected.** The SEQTRAK protocol is not secret. Yamaha documents it in
the Data List (MIDI Data Format p.111–116, MIDI Data Table p.117–161). The data includes the name of
the sound on every track and the type of every effect. A browser can talk to it with the Web MIDI API,
with nothing to install. Someone has already done it: *TweakTrak* is a single-file web editor for
SEQTRAK sound parameters (announced on Elektronauts).

The goal of showing the current sound and effect names in large text is a small project: a few
sessions of work, most of it on the display and accessibility. Only two things are undocumented and
need testing with the device plugged in: which track is selected on the device, and the pattern notes.

## What was checked

| Source | Finding |
|---|---|
| Data List p.111–116 | Standard MIDI 1.0 plus Yamaha SysEx: Parameter Change, Parameter Request, Bulk Dump, Dump Request. Header `F0 43 1n 7F 1C 0C ah am al …`. Identity reply family code `64 06`. |
| Data List p.119–161 | Full address map: system settings, project (name, tempo, swing, key, scale, mute, solo), per track (volume, pan, pattern select, mute, octave), per sound (**name**, filter, envelopes, EQ, insert effects, LFO, arp), effects (reverb, delay, 4 master effects, master EQ). |
| Data List p.61–103 | Effect Type List: each effect name with its type number (MSB/LSB), so a type number from the device turns straight into a name like "REV-X HALL". |
| Data List p.117–118 | Bank/program numbers for every sound, so a preset can also be named from the `data/sounds.json` of the SEQTRAK_resources repo (2,424 sounds). |
| Official app bundle | Unity app. Its code names (`ParameterSysExMessage`, `SendParameterRequest`, `WaitReceiveParameterChange`, `BulkDumpMessage`, `libMidiPluginDesktop`) show it uses the **same documented SysEx over ordinary MIDI**. No hidden transport. It also has undocumented `PianoRollSysEx…` messages for pattern notes and an `ActiveTrack` concept. |
| USB | The SEQTRAK was not plugged in during this study, so **nothing was tested live yet**. |

## Key addresses for the first version

All are SysEx Parameter Request (`F0 43 3n 7F 1C 0C ah am al F7`); the device answers with a
Parameter Change. `p` = track/part 0–10 (Kick, Snare, Clap, Hat 1, Hat 2, Perc 1, Perc 2, Synth 1,
Synth 2, DX, Sampler).

| What to show | Address | Data List page |
|---|---|---|
| Sound name of track p | `31 0p 00` (text, up to 100 characters) | p.140 |
| Insert effect A / B type of track p | `31 2p 00` / `31 3p 00` (type MSB, LSB) | p.144–146 |
| Reverb type, delay type | `30 41 00`, `30 42 00` | p.126–127 |
| Master effects 1–4 type | `30 43 00` … `30 46 00` | p.128 |
| Project name | `30 40 00` | p.124 |
| Tempo, swing, key, scale | `30 40 76`, `30 40 7C`, `30 40 7E`, `30 40 7F` | p.125 |
| Pattern playing on track p | `30 5p 0F` (1–6) | p.135 |
| Mute, solo | `30 5p 29`, `30 40 68` | p.125, 135 |
| Turn on SysEx out over USB | `00 00 10` = 01 (default **off**) | p.123 |

## How it would work

```
SEQTRAK ──USB-C or Bluetooth MIDI──> browser (Web MIDI API) ──> one web page
```

1. The page asks the browser for MIDI access with SysEx (the browser asks you once).
2. It finds the SEQTRAK port and sends an Identity Request to confirm the device and OS version.
3. It reads the names and effect types of all 11 tracks (about 60 small requests, well under a second).
4. It keeps up to date: either the SEQTRAK sends a Parameter Change whenever you turn a knob or change
   sound on the device (to be tested; the app's `WaitReceiveParameterChange` suggests it does), or the
   page asks again every half second or so. Both are cheap.

**Technology:** a single HTML file with plain JavaScript, hosted on GitHub Pages like the cheatsheet.
Web MIDI only works over HTTPS, and GitHub Pages provides that. There is no server, no account and
nothing to install, and it also works offline once saved.

## Which devices can run it

| Device / browser | Works? |
|---|---|
| Windows / Mac / Linux, Chrome or Edge | Yes (USB; Bluetooth MIDI once paired in the OS) |
| Firefox desktop | Yes, after a one-time permission prompt |
| Android phone or tablet, Chrome | Yes over USB-C (OTG); Bluetooth MIDI works on most phones |
| Safari on Mac | No. Apple has not built Web MIDI into Safari |
| iPhone / iPad | Not in Safari or Chrome. Works in a Web MIDI browser app (TweakTrak's author uses one on iPad) |

**This is the main limitation.** If your phone is an iPhone, it needs a small Web MIDI browser app
from the App Store. The page itself does not change.

## Accessibility design (built in from the start)

- **Very large text by default:** the sound name fills the width of the screen. One button sets the
  text size, and the page remembers it.
- **High contrast:** a white-on-black theme and a black-on-yellow theme, with no grey-on-grey. Colour is
  never the only cue; every state also has a word, for example "MUTED".
- **One thing at a time:** a "Now" view shows only the selected track's sound and effect, in huge text.
  An overview lists all 11 tracks in a plain table.
- **Speech:** optional spoken announcements using the browser's built-in voice, e.g. "Synth 1: Warm
  Pad". Screen readers (VoiceOver, TalkBack, NVDA) get the same through an ARIA live region.
- **Keyboard and big touch targets:** everything works with the Tab and arrow keys, buttons are at
  least 48 px, and there are no tiny knobs.
- The page honours the device's settings for text size, reduced motion and dark mode.

## Risks and unknowns

| Risk | How likely | What we do |
|---|---|---|
| The SEQTRAK does not send changes on its own | Medium | Ask again every ~0.5 s. Works either way. |
| **Which track is selected** on the device is not in the Data List | High | Sniff the app's messages (below). Fallback: show all 11 tracks, or pick the track in the page. |
| Pattern notes and steps use undocumented messages | High | Leave for a later phase. Needs sniffing the app's `PianoRoll` messages. |
| The official app and our page both connected | Low | macOS, Windows and Android let several programs share a MIDI port. Close the app if anything conflicts. |
| A wrong message changes a sound | Very low | The viewer only sends read requests. |
| iPhone support | Certain | Web MIDI browser app, see above. |

## How to answer the unknowns (needs the SEQTRAK plugged in)

1. **A probe page** (first build step): it connects, shows the identity reply, turns on SysEx out, reads
   all names, and logs everything the SEQTRAK sends in large text. Then you change a sound or effect on
   the device and we see whether it reports the change.
2. **Listen in on the official app:** run the app and the probe page at the same time. The page hears
   everything the SEQTRAK sends to the app, for example when the app shows a newly selected track.
3. **See what the app sends:** the free macOS tool *MIDI Monitor* (snoize.com) has a "spy on output"
   mode that shows the app's messages to the SEQTRAK. That is how the selected-track and pattern
   messages can be found.

## Suggested plan

| Phase | Content | Size |
|---|---|---|
| 0. Probe | Connect, identity, read names, log incoming messages; answer the unknowns above | 1 session, device plugged in |
| 1. "Now playing" display | 11 tracks: sound name, effect names, pattern, mute/solo, project, tempo. Large-text, speech, themes | 1–2 sessions |
| 2. Selected track | Follow the track selected on the device (if sniffing finds it) | depends on phase 0 |
| 3. More detail | Sound Design knob values, effect parameters, volume/pan, all documented | 1–2 sessions |
| 4. Stretch | Pattern step view | open-ended |

## Sources

- Yamaha SEQTRAK Data List (OS V2.00), local copy `../resources/SEQTRAK_resources/reference/yamaha-docs/SEQTRAK_data_list_En_D0.md`
- Yamaha SEQTRAK app 2.0.0 for macOS, `/Applications/SEQTRAK.app` (code names only)
- TweakTrak announcement: https://www.elektronauts.com/t/yamaha-seqtrak/206901/1641?page=80
- Similar work on Yamaha Montage SysEx: https://arachsys.github.io/montage/sysex
