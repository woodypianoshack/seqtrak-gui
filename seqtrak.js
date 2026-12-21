const TRACKS = ["Kick", "Snare", "Clap", "Hat 1", "Hat 2", "Perc 1", "Perc 2", "Synth 1", "Synth 2", "DX", "Sampler"];
// Track type (01 1t 3C): 1 Drum, 2 Synth, 3 DrumKit, 4 DX, 5 Sampler. Only the drum tracks 1-7 can change type
// (Drum, DrumKit or Synth); the SEQTRAK sends 01 1t 3C when one changes. A drum track of another type shows it
// after its name, e.g. "Perc 2 (Synth)".
const TYPE_NAMES = { 1: "Drum", 2: "Synth", 3: "DrumKit", 4: "DX", 5: "Sampler" };
const trackType = [1, 1, 1, 1, 1, 1, 1, 2, 2, 4, 5];
function trackName(t) {
  if (t > 6 || trackType[t] === 1) return TRACKS[t];
  return TRACKS[t] + " (" + (TYPE_NAMES[trackType[t]] || "type " + trackType[t]) + ")";
}
// Synth tracks and DX have Mode (Mono/Poly/Chord) on Sound Design knob 2, and no Pitch
function hasMode(t) {
  return trackType[t] === 2 || trackType[t] === 4;
}
const DRUM = ["Kick", "Snare", "Rim", "Clap", "Snap", "Closed HiHat", "Open HiHat", "Shaker / Tambourine",
  "Ride", "Crash", "Tom", "Bell", "Conga / Bongo", "World", "SFX"];
const SYNTH = ["Bass", "Synth Lead", "Piano", "Keyboard", "Organ", "Pad", "Strings", "Brass", "Woodwind",
  "Guitar", "World", "Mallet", "Bell", "Rhythmic", "SFX"];
const CATEGORIES = { 1: DRUM, 2: SYNTH, 4: SYNTH };   // by engine: 1 Drum, 2 Synth, 4 DX
// Effect categories and names by type MSB LSB (Data List, Effect Type List).
const EFFECTS = {
  "REVERB": {
    "01 02": "SPX HALL", "01 12": "SPX ROOM", "01 30": "SPX STAGE", "0D 50": "EARLY REFLECTION",
    "01 50": "GATED REVERB", "01 58": "REVERSE REVERB", "01 03": "HD HALL", "01 13": "HD ROOM",
    "01 21": "HD PLATE", "01 00": "REV-X HALL", "01 10": "REV-X ROOM", "01 01": "R3 HALL", "01 11": "R3 ROOM",
    "01 20": "R3 PLATE", "01 40": "SPACE SIMULATOR" },
  "DELAY": {
    "02 00": "CROSS DELAY", "02 10": "TEMPO CROSS DELAY", "02 20": "TEMPO DELAY MONO",
    "02 28": "TEMPO DELAY STEREO", "02 30": "CONTROL DELAY", "02 40": "DELAY LR", "02 50": "DELAY LCR",
    "02 60": "ANALOG DELAY RETRO", "02 68": "ANALOG DELAY MODERN" },
  "FILTER": { "0C 28": "CONTROL FILTER", "0D 29": "VCM MINI FILTER", "0D 2F": "LP-HP FILTER" },
  "COMPRESSOR / DUCKER": {
    "08 00": "VCM COMPRESSOR 376", "08 10": "CLASSIC COMPRESSOR", "08 20": "MULTI BAND COMP",
    "08 30": "UNI COMP DOWN", "08 38": "UNI COMP UP", "08 40": "PARALLEL COMP" },
  "DISTORTION": {
    "07 00": "AMP SIMULATOR 1", "07 10": "AMP SIMULATOR 2", "07 20": "COMP DISTORTION",
    "07 30": "COMP DISTORTION DELAY", "07 40": "US COMBO", "07 41": "JAZZ COMBO", "07 42": "US HIGH GAIN",
    "07 43": "BRITISH LEAD", "07 44": "MULTI FX", "07 45": "SMALL STEREO", "07 46": "BRITISH COMBO",
    "07 47": "BRITISH LEGEND", "0B 00": "LO-FI", "0B 10": "NOISY", "0B 20": "DIGITAL TURNTABLE",
    "0B 30": "BIT CRUSHER", "0D 28": "WAVE FOLDER" },
  "MODULATION": {
    "03 00": "G CHORUS", "03 10": "2 MODULATOR", "03 20": "SPX CHORUS", "03 30": "SYMPHONIC",
    "03 40": "ENSEMBLE DETUNE", "04 00": "VCM FLANGER", "04 10": "CLASSIC FLANGER", "04 20": "TEMPO FLANGER",
    "04 30": "DYNAMIC FLANGER", "04 08": "CONTROL FLANGER", "05 00": "VCM PHASER MONO",
    "05 10": "VCM PHASER STEREO", "05 20": "TEMPO PHASER", "05 30": "DYNAMIC PHASER", "05 18": "CONTROL PHASER",
    "06 00": "AUTO PAN", "06 10": "TREMOLO", "0A 00": "VCM AUTO WAH", "0A 10": "VCM TOUCH WAH",
    "0A 20": "VCM PEDAL WAH", "0C 00": "RING MODULATOR", "0C 10": "DYNAMIC RING MODULATOR",
    "0C 38": "SPIRALIZER P", "0C 39": "TEMPO SPIRALIZER P", "0C 3A": "SPIRALIZER F",
    "0C 3B": "TEMPO SPIRALIZER F", "0C 60": "TECH MODULATION" },
  "OTHER": {
    "06 20": "ROTARY SPEAKER 1", "06 30": "ROTARY SPEAKER 2", "0C 20": "DYNAMIC FILTER", "0C 30": "AUTO SYNTH",
    "0C 40": "ISOLATOR", "0C 50": "SLICE", "0C 70": "VINYL BREAK", "0C 7C": "BEAT REPEAT", "0D 00": "VCM EQ 501",
    "0D 08": "PRESENCE", "0D 10": "HARMONIC ENHANCER", "0D 18": "STEREOPHONIC OPTIMIZER",
    "0D 20": "TALKING MODULATOR", "0D 2A": "VCM MINI BOOSTER", "0D 30": "DAMPER RESONANCE",
    "0D 40": "PITCH CHANGE", "0D 70": "NOISE GATE+COMP+EQ" }
};

