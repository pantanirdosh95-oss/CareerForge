"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { runCommand, type CommandResult } from "@/lib/commands";
import { createRecognizer, playSound, speak, stopSpeaking } from "@/lib/sound";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { useNow } from "@/lib/useNow";
import { BrandMark } from "../brand/Logo";
import { Icon } from "../ui/Icon";
import { useTypewriter } from "./Hud";

export const OPEN_FORGE_EVENT = "forge:open";
export const openForge = () => window.dispatchEvent(new CustomEvent(OPEN_FORGE_EVENT));

type Entry = { id: number; role: "you" | "forge"; text: string; result?: CommandResult };

function ForgeReply({ entry, latest, onNavigate }: { entry: Entry; latest: boolean; onNavigate: () => void }) {
    const { shown, done } = useTypewriter(latest ? entry.text : "", 10);
    const text = latest ? shown : entry.text;
    return (
        <div className="flex gap-3">
            <BrandMark className="mt-0.5 h-7 w-7 text-ink" />
            <div className="min-w-0 flex-1">
                <p className={`w-fit whitespace-pre-wrap rounded-2xl rounded-tl-md bg-surface-2 px-4 py-2.5 text-sm leading-relaxed ${latest && !done ? "caret" : ""}`}>{text}</p>
                {(done || !latest) && entry.result?.links && (
                    <div className="mt-2 flex flex-wrap gap-2">
                        {entry.result.links.map((l) => (
                            <Link key={l.href} href={l.href} onClick={onNavigate} className="btn btn-secondary btn-sm">{l.label} <Icon name="arrowRight" className="h-3.5 w-3.5" /></Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

/** Ctrl/⌘+K command console. Rule-based answers from the user's own data. */
export function CommandConsole() {
    const { data } = useStore();
    const dispatch = useDispatch();
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState("");
    const [log, setLog] = useState<Entry[]>([]);
    const [listening, setListening] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const recRef = useRef<ReturnType<typeof createRecognizer>>(null);
    const nextId = useRef(1);
    const { settings } = data;
    const now = useNow();

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const typing = e.target instanceof HTMLElement && /input|textarea|select/i.test(e.target.tagName);
            if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
                e.preventDefault();
                setOpen((o) => !o);
            }
        };
        const onOpen = () => setOpen(true);
        window.addEventListener("keydown", onKey);
        window.addEventListener(OPEN_FORGE_EVENT, onOpen);
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener(OPEN_FORGE_EVENT, onOpen);
        };
    }, []);

    useEffect(() => {
        if (!open) {
            stopSpeaking();
            recRef.current?.stop();
            return;
        }
        if (settings.sounds) playSound("open");
        const t = setTimeout(() => inputRef.current?.focus(), 30);
        return () => clearTimeout(t);
    }, [open, settings.sounds]);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, [log]);

    const submit = (text: string) => {
        const q = text.trim();
        if (!q) return;
        const result = runCommand(q, data, now);
        setLog((l) => [...l, { id: nextId.current++, role: "you", text: q }, { id: nextId.current++, role: "forge", text: result.reply, result }]);
        setInput("");
        if (result.settings) dispatch({ type: "settings/update", settings: result.settings });
        if (settings.sounds) playSound("reply");
        if (result.settings?.voice ?? settings.voice) speak(result.reply);
        if (result.navigate) {
            const to = result.navigate;
            setTimeout(() => {
                router.push(to);
                setOpen(false);
            }, 650);
        }
    };

    const listen = () => {
        if (listening) {
            recRef.current?.stop();
            return;
        }
        const rec = createRecognizer();
        if (!rec) {
            setLog((l) => [...l, { id: nextId.current++, role: "forge", text: "Voice input isn't supported in this browser. It works in Chrome and Edge. You can still type." }]);
            return;
        }
        recRef.current = rec;
        rec.onresult = (e) => submit(e.results[0][0].transcript);
        rec.onend = () => setListening(false);
        rec.onerror = () => setListening(false);
        setListening(true);
        rec.start();
    };

    if (!open) return null;

    const first = data.profile?.name.split(" ")[0];
    const SUGGESTIONS: { icon: "target" | "clock" | "briefcase" | "sprout" | "lightbulb" | "mic"; text: string }[] = [
        { icon: "target", text: "What should I focus on?" },
        { icon: "clock", text: "How many applications are pending?" },
        { icon: "sprout", text: "What skills am I missing?" },
        { icon: "lightbulb", text: "What project should I build?" },
        { icon: "mic", text: "Quiz me with an interview question" },
        { icon: "briefcase", text: "Add application at Google for SWE Intern" },
    ];

    return (
        <div className="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-label="Forger command console">
            <button className="absolute inset-0 bg-black/25 motion-safe:animate-[rise_0.2s_ease-out]" onClick={() => setOpen(false)} aria-label="Close Forger" />
            <aside className="modal-surface absolute bottom-3 right-3 top-3 flex w-[min(440px,calc(100vw-1.5rem))] flex-col overflow-hidden motion-safe:animate-[panel-in_0.35s_cubic-bezier(0.2,0.8,0.2,1)]">
                {/* header */}
                <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                    <div className="flex items-center gap-3">
                        <BrandMark className="h-9 w-9 text-ink" />
                        <div>
                            <p className="font-semibold leading-tight">Forger</p>
                            <p className="flex items-center gap-1.5 text-[11px] text-ink-soft"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Online · works from your data</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <button className={`btn btn-ghost btn-icon ${settings.voice ? "text-accent-ink" : ""}`} onClick={() => dispatch({ type: "settings/update", settings: { voice: !settings.voice } })} aria-pressed={settings.voice} aria-label={settings.voice ? "Turn voice replies off" : "Turn voice replies on"} title="Voice replies">
                            <Icon name={settings.voice ? "volume" : "volumeOff"} className="h-4 w-4" />
                        </button>
                        <button className="btn btn-ghost btn-icon" onClick={() => setOpen(false)} aria-label="Close Forger"><Icon name="x" className="h-4 w-4" /></button>
                    </div>
                </div>

                {/* conversation */}
                <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
                    {log.length === 0 ? (
                        <div className="motion-safe:animate-rise">
                            <p className="text-xl font-semibold tracking-tight">{first ? `Hi ${first}, ` : "Hi, "}<span className="text-gradient">how can I help?</span></p>
                            <p className="mt-1 text-sm text-ink-soft">Ask about your progress, jump anywhere, or start a task.</p>
                            <ul className="mt-5 space-y-1.5">
                                {SUGGESTIONS.map((s) => (
                                    <li key={s.text}>
                                        <button onClick={() => submit(s.text)} className="group flex w-full items-center gap-3 rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-left text-sm transition hover:border-accent/40 hover:bg-accent/5">
                                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent-ink"><Icon name={s.icon} className="h-4 w-4" /></span>
                                            <span className="flex-1">{s.text}</span>
                                            <Icon name="arrowRight" className="h-4 w-4 text-ink-soft opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        log.map((e, i) =>
                            e.role === "you" ? (
                                <p key={e.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-accent to-accent-2 px-4 py-2.5 text-sm text-white shadow-[0_8px_20px_-12px_var(--accent)]">{e.text}</p>
                            ) : (
                                <ForgeReply key={e.id} entry={e} latest={i === log.length - 1} onNavigate={() => setOpen(false)} />
                            )
                        )
                    )}
                </div>

                {/* composer */}
                <form className="border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); submit(input); }}>
                    <div className="flex items-center gap-1 rounded-2xl border border-line-strong bg-surface-2/60 py-1 pl-4 pr-1 transition focus-within:border-accent/60 focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_15%,transparent)]">
                        <label className="sr-only" htmlFor="forge-input">Command</label>
                        <input
                            id="forge-input"
                            ref={inputRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
                            placeholder={listening ? "Listening…" : "Message Forger"}
                            autoComplete="off"
                            className="no-focus-ring min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-ink-soft/70"
                        />
                        <button type="button" onClick={listen} className={`btn btn-icon ${listening ? "btn-primary animate-pulse" : "btn-ghost"}`} aria-label={listening ? "Stop listening" : "Speak a command"} aria-pressed={listening}>
                            <Icon name="mic" className="h-4 w-4" />
                        </button>
                        <button type="submit" className="btn btn-primary btn-icon" disabled={!input.trim()} aria-label="Send">
                            <Icon name="send" className="h-4 w-4" />
                        </button>
                    </div>
                    <p className="mt-2 px-1 text-[10px] text-ink-soft">Preview: Forger understands set commands about your data. The AI mentor is incoming. Ctrl K to open anywhere.</p>
                </form>
            </aside>
        </div>
    );
}
