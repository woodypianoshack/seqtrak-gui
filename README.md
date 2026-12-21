# seqtrak-gui

A large-text, accessible browser viewer for the Yamaha SEQTRAK groovebox: an external screen that shows
what the device is doing. It does not change anything on the device. It connects over
USB-C or Bluetooth MIDI with the Web MIDI API, so there is nothing to install.

**Use it:** https://woodypianoshack.github.io/seqtrak-gui/ in Chrome, with the SEQTRAK plugged in.

Status: early steps. The page is plain tables on a parchment background (`index.html` is the
content, `style.css` the few looks plain HTML cannot do (single faint cell borders, cell spacing, no wrapping, the value
bars), `seqtrak.js` the script), with:

The SELECTED TRACK, PATTERNS and ALL TRACKS tables start with **#**, the track number 1-11, which is also the track's MIDI channel
(Kick = 1 ... Sampler = 11).

- **Top table**: project number, tempo, swing, Transport (playing or stopped), Key, Scale, project volume
  and battery level.
- **SELECTED TRACK**: three small tables with the selected track's values on their own: the sound
  (and Mode: Mono, Poly or Chord on Synth 1, Synth 2, DX and drum tracks set to Synth),
  the sound's settings (Pitch, Pan, Volume, Attack, Decay, EQ High/Low), and the track's settings
  (Filter, Resonance, the effect category, effect and its FX level, reverb/delay sends). For the
  Sampler, the sample on the selected Synth key.
- **PATTERNS**: one row per track with the
  sound (on the Sampler, the sample on the selected Synth key), the selected pattern (a bar of six segments, one per pattern), its length in steps, mute and solo (● when on), and Activity: the note the track is playing.
- **ALL TRACKS**: the same values, one row per track and in the same order, with the selected track
  in bold. Value columns show a bar instead of the number (SELECTED TRACK shows the bar with the
  number under it); values around zero (Pan, Pitch, EQ, Filter) fill from a centre line. For the Sampler track, the values that belong to each sample are listed per Synth key.
- **MASTER**: one table with the master effect's category and type, and the touch slider values (FX LEVEL,
  parameters 2 and 3, HIGH PASS, REPEATER) once you move a slider.

A drum track switched to Synth or DrumKit on the SEQTRAK shows it after its name, e.g. "Perc 2 (Synth)"; a
Synth track then shows Mode instead of Pitch. "?" means not read yet; an empty cell means the field does not
apply to that track.

Everything updates live as you turn
the knobs, and the page reads everything again when you load another project. Tested on a real SEQTRAK over USB. Styling and large-text controls come later. See
[docs/feasibility.md](docs/feasibility.md).

## Try it locally

```bash
python3 -m http.server 8737 --bind 127.0.0.1
```

Then open http://127.0.0.1:8737/ in Chrome, plug in the SEQTRAK with a USB-C cable that carries data,
and allow MIDI access when Chrome asks (it remembers your answer). The page connects by itself; press
**Connect SEQTRAK** if the SEQTRAK was plugged in after the page opened. Opening `index.html` as a file
(keep `style.css` and `seqtrak.js` beside it) also works, but Chrome then asks for permission on every reload.

Works in Chrome, Edge or Firefox on a computer, and in Chrome on Android. Safari and iPhone need a
Web MIDI browser app.

An unofficial fan project by [Woody Piano Shack](https://www.youtube.com/@WoodyPianoShack). Not affiliated with or
endorsed by Yamaha. SEQTRAK is a trademark of Yamaha Corporation.