const tracks = document.getElementById("tracks");   // row 0 is the names, row t + 1 is track t
const status = document.getElementById("status");
const master = document.getElementById("master");
const patterns = document.getElementById("patterns");   // row 0 is the names, row t + 1 is track t
let output = null;
let selected = null;
const effectOn = [];

for (let t = 0; t < 11; t++) {
  const row = tracks.insertRow();
  row.insertCell().textContent = String(t + 1);   // # = track number 1-11, also its MIDI channel
  row.insertCell().textContent = TRACKS[t];
  // Mode (col 3 here) is empty except on Synth 1, Synth 2 and DX
  // Mode (col 3 here) and Pitch (col 4) do not apply to every track: those cells are empty
  for (let col = 1; col < 18; col++) {
    row.insertCell().textContent = (col === 3 && !hasMode(t)) || (col === 4 && hasMode(t)) ? "" : "?";
  }
}

// Messages we send (all only read):
// F0 43 30 7F 1C 0C 01 10 27 F7  which track is selected? (01 10 2C: which Synth key?)
// F0 43 30 7F 1C 0C 30 5t 00 F7  what is the volume of track tt? (30 5t 01: the pan)
// F0 43 30 7F 1C 0C 30 43 00 F7  what is the master effect (Master Effect 1) type?
// F0 43 30 7F 1C 0C 30 5t aa F7  pattern settings of track tt: 0F selected pattern, 29 mute, 16-20 pattern 1-6 length
// F0 43 30 7F 1C 0C 30 40 aa F7  project: 76 tempo, 7C swing, 68 solo, 7F key, 7E scale, 66 volume
// F0 43 30 7F 1C 0C 01 10 aa F7  15 which project is loaded (0-7)? 02 the battery level (0-100)? 20 playing?
// F0 43 30 7F 1C 0C 31 2t 15 F7  what is the FX LEVEL of track tt?
// F0 43 30 7F 1C 0C 31 3t 03 F7  what is the Filter of track tt?
// F0 43 20 7F 1C 0C 11 02 tt F7  send me the sound of track tt
function askSelected() {
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x01, 0x10, 0x27, 0xF7]);
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x01, 0x10, 0x2C, 0xF7]);
}
function askVolumeAndPan(t) {
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x30, 0x50 + t, 0x00, 0xF7]);
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x30, 0x50 + t, 0x01, 0xF7]);
}
function askMaster() {
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x30, 0x43, 0x00, 0xF7]);
}
function askPatterns(t) {
  for (const a of [0x0F, 0x29, 0x16, 0x18, 0x1A, 0x1C, 0x1E, 0x20]) {
    output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x30, 0x50 + t, a, 0xF7]);
  }
}
function askProject() {
  for (const a of [0x76, 0x7C, 0x68, 0x7F, 0x7E, 0x66]) {
    output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x30, 0x40, a, 0xF7]);
  }
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x01, 0x10, 0x15, 0xF7]);
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x01, 0x10, 0x20, 0xF7]);
  askBattery();
}
function askTypes() {
  for (let t = 0; t < 7; t++) output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x01, 0x10 + t, 0x3C, 0xF7]);
}
function askBattery() {
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x01, 0x10, 0x02, 0xF7]);
}
function askFxLevel(t) {
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x31, 0x20 + t, 0x15, 0xF7]);
}
function askFilter(t) {
  output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x31, 0x30 + t, 0x03, 0xF7]);
}
function askSound(t) {
  output.send([0xF0, 0x43, 0x20, 0x7F, 0x1C, 0x0C, 0x11, 0x02, t, 0xF7]);
}

// texts[t][col] is what row t, column col of ALL TRACKS shows.
// The selected track's row is shown in <strong>.
// A text with several lines (the Sampler's samples) gets a <br> between the lines.
// Column 17 (Mono/Poly Mode) was added later and is shown after Sound: ORDER is the order of the columns on the page.
const texts = TRACKS.map((name, t) => [name, "?", "?", hasMode(t) ? "" : "?", ...Array(13).fill("?"),
  hasMode(t) ? "?" : ""]);
