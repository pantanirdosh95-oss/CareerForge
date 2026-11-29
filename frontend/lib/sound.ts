// Tiny synthesized interface sounds (Web Audio, no audio files).
// Only played when the user enables "Interface sounds" in Settings.

let ctx: AudioContext | null = null;

type Tone = { f: number; d: number; type?: OscillatorType; gain?: number; delay?: number };

const SOUNDS: Record<"open" | "reply" | "success" | "levelup" | "tap", Tone[]> = {
    tap: [{ f: 880, d: 0.04, gain: 0.03 }],
    open: [{ f: 520, d: 0.06, gain: 0.04 }, { f: 780, d: 0.08, gain: 0.04, delay: 0.05 }],
    reply: [{ f: 990, d: 0.05, type: "triangle", gain: 0.035 }],
    success: [{ f: 660, d: 0.08, type: "triangle", gain: 0.05 }, { f: 990, d: 0.12, type: "triangle", gain: 0.05, delay: 0.08 }],
    levelup: [523, 659, 784, 1047].map((f, i) => ({ f, d: 0.14, type: "triangle" as const, gain: 0.05, delay: i * 0.09 })),
};

export function playSound(name: keyof typeof SOUNDS) {
    try {
        ctx ??= new AudioContext();
        const t0 = ctx.currentTime;
        for (const tone of SOUNDS[name]) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = tone.type ?? "sine";
            osc.frequency.value = tone.f;
            const start = t0 + (tone.delay ?? 0);
            g.gain.setValueAtTime(0, start);
            g.gain.linearRampToValueAtTime(tone.gain ?? 0.04, start + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, start + tone.d);
            osc.connect(g).connect(ctx.destination);
            osc.start(start);
            osc.stop(start + tone.d + 0.02);
        }
    } catch {
        /* audio unavailable */
    }
}

// ---------- Speech (browser Web Speech API) ----------

export function canSpeak() {
    return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string) {
    if (!canSpeak()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[•“”]/g, ""));
    u.rate = 1.04;
    u.pitch = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((v) => /en-(GB|US)/.test(v.lang) && /natural|neural|google|daniel|aria|guy/i.test(v.name)) ?? voices.find((v) => v.lang.startsWith("en"));
    if (preferred) u.voice = preferred;
    window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
    if (canSpeak()) window.speechSynthesis.cancel();
}

type Recognition = {
    lang: string;
    interimResults: boolean;
    onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onend: (() => void) | null;
    onerror: (() => void) | null;
    start: () => void;
    stop: () => void;
};

/** Speech recognition is available in Chromium browsers (Chrome, Edge). */
export function createRecognizer(): Recognition | null {
    if (typeof window === "undefined") return null;
    const W = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) return null;
    const r = new Ctor();
    r.lang = "en-US";
    r.interimResults = false;
    return r;
}
