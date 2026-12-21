// Sons originais sintetizados pelo navegador; a voz é a voz disponível no dispositivo.
export class GameAudio {
  constructor(enabled = true) {
    const savedAudio = localStorage.getItem("cocktailSoundEnabled");

    this.enabled = savedAudio === null ? enabled : savedAudio === "true";

    this.ctx = null;
  }
  unlock() {
    if (!this.enabled) return;
    try {
      this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    } catch {}
  }
  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem("cocktailSoundEnabled", String(this.enabled));
    if (this.enabled) this.unlock();
    else if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    return this.enabled;
  }
  beep(start, end, dur = 0.12, delay = 0, volume = 0.08, type = "sine") {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    const ctx = this.ctx,
      t = ctx.currentTime + delay,
      osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(start, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + dur);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  launch() {
    this.beep(320, 680, 0.15, 0, 0.05, "triangle");
  }
  bump() {
    this.beep(990, 720, 0.07, 0, 0.025);
  }
  wallHit() {
    this.beep(570, 200, 0.09, 0, 0.05, "triangle");
  }
  merge() {
    this.beep(550, 790, 0.12);
    this.beep(900, 1350, 0.16, 0.075);
  }
  win() {
    [523, 659, 784, 1047].forEach((f, i) =>
      this.beep(f, f * 1.01, 0.25, i * 0.11, 0.08, "triangle"),
    );
  }
  lose() {
    this.beep(440, 160, 0.36, 0, 0.08, "triangle");
  }
  say(text) {
    if (!this.enabled || !("speechSynthesis" in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 1.06;
      u.pitch = 1.18;
      u.volume = 0.8;
      const voice = window.speechSynthesis
        .getVoices()
        .find((v) => v.lang === "en-US");
      if (voice) u.voice = voice;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {}
  }
}
export const audio = new GameAudio();