const ORDER = [0, 1, 2, 17, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
// METERS: the value columns also show a bar, so the page can be scanned at a glance.
// Range of each column [lowest, highest] as the page shows the value (see the Data List):
// a range from below 0 to above 0 is drawn from the centre (bipolar), any other from the left.
const METER_RANGES = {
  3: [-24, 24],          // Pitch, semitones
  4: [-63, 63],          // Pan, L63 ... C ... R63
  5: [0, 127],           // Volume
  6: [-64, 63],          // Attack, an offset on the tracks (0 - 127 on the Sampler's keys, see below)
  7: [-64, 63],          // Decay, the same
  8: [-12, 12],          // EQ High, dB
  9: [-12, 12],          // EQ Low, dB
  10: [-256, 256],       // Filter: below 0 low pass, above 0 high pass
  11: [-6, 41.625],      // Resonance, dB (stored 0 - 127, 16 = 0 dB, 0.375 dB a step)
  14: [0, 127],          // FX level
  15: [0, 127],          // Reverb send
  16: [0, 127],          // Delay send
};
const SAMPLER_KEY_RANGES = { 6: [0, 127], 7: [0, 127] };   // Attack and Decay times of a Sampler key

// The number behind a shown value: "C" = 0, "L20" = -20, "R20" = 20, "+4 dB" = 4. "?" and "" have none.
function meterValue(text) {
  if (text === "C") return 0;
  if (/^[LR]\d+$/.test(text)) return (text[0] === "L" ? -1 : 1) * Number(text.slice(1));
  const value = parseFloat(text);
  return Number.isNaN(value) ? null : value;
}

// The bar for one value of column col of track t, as HTML: a box with a dark fill. A range from below 0 to
// above 0 (bipolar) has a line at 0 and fills from there; any other fills from the left. Empty if no bar.
function meterHtml(t, col, text) {
  return barHtml((t === 10 && SAMPLER_KEY_RANGES[col]) || METER_RANGES[col], text);
}
function barHtml(range, text) {
  const value = meterValue(text);
  if (!range || value === null) return "";
  const [low, high] = range;
  const percent = v => Math.min(100, Math.max(0, (v - low) / (high - low) * 100));
  const bipolar = low < 0 && high > 0;
  const from = bipolar ? percent(0) : 0, to = percent(value);
  const fill = `<span class="fill" style="left: ${Math.min(from, to)}%; width: ${Math.abs(to - from)}%"></span>`;
  return `<span class="bar">${fill}${bipolar ? `<span class="zero" style="left: ${from}%"></span>` : ""}</span>`;
}
function escapeHtml(text) {
  const span = document.createElement("span");
  span.textContent = text;
  return span.innerHTML;
}

function setCell(t, col, text) {
  texts[t][col] = text;
  const cell = tracks.rows[t + 1].cells[ORDER.indexOf(col) + 1];   // cell 0 is the track number
  // ALL TRACKS shows only the bar in the value columns; a text with several lines (the Sampler's keys)
  // gets one line each, with a <br> between them.
  cell.innerHTML = text.split("\n").map(line => meterHtml(t, col, line) || escapeHtml(line)).join("<br>");
  if (t === selected) cell.innerHTML = "<strong>" + cell.innerHTML + "</strong>";
  if (t === selected) showSelectedTable();
  if (col === 2) showPatternRow(t);
}
function showSelected(t) {
  const before = selected;
  selected = t;
  for (const row of [before, t]) {
    if (row === null) continue;
    const number = tracks.rows[row + 1].cells[0];
    number.textContent = String(row + 1);
    if (row === selected) number.innerHTML = "<strong>" + number.innerHTML + "</strong>";
    for (let col = 0; col < 18; col++) setCell(row, col, texts[row][col]);
    showPatternRow(row);
  }
}

// PATTERNS: per track the sound (as in ALL TRACKS; on the Sampler the selected Synth key's sample),
// the selected pattern (0-5, shown 1-6), the length in steps of each of the 6 patterns,
// mute, and the note it is playing. Solo is one track or none. The selected track's row is in <strong>.
const DOT = "\u25CF";   // a filled circle, shown for Mute and Solo when on
let selectedKey = 0;   // the Sampler's selected Synth key, 0-6
const pattern = [];
const lengths = TRACKS.map(() => []);
const muted = [];
const playingNote = [];
const noteShown = [];
let solo = null;   // 0 = no solo, n = track n - 1, null = not read yet
let tempo = "?", swing = "?", playing = null;   // null: not known yet
for (let t = 0; t < 11; t++) patterns.insertRow();
function showPatternRow(t) {
  const p = pattern[t];
  // The Sampler has one sample per Synth key: show the selected key's
  const sounds = (texts[t][2] || "").split("\n");
  const values = [String(t + 1), texts[t][0], sounds.length === 7 ? sounds[selectedKey] : sounds[0],
    p === undefined ? "?" : String(p + 1),   // shown as a bar, see below
    lengths[t][p] === undefined ? "?" : String(lengths[t][p]),
    muted[t] === undefined ? "?" : muted[t] ? DOT : "",
    solo === null ? "?" : solo === t + 1 ? DOT : "", playingNote[t] || ""];
  const row = patterns.rows[t + 1];
  row.innerHTML = "";
  for (const [i, value] of values.entries()) {
    const cell = row.insertCell();
    cell.textContent = value;
    if ((i === 5 || i === 6) && value === DOT) cell.className = "onoff";   // Mute and Solo
    if (i === 5 || i === 6) cell.align = "center";
    if (i === 3 && p !== undefined) cell.innerHTML = patternBar(p);
    if (t === selected) cell.innerHTML = "<strong>" + cell.innerHTML + "</strong>";
  }
}
// The table at the top: Project, Tempo, Swing, Transport, Key, Scale, Project volume, Battery.
// A value with a range gets a bar.
// F0 43 1n 7F 1C 0C 01 10 15 pp F7: project pp + 1 is loaded; 01 10 02 vv: the battery is at vv %.
function projectCell(i, text, range) {
  const cell = document.getElementById("project").cells[i];
  cell.innerHTML = range ? `${barHtml(range, text)}<span class="value">${escapeHtml(text)}</span>` : escapeHtml(text);
}
function onProjectState(d) {
  // F0 43 1n 7F 1C 0C 01 1t 3C vv F7: track tt is of type vv (asked on connect, and sent when it changes)
  if (d[6] === 0x01 && d[7] >> 4 === 1 && (d[7] & 0x0F) <= 6 && d[8] === 0x3C) setType(d[7] & 0x0F, d[9]);
  if (d[6] === 0x01 && d[7] === 0x10 && d[8] === 0x15) projectCell(0, String(d[9] + 1));
  // 01 10 20 vv: the sequencer is playing (01) or stopped (00); sent on play and stop, and asked on connect
  if (d[6] === 0x01 && d[7] === 0x10 && d[8] === 0x20) { playing = d[9] === 1; showTransport(); }
  if (d[6] === 0x01 && d[7] === 0x10 && d[8] === 0x02) projectCell(7, d[9] + "%", [0, 100]);
}
setInterval(() => { if (output) askBattery(); }, 60000);
function setType(t, type) {
  if (trackType[t] === type) return;
  trackType[t] = type;
  setCell(t, 0, trackName(t));
  setCell(t, 17, hasMode(t) ? "?" : "");
  setCell(t, 3, hasMode(t) ? "" : "?");
  showPatternRow(t);
  askSound(t);   // Pitch, Mode, Attack and Decay depend on the type
}   // the battery level is not sent by itself
// The selected pattern as a bar of 6 segments, one per pattern, the selected one filled. The number is in the
// title (shown when the mouse rests on it) and read out by screen readers.
function patternBar(p) {
  const fill = `<span class="fill" style="left: ${p * 100 / 6}%; width: ${100 / 6}%"></span>`;
  return `<span class="bar patterns" role="img" title="Pattern ${p + 1}" aria-label="Pattern ${p + 1}">${fill}</span>`;
}
function showTransport() {
  projectCell(1, tempo);
  projectCell(2, swing);
  projectCell(3, playing === null ? "?" : playing ? "Playing" : "Stopped");
}
// Note numbers as the Data List writes them: 0 = C-2, 60 = C3.
function noteName(n) {
  return ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"][n % 12] + (Math.floor(n / 12) - 2);
}
for (let t = 0; t < 11; t++) showPatternRow(t);

// SELECTED TRACK: three tables (part1 - part3), each showing these columns of ALL TRACKS for the selected track.
// For the Sampler they show the sample on the selected Synth key (the lines of the other keys are left out).
const SELECTED_PARTS = [[0, 1, 2, 17], [3, 4, 5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15, 16]];
function showSelectedTable() {
  document.getElementById("key").textContent = selected === 10 ? "Sampler: Synth key " + (selectedKey + 1) : "";
  SELECTED_PARTS.forEach((part, i) => {
    const values = document.getElementById("part" + (i + 1)).rows[1].cells;
    const first = i === 0 ? 1 : 0;   // part1 starts with the track number
    if (i === 0) values[0].textContent = String(selected + 1);
    part.forEach((col, j) => {
      const lines = texts[selected][col].split("\n");
      const line = lines.length === 7 ? lines[selectedKey] : lines[0];
      // SELECTED TRACK shows the bar, then the exact value
      const bar = meterHtml(selected, col, line);
      values[first + j].innerHTML = bar ? `${bar}<span class="value">${escapeHtml(line)}</span>` : escapeHtml(line);
    });
  });
}

// Names are 7-bit encoded: in each group of 8 bytes, the first byte holds the top bit of the other 7.
function decodeName(bytes) {
  const chars = [];
  for (let i = 0; i < bytes.length; i += 8) {
    for (let j = 1; j < 8 && i + j < bytes.length; j++) {
      chars.push(bytes[i + j] | (((bytes[i] >> (7 - j)) & 1) << 7));
    }
  }
  const end = chars.indexOf(0);
  return new TextDecoder().decode(new Uint8Array(end < 0 ? chars : chars.slice(0, end))).trim();
}

// Pitch is -24 ... +24 and Attack/Decay -64 ... +63, sent with 40 hex = 0. Pan is L63 ... C ... R63 (40 hex = C).
// Filter (the LP-HP filter cutoff) is -256 ... +256, sent as 0 - 512: below 0 low-pass, above 0 high-pass.
// Resonance is -6 ... 41.625 dB, sent as 0 - 127 (16 = 0 dB, 0.375 dB a step).
// Mono/Poly Mode of Synth 1, Synth 2 and DX (31 1t 23, and CC26 from Sound Design knob 2), as the Data List writes it
const MONO_POLY = ["Mono", "Poly", "Chord"];
function signed(v, middle = 64) {
  return v > middle ? "+" + (v - middle) : String(v - middle);
}
// EQ High and EQ Low are -12 ... +12 dB: on a track sent as 28 - 58 hex (0.5 dB a step),
// on a Sampler key as 20 - 60 hex (0.375 dB a step); 40 hex = 0 dB.
function eq(v, step) {
  const db = (v - 64) * step;
  return (db > 0 ? "+" : "") + db + " dB";
}
function resonance(v) {
  return (v - 16) * 0.375 + " dB";
}
function pan(v) {
  return v < 64 ? "L" + (64 - v) : v > 64 ? "R" + (v - 64) : "C";
}

// The category and name of an effect type. A type not in the list shows its number.
function effect(data) {
  const key = [data[0], data[1]].map(b => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
  if (key === "00 00") return ["", "No effect"];
  for (const category in EFFECTS) if (EFFECTS[category][key]) return [category, EFFECTS[category][key]];
  return ["?", "type " + key];
}

// The answer to "send me the sound of track tt" is a set of blocks
// F0 43 0n 7F 1C (count) 0C 31 bt 00 (data) (checksum) F7.
// b = 0: bytes 00-63 name, byte 65 engine, byte 67 category number
// b = 1: byte 1C pitch (Note Shift, the Pitch knob of a drum track), byte 19 reverb send, byte 1A delay send,
//        byte 29 bit 0 = effect on/off. Synth 1, Synth 2 and DX have no Pitch knob.
//        byte 4D EQ High, byte 48 EQ Low (Sound Design page 3)
//        Attack and Decay (Sound Design page 2): drum tracks bytes 2C and 2D, Synth 1 and 2 bytes 2C and 00
//        (Decay/Release), DX bytes 01 and 02 (Carrier Attack and Decay).
// b = 2: bytes 00-01 effect type (the Single effect; the Data List calls it Insertion A),
//        bytes 15-16 FX LEVEL (SINGLE EFFECT PARAMETER 1, the FX LEVEL slider in SINGLE mode, 0 - 127; 7 bits each)
// b = 3: Insertion B, always the LP-HP FILTER: bytes 03-04 Filter (cutoff, 7 bits each), byte 06 Resonance.
// The Sampler (track 10) has no sound name: it plays 7 samples, one per Synth key (see showSample).
function showBlock(b, t, data) {
  if (b === 0 && t !== 10) {
    const name = decodeName(data.slice(0, 0x64));
    const list = CATEGORIES[data[0x65]];
    setCell(t, 1, !name ? "none" : list ? list[data[0x67]] : "unknown");
    setCell(t, 2, name || "none");
  }
  if (b === 1) {
    if (t <= 9 && !hasMode(t)) setCell(t, 3, signed(data[0x1C]));   // drum Pitch (Note Shift)
    if (hasMode(t)) setCell(t, 3, "");   // no Pitch: empty (a field that does not apply is left empty)
    if (hasMode(t)) setCell(t, 17, MONO_POLY[data[0x23]] || "?");   // Mode (Mono/Poly Mode)
    const [attack, decay] = trackType[t] === 2 ? [0x2C, 0x00] : trackType[t] === 4 ? [0x01, 0x02] : [0x2C, 0x2D];
    if (t <= 9) setCell(t, 6, signed(data[attack]));
    if (t <= 9) setCell(t, 7, signed(data[decay]));
    setCell(t, 15, String(data[0x19]));
    setCell(t, 16, String(data[0x1A]));
    if (t <= 9) setCell(t, 8, eq(data[0x4D], 0.5));
    if (t <= 9) setCell(t, 9, eq(data[0x48], 0.5));
    effectOn[t] = (data[0x29] & 1) === 1;
  }
  if (b === 2) {
    const [category, name] = effect(data);
    setCell(t, 12, category);
    setCell(t, 13, name + (effectOn[t] === false ? " (off)" : ""));
    if (data.length > 0x16) setCell(t, 14, String(data[0x15] * 128 + data[0x16]));
  }
  if (b === 3) setCell(t, 10, signed(data[3] * 128 + data[4], 256));
  if (b === 3) setCell(t, 11, resonance(data[6]));
}

// The same answer for the Sampler also has, for each Synth key k + 1 (k = 0-6):
// F0 43 0n 7F 1C (count) 0C 41 kA 00 (data) (checksum) F7: bytes 03-04 the preset sample number - 1 (7 bits each),
//   byte 0B the pan, byte 2E the volume (Element Level), byte 4F the pitch (Coarse Tune),
//   byte 33 the attack (AEG Attack Time), byte 37 the decay (AEG Release Time; 34 is AEG Decay 1 Time).
//   On the Sampler, the Pitch, Pan, Volume, Attack and Decay knobs change these, for the selected key.
// F0 43 0n 7F 1C (count) 0C 42 kA 00 (data) (checksum) F7: byte 39 EQ High (EQ 2 Gain), byte 36 EQ Low (EQ 1 Gain)
// F0 43 0n 7F 1C (count) 0C 50 kA 00 (data) (checksum) F7: bytes 00-57 the sample name. An empty key has no name.
// The sample categories, by the number of their first preset sample:
const SAMPLE_CATEGORIES = [
  [1, "Vocal Count"], [25, "Vocal Phrase / Chant"], [76, "Singing Vocal"], [99, "Robotic Vocal / Effect"],
  [120, "Riser"], [137, "Laser / Sci-Fi"], [197, "Impact"], [209, "Noise / Distorted Sound"],
  [243, "Ambient / Soundscape"], [255, "SFX"], [269, "Scratch"], [293, "Nature / Animals"],
  [301, "Hit / Stab / Musical Instrument Sound"], [320, "Percussion"], [391, "Recorded Sound"]
];
const sampleNumbers = [];
const sampleNames = ["", "", "", "", "", "", ""];
const sampleCategories = ["", "", "", "", "", "", ""];
const samplePitches = ["", "", "", "", "", "", ""];
const samplePans = ["", "", "", "", "", "", ""];
const sampleVolumes = ["", "", "", "", "", "", ""];
const sampleAttacks = ["", "", "", "", "", "", ""];
const sampleDecays = ["", "", "", "", "", "", ""];
const sampleEqHighs = ["", "", "", "", "", "", ""];
const sampleEqLows = ["", "", "", "", "", "", ""];
function showSampleEq(k, address, v) {
  if (address === 0x39) sampleEqHighs[k] = eq(v, 0.375);
  if (address === 0x36) sampleEqLows[k] = eq(v, 0.375);
  setCell(10, 8, sampleEqHighs.join("\n"));
  setCell(10, 9, sampleEqLows.join("\n"));
}
function showSampleKnob(k, address, v) {
  if (address === 0x4F) samplePitches[k] = signed(v);
  if (address === 0x0B) samplePans[k] = pan(v);
  if (address === 0x2E) sampleVolumes[k] = String(v);
  if (address === 0x33) sampleAttacks[k] = String(v);
  if (address === 0x37 || address === 0x34) sampleDecays[k] = String(v);
  setCell(10, 3, samplePitches.join("\n"));
  setCell(10, 4, samplePans.join("\n"));
  setCell(10, 5, sampleVolumes.join("\n"));
  setCell(10, 6, sampleAttacks.join("\n"));
  setCell(10, 7, sampleDecays.join("\n"));
}
function showSample(k, data) {
  const name = decodeName(data.slice(0, 0x58));
  let category = "";   // an empty key has no sample: its cells are left empty
  if (name) for (const [first, c] of SAMPLE_CATEGORIES) if (sampleNumbers[k] >= first) category = c;
  sampleNames[k] = name;
  sampleCategories[k] = category;
  setCell(10, 1, sampleCategories.join("\n"));
  setCell(10, 2, sampleNames.join("\n"));
}

// Every MIDI message from the SEQTRAK comes here. Yamaha SysEx messages (F0 43 .. 7F 1C ..) and
// ordinary channel messages (knobs, notes, play/stop) are handled by the functions below.
function onMessage(event) {
  const d = event.data;
  const yamaha = d[0] === 0xF0 && d[1] === 0x43 && d[3] === 0x7F && d[4] === 0x1C;
  if (yamaha && d[2] >> 4 === 0) onBulk(d);
  if (yamaha && d[2] >> 4 === 1) {
    onSelect(d);
    onEffectChange(d);
    onSoundSetting(d);
    onPatternChange(d);
    onProjectState(d);
  }
  if (!yamaha) {
    onKnob(d);
    onMasterSlider(d);
    onProjectLoad(d);
    onPlay(d);
    onSoundChange(d);
  }
}

// Bulk blocks: F0 43 0n 7F 1C (count) 0C aa bb cc (data) (checksum) F7, the answers to askSound.
function onBulk(d) {
  // A block of a track's sound (see showBlock)
  if (d[8] === 0x31 && (d[9] & 0x0F) <= 10 && d[10] === 0x00) {
    showBlock(d[9] >> 4, d[9] & 0x0F, d.slice(11, -2));
  }

  // A sample of the Sampler (see showSample)
  if (d[8] === 0x41 && (d[9] & 0x0F) === 10 && d[9] >> 4 <= 6 && d[10] === 0x00) {
    sampleNumbers[d[9] >> 4] = d[14] * 128 + d[15] + 1;
    for (const address of [0x0B, 0x2E, 0x4F, 0x33, 0x37]) showSampleKnob(d[9] >> 4, address, d[11 + address]);
  }
  if (d[8] === 0x42 && (d[9] & 0x0F) === 10 && d[9] >> 4 <= 6 && d[10] === 0x00) {
    for (const address of [0x39, 0x36]) showSampleEq(d[9] >> 4, address, d[11 + address]);
  }
  if (d[8] === 0x50 && (d[9] & 0x0F) === 10 && d[9] >> 4 <= 6 && d[10] === 0x00) {
    showSample(d[9] >> 4, d.slice(11, -2));
  }
}

// Parameter Changes from here on: F0 43 1n 7F 1C 0C aa bb cc (value) F7.

// Track and Synth key select
function onSelect(d) {
  // F0 43 1n 7F 1C 0C 01 10 27 tt F7: track tt was selected
  if (d[6] === 0x01 && d[7] === 0x10 && d[8] === 0x27) showSelected(d[9]);

  // F0 43 1n 7F 1C 0C 01 10 2C k F7: Synth key k + 1 was pressed (k = 0-6)
  if (d[6] === 0x01 && d[7] === 0x10 && d[8] === 0x2C && d[9] <= 6) {
    selectedKey = d[9];
    showPatternRow(10);
    if (selected !== null) showSelectedTable();
  }
}

// Effects: the track's Single effect and the master effect
function onEffectChange(d) {
  // When you turn the FX knob (SINGLE): F0 43 1n 7F 1C 0C 31 2t 00 mm ll F7, the new effect type of track tt
  if (d[6] === 0x31 && d[7] >> 4 === 2 && (d[7] & 0x0F) <= 10 && d[8] === 0x00) {
    showBlock(2, d[7] & 0x0F, d.slice(9, 11));
    askFxLevel(d[7] & 0x0F);   // a new effect comes with its own FX LEVEL
  }

  // F0 43 1n 7F 1C 0C 31 2t 15 mm ll F7: the FX LEVEL of track tt, when you move the FX LEVEL slider
  // in SINGLE mode (it also sends CC107 with the same value), or the answer to askFxLevel
  if (d[6] === 0x31 && d[7] >> 4 === 2 && (d[7] & 0x0F) <= 10 && d[8] === 0x15) {
    setCell(d[7] & 0x0F, 14, String(d[9] * 128 + d[10]));
  }

  // MASTER: F0 43 1n 7F 1C 0C 30 43 00 mm ll F7, the master effect type
  // (FX knob in MASTER mode, or the answer to askMaster)
  if (d[6] === 0x30 && d[7] === 0x43 && d[8] === 0x00) {
    const [category, name] = effect(d.slice(9, 11));
    master.cells[0].textContent = category;
    master.cells[1].textContent = name;
  }
}

// Sound settings sent as Parameter Changes: the Sampler's knobs (per key), Volume, Pan and Filter
function onSoundSetting(d) {
  // Pitch, Pan or Volume knob on the Sampler: F0 43 1n 7F 1C 0C 41 kA aa vv F7,
  // for the sample on Synth key k + 1
  if (d[6] === 0x41 && (d[7] & 0x0F) === 10 && d[7] >> 4 <= 6) {
    showSampleKnob(d[7] >> 4, d[8], d[9]);
  }

  // F0 43 1n 7F 1C 0C 30 5t 00 vv F7: the volume of track tt (30 5t 01: the pan), the answer to askVolumeAndPan
  if (d[6] === 0x30 && d[7] >> 4 === 5 && (d[7] & 0x0F) <= 9) {
    if (d[8] === 0x00) setCell(d[7] & 0x0F, 5, String(d[9]));
    if (d[8] === 0x01) setCell(d[7] & 0x0F, 4, pan(d[9]));
  }

  // EQ knobs on the Sampler: F0 43 1n 7F 1C 0C 42 kA aa vv F7, for the sample on Synth key k + 1
  if (d[6] === 0x42 && (d[7] & 0x0F) === 10 && d[7] >> 4 <= 6) {
    showSampleEq(d[7] >> 4, d[8], d[9]);
  }

  // F0 43 1n 7F 1C 0C 31 3t 03 mm ll F7: the Filter of track tt, the answer to askFilter
  if (d[6] === 0x31 && d[7] >> 4 === 3 && (d[7] & 0x0F) <= 10 && d[8] === 0x03) {
    setCell(d[7] & 0x0F, 10, signed(d[9] * 128 + d[10], 256));
  }
}

// PATTERNS and the project's tempo, swing and solo
function onPatternChange(d) {
  // F0 43 1n 7F 1C 0C 30 5t aa ... F7, sent when you change it on the device, or the answer to askPatterns.
  // 0F = selected pattern 0-5 (the global pattern select sends it for all tracks), 29 = mute (7D on, 00 off),
  // 16, 18, ... 20 = length of pattern 1-6 in steps (2 bytes, 7 bits each).
  // Ask the length again after a pattern change.
  if (d[6] === 0x30 && d[7] >> 4 === 5 && (d[7] & 0x0F) <= 10) {
    const t = d[7] & 0x0F;
    if (d[8] === 0x0F) {
      pattern[t] = d[9];
      output.send([0xF0, 0x43, 0x30, 0x7F, 0x1C, 0x0C, 0x30, 0x50 + t, 0x16 + 2 * d[9], 0xF7]);
    }
    if (d[8] === 0x29) muted[t] = d[9] !== 0;
    if (d[8] >= 0x16 && d[8] <= 0x20 && d[8] % 2 === 0) lengths[t][(d[8] - 0x16) / 2] = d[9] * 128 + d[10];
    showPatternRow(t);
  }

  // Project: F0 43 1n 7F 1C 0C 30 40 aa ... F7:
  // 76 tempo (2 bytes), 7C swing (2 bytes, 128 = 0), 68 solo (0 off, n = track n - 1)
  if (d[6] === 0x30 && d[7] === 0x40) {
    if (d[8] === 0x76) tempo = String(d[9] * 128 + d[10]);
    if (d[8] === 0x7C) swing = signed(d[9] * 128 + d[10], 128);
    if (d[8] === 0x7F) projectCell(4, signed(d[9]));                  // Key: 40 - 4B hex = 0 - +11
    if (d[8] === 0x7E) projectCell(5, "Scale " + (d[9] + 1));         // Scale 1 - 8
    if (d[8] === 0x66) projectCell(6, String(d[9]), [0, 127]);        // Volume 0 - 127
    if (d[8] === 0x68) {
      const before = solo;
      solo = d[9];
      if (before === null) for (let t = 0; t < 11; t++) showPatternRow(t);   // the first answer: all rows
      if (before) showPatternRow(before - 1);
      if (solo) showPatternRow(solo - 1);
    }
    showTransport();
  }
}

// Knobs that send a Control Change (CC) on the track's channel tt
function onKnob(d) {
  // Attack and Decay knobs: CC73 and CC75 on channel tt (not the Sampler: its knobs are per key, see above)
  // Filter knob: CC74 on channel tt, but its value is not the one stored (0 - 512), so ask for that.
  // Resonance knob: CC71 on channel tt, the same value as stored.
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 9 && d[1] === 73) setCell(d[0] & 0x0F, 6, signed(d[2]));
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 9 && d[1] === 75) setCell(d[0] & 0x0F, 7, signed(d[2]));
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 10 && d[1] === 74) askFilter(d[0] & 0x0F);
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 10 && d[1] === 71) setCell(d[0] & 0x0F, 11, resonance(d[2]));

  // EQ High and EQ Low knobs: CC20 and CC21 on channel tt (not the Sampler: its EQ is per key)
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 9 && d[1] === 20) setCell(d[0] & 0x0F, 8, eq(d[2], 0.5));
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 9 && d[1] === 21) setCell(d[0] & 0x0F, 9, eq(d[2], 0.5));

  // Pitch knob of a drum track: CC25 on channel tt (tt = 0-6)
  // Volume, Pan, Reverb send and Delay send knobs: CC7, CC10, CC91 and CC94 on channel tt
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 6 && trackType[d[0] & 0x0F] !== 2 && d[1] === 25) {
    setCell(d[0] & 0x0F, 3, signed(d[2]));
  }
  // Mode knob of a Synth track or DX: CC26 = 0 Mono, 1 Poly, 2 Chord on channel tt
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 9 && hasMode(d[0] & 0x0F) && d[1] === 26) {
    setCell(d[0] & 0x0F, 17, MONO_POLY[d[2]] || "?");
  }
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 9 && d[1] === 7) setCell(d[0] & 0x0F, 5, String(d[2]));
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 9 && d[1] === 10) setCell(d[0] & 0x0F, 4, pan(d[2]));
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 10 && d[1] === 91) setCell(d[0] & 0x0F, 15, String(d[2]));
  if (d[0] >> 4 === 0xB && (d[0] & 0x0F) <= 10 && d[1] === 94) setCell(d[0] & 0x0F, 16, String(d[2]));
}

