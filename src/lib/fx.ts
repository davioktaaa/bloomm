/** Umpan balik game: suara sintetis, getar, dan percikan. Semua opsional dan aman bila tidak didukung. */
export const SOUND_KEY = "bloom:sound";
let audio: AudioContext | null = null;

export const soundOn = () => {
  try { return localStorage.getItem(SOUND_KEY) !== "off"; } catch { return false; }
};
export const motionOk = () =>
  typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.classList.contains("no-motion");

export function tone(freq: number, seconds = 0.14, delay = 0, type: OscillatorType = "sine") {
  if (!soundOn()) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.08, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  } catch { /* suara opsional */ }
}
/** Nada naik mengikuti combo, seperti tangga nada pentatonik. */
export const chime = (combo = 0) => tone([523, 587, 659, 784, 880, 1047, 1175, 1319][Math.min(combo, 7)], 0.18);
export const buzz = () => { tone(150, 0.22, 0, "triangle"); navigator.vibrate?.(60); };
export const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, i * 0.11));

export function burst(x: number, y: number, color = "#e4a64b", count = 12) {
  if (!motionOk()) return;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    const size = 5 + Math.random() * 7;
    p.setAttribute("aria-hidden", "true");
    p.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-radius:50%;background:${color};pointer-events:none;z-index:60`;
    document.body.appendChild(p);
    const angle = (i / count) * Math.PI * 2 + Math.random();
    const speed = 40 + Math.random() * 60;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed;
    p.animate(
      [
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(.9)`, opacity: 0.9, offset: 0.55 },
        { transform: `translate(${dx * 1.2}px, ${dy + 45}px) scale(.2)`, opacity: 0 },
      ],
      { duration: 550 + Math.random() * 250, easing: "cubic-bezier(.2,.7,.4,1)" },
    ).onfinish = () => p.remove();
  }
}
export function burstAt(el: Element, color?: string, count?: number) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, color, count);
}
