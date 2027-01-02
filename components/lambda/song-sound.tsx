/** One song: its words and picture, and how it is played. The music is made as you listen, there is no file. */
export interface Song { id: string; title: string; artist: string; cover: string; tint: string; length: number; lyrics: string[]; bpm: number; chords: number[][]; kick: string; hat: string; tune: string; wave: OscillatorType }

const svg = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">${body}</svg>`)}`;
const times = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");

export const SONGS: Song[] = [
  { id: "tide", title: "Slow Tide", artist: "Ines Roy", tint: "#1c5fa8", length: 204, bpm: 84, wave: "triangle", chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]], kick: "x.....x.x.......", hat: "..x...x...x...x.", tune: "0..2..1...3..2..",
    lyrics: ["The harbor keeps a light for no one", "I count the boats until they blur", "You said the water never hurries", "It only takes its time with her", "So let it in, the slow tide", "So let it out again", "Nothing here is asking why"],
    cover: svg(`<rect width="300" height="300" fill="#0b2e59"/><circle cx="150" cy="128" r="74" fill="#f4e4c1"/>${times(7, (i) => `<path d="M-20 ${150 + i * 23}q42 -26 85 0t85 0 85 0 85 0V320H-20z" fill="${["#9ed2e6", "#6fb4d6", "#4694c3", "#2b76ad", "#1c5c94", "#12477a", "#0b3561"][i]}"/>`)}`) },
  { id: "suns", title: "Paper Suns", artist: "Halden Trio", tint: "#b8480f", length: 187, bpm: 118, wave: "sawtooth", chords: [[50, 57, 62, 65], [55, 59, 62, 65], [48, 55, 60, 64], [57, 60, 64, 67]], kick: "x...x...x...x...", hat: "..x...x...x...xx", tune: "0.1.2...3.2.1...",
    lyrics: ["We cut the morning out of paper", "And hung it where the walls were bare", "A dozen little suns are rising", "Above the kitchen and the stairs", "Burn bright, burn thin", "Hold on to the light we are in", "We can always cut another"],
    cover: svg(`<rect width="300" height="300" fill="#f3e3c8"/>${times(9, (i) => { const x = 60 + (i % 3) * 90, y = 60 + Math.floor(i / 3) * 90, c = ["#e4572e", "#f2a541", "#b8480f"][(i * 2 + Math.floor(i / 3)) % 3]; return `<circle cx="${x}" cy="${y}" r="38" fill="${c}"/><path d="M${x - 38} ${y}a38 38 0 0 1 76 0z" fill="#1d1a16" opacity="${i % 4 === 0 ? 1 : 0}"/>`; })}`) },
  { id: "bus", title: "Night Bus Home", artist: "Mirador", tint: "#6a34c9", length: 231, bpm: 96, wave: "sawtooth", chords: [[45, 52, 57, 60], [41, 48, 57, 60], [48, 55, 59, 64], [43, 50, 59, 62]], kick: "x..x..x...x.x...", hat: "x.x.x.x.x.x.x.xx", tune: "3...2.1.0...1.2.",
    lyrics: ["Last seat at the back, the window cold", "The city folds itself in two", "Every stop is somebody's story", "And none of them are leading to you", "Take me the long way", "Take me past the river", "I am not ready to be home"],
    cover: svg(`<rect width="300" height="300" fill="#150a33"/>${times(11, (i) => `<path d="M${-120 + i * 42} 300L${30 + i * 42} 0h18L${-82 + i * 42} 300z" fill="${["#ff5fa2", "#7c4dff", "#39c6ff"][i % 3]}" opacity="${0.95 - (i % 4) * 0.2}"/>`)}<rect y="206" width="300" height="94" fill="#0c0620"/>${times(6, (i) => `<rect x="${22 + i * 44}" y="228" width="32" height="26" rx="4" fill="${i === 4 ? "#ffd36b" : "#3a2a6b"}"/>`)}`) },
  { id: "glass", title: "Glasshouse", artist: "Oda Lind", tint: "#14714c", length: 198, bpm: 72, wave: "sine", chords: [[52, 59, 64, 67], [48, 55, 64, 67], [55, 59, 62, 66], [50, 57, 62, 66]], kick: "x.......x.......", hat: "......x.......x.", tune: "0.1.2.3.2.1.2...",
    lyrics: ["Something green is growing quiet", "Underneath the winter glass", "You leave the door a little open", "So the colder days can pass", "Grow, grow without me looking", "Grow, and never mind the sky", "There is room for every season"],
    cover: svg(`<rect width="300" height="300" fill="#dfe9d4"/>${times(4, (r) => times(4, (c) => { const x = c * 75, y = r * 75, a = (r + c) % 2; return `<path d="${a ? `M${x} ${y}h75a75 75 0 0 1 -75 75z` : `M${x + 75} ${y + 75}h-75a75 75 0 0 1 75 -75z`}" fill="${["#0f5c3f", "#2f8f5b", "#8dbf7a", "#f0b94a"][(r * 3 + c) % 4]}"/>`; }))}`) },
  { id: "line", title: "Red Line", artist: "The Quays", tint: "#b01e36", length: 176, bpm: 126, wave: "square", chords: [[45, 52, 57, 64], [45, 52, 57, 62], [41, 48, 57, 60], [43, 50, 55, 59]], kick: "x...x...x...x.x.", hat: "..x...x...x...x.", tune: "0.0.3.0.2.0.1.0.",
    lyrics: ["Mind the gap between the two of us", "The doors are closing either way", "I know your station by the color", "I know the words you never say", "Red line, run me under", "Red line, run me through", "End of the line is only a name"],
    cover: svg(`<rect width="300" height="300" fill="#e9e4da"/><path d="M-10 90H110a40 40 0 0 1 40 40v60a40 40 0 0 0 40 40H310" fill="none" stroke="#d4213d" stroke-width="44"/><path d="M-10 150H60a30 30 0 0 1 30 30V310M210 -10V110a30 30 0 0 0 30 30h70" fill="none" stroke="#16130f" stroke-width="20"/><circle cx="150" cy="160" r="15" fill="#e9e4da"/>`) },
  { id: "gold", title: "Marigold", artist: "Lucia Vale", tint: "#a8326b", length: 212, bpm: 108, wave: "triangle", chords: [[53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62], [57, 60, 64, 67]], kick: "x...x..x..x.x...", hat: "x.xx..x.x.xx..x.", tune: "2.3.1..0.2.3...1",
    lyrics: ["Marigold in a coffee can", "Dancing on the window sill", "You turned the radio up louder", "And it is playing in me still", "Oh, stay until the chorus", "Stay until the neighbors sing", "Summer is a borrowed thing"],
    cover: svg(`<rect width="300" height="300" fill="#f7b2c4"/>${times(12, (i) => `<ellipse cx="150" cy="78" rx="27" ry="66" fill="${i % 2 ? "#f5a300" : "#ffc533"}" transform="rotate(${i * 30} 150 150)"/>`)}<circle cx="150" cy="150" r="36" fill="#8a1f4d"/><circle cx="150" cy="150" r="16" fill="#f7b2c4"/>`) },
];

const hertz = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** Plays the songs with the sound engine of the browser. Nothing is created before someone presses play. */
export class Sound {
  state = { track: 2, playing: false, muted: false, started: false };
  position = 0;
  private ctx?: AudioContext;
  private out?: GainNode;
  private bus?: GainNode;
  private ear?: AnalyserNode;
  private data = new Uint8Array(64);
  private hush?: AudioBuffer;
  private timer?: ReturnType<typeof setInterval>;
  private zero = 0;
  private step = 0;
  private heard = new Set<() => void>();

  subscribe = (fn: () => void) => { this.heard.add(fn); return () => { this.heard.delete(fn); }; };
  getState = () => this.state;
  getPosition = () => this.position;
  private tell() { this.heard.forEach((fn) => fn()); }
  private set(next: Partial<Sound["state"]>) { this.state = { ...this.state, ...next }; this.tell(); }

  play(track = this.state.track) {
    this.silence();
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext());
      this.out = ctx.createGain(); this.ear = ctx.createAnalyser(); this.ear.fftSize = 128; this.ear.smoothingTimeConstant = 0.72;
      const squeeze = ctx.createDynamicsCompressor();
      this.out.gain.value = this.state.muted ? 0 : 0.5;
      // The analyser listens before the volume, so the strings still move when the sound is off
      this.ear.connect(this.out); this.out.connect(squeeze); squeeze.connect(ctx.destination);
      this.hush = ctx.createBuffer(1, ctx.sampleRate / 10, ctx.sampleRate);
      const noise = this.hush.getChannelData(0); for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
    }
    void this.ctx.resume();
    if (track !== this.state.track) this.position = 0;
    this.bus = this.ctx.createGain(); this.bus.connect(this.ear!);
    this.zero = this.ctx.currentTime + 0.05 - this.position;
    this.step = Math.ceil(this.position / this.beat(track));
    this.set({ track, playing: true, started: true });
    this.timer = setInterval(this.tick, 60); this.tick();
  }
  pause() { this.silence(); if (this.state.playing) this.set({ playing: false }); }
  toggle(track = this.state.track) { if (this.state.playing && track === this.state.track) this.pause(); else this.play(track); }
  /** Changes the song, and keeps playing if it was. */
  choose(track: number) { const to = (track + SONGS.length) % SONGS.length; if (to === this.state.track) return; if (this.state.playing) this.play(to); else { this.position = 0; this.set({ track: to }); } }
  seek(seconds: number) { this.position = Math.max(0, Math.min(SONGS[this.state.track].length - 1, seconds)); if (this.state.playing) this.play(); else this.tell(); }
  mute(muted: boolean) { if (this.ctx) this.out!.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.02); this.set({ muted }); }
  dispose() { this.pause(); void this.ctx?.close(); this.ctx = undefined; }

  /** How loud the low, middle and high notes are, from 0 to 1. */
  levels(): [number, number, number] {
    if (!this.ear || !this.state.playing) return [0, 0, 0];
    this.ear.getByteFrequencyData(this.data);
    const mean = (a: number, b: number) => { let sum = 0; for (let i = a; i < b; i++) sum += this.data[i]; return sum / (b - a) / 255; };
    return [mean(0, 2), mean(2, 7), mean(7, 30)];
  }
  /** One note of the chord that is playing now. */
  pluck(i: number) { if (!this.ctx || !this.state.playing) return; const s = SONGS[this.state.track], bar = Math.floor(this.position / this.beat() / 16) % 4; this.note(this.ctx.currentTime, s.chords[bar][3 - i] + 24, 0.9, 0.16, "triangle", 4200); }

  private beat(track = this.state.track) { return 60 / SONGS[track].bpm / 4; }
  private silence() {
    clearInterval(this.timer);
    const { bus, ctx } = this; this.bus = undefined;
    if (bus && ctx) { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.025); setTimeout(() => bus.disconnect(), 250); }
  }
  private tick = () => {
    const ctx = this.ctx!, song = SONGS[this.state.track], beat = this.beat();
    this.position = Math.max(0, ctx.currentTime - this.zero);
    if (this.position >= song.length) { this.position = 0; this.play((this.state.track + 1) % SONGS.length); return; }
    // Notes are placed a little ahead, so a busy page does not make them late
    for (; this.step * beat + this.zero < ctx.currentTime + 0.25; this.step++) {
      const at = Math.max(ctx.currentTime, this.step * beat + this.zero), i = this.step % 16, chord = song.chords[Math.floor(this.step / 16) % 4], full = Math.floor(this.step / 64) % 4 !== 3;
      if (i === 0) for (const n of chord) this.note(at, n + 12, beat * 17, 0.05, song.wave, 900, 0.25);
      if (song.kick[i] === "x" && full) this.drum(at);
      if (i % 4 === 0 || song.kick[i] === "x") this.note(at, chord[0] - 12, beat * 3, 0.24, "triangle", 420);
      if (song.hat[i] === "x") this.brush(at);
      if (song.tune[i] !== ".") this.note(at, chord[+song.tune[i]] + 24, beat * 5, 0.09, "triangle", 2600);
    }
    this.tell();
  };
  private note(at: number, note: number, length: number, loud: number, wave: OscillatorType, bright: number, rise = 0.008) {
    const ctx = this.ctx!, osc = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    osc.type = wave; osc.frequency.value = hertz(note); filter.frequency.value = bright;
    gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(loud, at + rise); gain.gain.exponentialRampToValueAtTime(0.0005, at + length);
    osc.connect(filter); filter.connect(gain); gain.connect(this.bus!); osc.start(at); osc.stop(at + length);
  }
  private drum(at: number) {
    const ctx = this.ctx!, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.setValueAtTime(130, at); osc.frequency.exponentialRampToValueAtTime(42, at + 0.11);
    gain.gain.setValueAtTime(0.55, at); gain.gain.exponentialRampToValueAtTime(0.001, at + 0.28);
    osc.connect(gain); gain.connect(this.bus!); osc.start(at); osc.stop(at + 0.3);
  }
  private brush(at: number) {
    const ctx = this.ctx!, src = ctx.createBufferSource(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    src.buffer = this.hush!; filter.type = "highpass"; filter.frequency.value = 7000;
    gain.gain.setValueAtTime(0.07, at); gain.gain.exponentialRampToValueAtTime(0.001, at + 0.06);
    src.connect(filter); filter.connect(gain); gain.connect(this.bus!); src.start(at); src.stop(at + 0.08);
  }
}