// MASTER touch sliders (0 - 127), on channel 1: FX LEVEL = CC102, page 2 HIGH PASS = CC103 and REPEATER = CC104
// (master effect parameters 2 and 3), page 1 HIGH PASS = CC105, page 1 REPEATER = CC106.
// In SINGLE mode the sliders send CC107 - 109 on the track's channel instead.
const MASTER_SLIDERS = { 102: 2, 103: 3, 104: 4, 105: 5, 106: 6 };
function onMasterSlider(d) {
  if (d[0] === 0xB0 && MASTER_SLIDERS[d[1]]) {
    const text = String(d[2]);   // the bar, the value below it
    master.cells[MASTER_SLIDERS[d[1]]].innerHTML = `${barHtml([0, 127], text)}<span class="value">${text}</span>`;
  }
}

// Loading another project silences everything: All Sound Off (CC120) on channels 1 - 11, the last on channel 11.
// Then read everything again (wait a moment, in case several come at once; stopping playback sends them too).
let readAgain = null;
function onProjectLoad(d) {
  if (d[0] === 0xBA && d[1] === 120) {
    clearTimeout(readAgain);
    readAgain = setTimeout(readAll, 300);
  }
}

// Play, stop and the notes each track plays
function onPlay(d) {
  // Play and stop: MIDI Start (FA), Continue (FB) and Stop (FC)
  if (d[0] === 0xFA || d[0] === 0xFB) { playing = true; showTransport(); }
  if (d[0] === 0xFC) {
    playing = false;
    showTransport();
    for (let t = 0; t < 11; t++) if (playingNote[t]) { playingNote[t] = ""; showPatternRow(t); }
  }

  // Activity: Note On / Note Off on channel tt while track tt plays. Drum notes are very short, so a note stays
  // shown for at least 150 ms.
  if (d[0] >> 4 === 0x9 && (d[0] & 0x0F) <= 10 && d[2] > 0) {
    const t = d[0] & 0x0F;
    playingNote[t] = noteName(d[1]);
    noteShown[t] = performance.now();
    showPatternRow(t);
  }
  if ((d[0] >> 4 === 0x8 || (d[0] >> 4 === 0x9 && d[2] === 0)) && (d[0] & 0x0F) <= 10) {
    const t = d[0] & 0x0F, name = noteName(d[1]);
    setTimeout(() => {
      if (playingNote[t] === name) { playingNote[t] = ""; showPatternRow(t); }
    }, Math.max(0, 150 - (performance.now() - noteShown[t])));
  }
}

