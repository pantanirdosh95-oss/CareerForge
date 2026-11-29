"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EXAMPLES, runCommand, type CommandResult } from "@/lib/commands";
import { createRecognizer, playSound, speak, stopSpeaking } from "@/lib/sound";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { useNow } from "@/lib/useNow";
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
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--hud)]/40 bg-[var(--hud-soft)] shadow-[0_0_12px_-2px_var(--hud)]" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-[var(--hud)] shadow-[0_0_8px_var(--hud)]" />
            </span>
            <div className="min-w-0 flex-1">
                <p className={`whitespace-pre-wrap text-sm leading-relaxed ${latest && !done ? "caret" : ""}`}>{text}</p>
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

    return (
        <div className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-[10vh]" role="dialog" aria-modal="true" aria-label="Forger command console">
            <button className="absolute inset-0 bg-black/55 backdrop-blur-sm motion-safe:animate-[rise_0.2s_ease-out]" onClick={() => setOpen(false)} aria-label="Close console" />
            <div className="card relative flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden shadow-[var(--shadow-lift),0_0_60px_-20px_var(--hud)] motion-safe:animate-pop">
                <div className="flex items-center justify-between border-b border-line px-5 py-3">
                    <p className="hud-text flex items-center gap-2 text-xs tracking-[0.2em]">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--hud)] shadow-[0_0_8px_var(--hud)]" /> FORGER · ONLINE
                    </p>
                    <div className="flex items-center gap-1">
                        <button className={`btn btn-ghost btn-sm ${settings.voice ? "text-[var(--hud)]" : ""}`} onClick={() => dispatch({ type: "settings/update", settings: { voice: !settings.voice } })} aria-pressed={settings.voice} title="Read answers aloud">
                            <Icon name={settings.voice ? "volume" : "volumeOff"} className="h-4 w-4" /> Voice
                        </button>
                        <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-ink-soft sm:inline">Esc</kbd>
                    </div>
                </div>

                <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
                    {log.length === 0 ? (
                        <div>
                            <p className="text-sm text-ink-soft">Ask about your progress, jump anywhere, or start a task. I answer from your saved data only.</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {EXAMPLES.map((e) => (
                                    <button key={e} className="chip cursor-pointer px-3 py-1.5 transition hover:border-[var(--hud)]/60 hover:text-ink" onClick={() => submit(e)}>{e}</button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        log.map((e, i) =>
                            e.role === "you" ? (
                                <p key={e.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-2 text-sm text-on-accent">{e.text}</p>
                            ) : (
                                <ForgeReply key={e.id} entry={e} latest={i === log.length - 1} onNavigate={() => setOpen(false)} />
                            )
                        )
                    )}
                </div>

                <form className="flex items-center gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); submit(input); }}>
                    <Icon name="sparkles" className="ml-2 h-4 w-4 shrink-0 text-[var(--hud)]" />
                    <label className="sr-only" htmlFor="forge-input">Command</label>
                    <input
                        id="forge-input"
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
                        placeholder={listening ? "Listening…" : "Type a command, e.g. “what should I focus on?”"}
                        autoComplete="off"
                        className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none placeholder:text-ink-soft/70"
                    />
                    <button type="button" onClick={listen} className={`btn btn-icon ${listening ? "btn-primary animate-pulse" : "btn-ghost"}`} aria-label={listening ? "Stop listening" : "Speak a command"} aria-pressed={listening}>
                        <Icon name="mic" className="h-4 w-4" />
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={!input.trim()}>Run</button>
                </form>
                <p className="border-t border-line px-5 py-2 text-[10px] text-ink-soft">Forger preview: rule-based, not AI yet. The AI mentor is incoming. Voice uses your browser&apos;s built-in speech features.</p>
            </div>
        </div>
    );
}