// A sound change is Bank Select (CC0, CC32) then Program Change, on channel tt for track tt.
// A Sampler sample change comes on channel k (the Synth key) with CC0 = 62, so then ask for the Sampler.
// The SEQTRAK answers in about 15 ms.
const bank = [];
function onSoundChange(d) {
  if (d[0] >> 4 === 0xB && d[1] === 0) bank[d[0] & 0x0F] = d[2];
  // A DrumKit key's sound change comes on channel k (the key) with CC0 = 32 + the drum track, so ask for that track.
  if (d[0] >> 4 === 0xC && (d[0] & 0x0F) <= 10) {
    const b = bank[d[0] & 0x0F];
    askSound(b === 62 ? 10 : b >= 32 && b <= 38 ? b - 32 : d[0] & 0x0F);
  }
}

// Connect when the page opens. Chrome asks for MIDI permission the first time only.
// Press the button if the SEQTRAK was plugged in after the page opened.
document.getElementById("connect").onclick = connect;
connect();

async function connect() {
  const access = await navigator.requestMIDIAccess({ sysex: true });
  const input = [...access.inputs.values()].find(port => port.name.includes("SEQTRAK"));
  output = [...access.outputs.values()].find(port => port.name.includes("SEQTRAK"));
  if (!input || !output) {
    status.textContent = "No SEQTRAK found.";
    return;
  }
  input.onmidimessage = onMessage;
  status.textContent = "Connected.";
  readAll();
}

// Ask for everything the page shows. The master slider values are only sent when a slider moves,
// so they go back to "?".
function readAll() {
  for (let col = 2; col < 7; col++) master.cells[col].textContent = "?";
  askTypes();   // first: the sound answers depend on the type
  askSelected();
  askMaster();
  askProject();
  // One track at a time
  for (let t = 0; t < 11; t++) {
    setTimeout(() => {
      if (t < 10) askVolumeAndPan(t);
      askPatterns(t);
      askSound(t);
    }, t * 150);
  }
}
