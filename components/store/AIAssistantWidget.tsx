"use client";

import { useEffect, useRef, useState } from "react";
import { HiOutlineChatAlt2, HiX, HiOutlinePaperAirplane } from "react-icons/hi";

type Msg = { id: string; role: "user" | "assistant"; content: string };

const GREETING: Msg = {
  id: "greeting",
  role: "assistant",
  content: "Hello! I can help you find a piece, check stock or choose a gift. What are you looking for?",
};

export default function AIAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;

    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", content: text };
    const replyId = crypto.randomUUID();
    const history = [...messages.filter((m) => m.id !== "greeting"), userMsg];
    setMessages((m) => [...m, userMsg, { id: replyId, role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
      });
      if (!res.ok || !res.body) throw new Error(await res.text());

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((m) => m.map((x) => (x.id === replyId ? { ...x, content: x.content + chunk } : x)));
      }
    } catch {
      setMessages((m) =>
        m.map((x) =>
          x.id === replyId
            ? { ...x, content: "Sorry, I could not reach the assistant. Please try again in a moment." }
            : x
        )
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close shopping assistant" : "Open shopping assistant"}
        aria-expanded={open}
        className="store-assistant-toggle fixed bottom-5 right-5 z-[60] flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-[#1d4b47]/90 text-[#f6efe4] shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-[#123330] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a97f43] focus-visible:ring-offset-2 active:scale-95"
      >
        {open ? <HiX className="h-6 w-6" /> : <HiOutlineChatAlt2 className="h-6 w-6" />}
      </button>

      <section
        aria-label="Shopping assistant"
        aria-hidden={!open}
        inert={!open}
        className={`store-assistant-panel fixed bottom-24 right-5 z-[60] flex h-[min(560px,calc(100dvh-8rem))] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-white/40 bg-[#fffdf8]/85 shadow-2xl backdrop-blur-xl transition-all duration-300 ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <header className="flex items-center justify-between bg-[#1d4b47] px-4 py-3 text-[#f6efe4]">
          <div>
            <p className="font-serif text-lg leading-tight">Resinelle Assistant</p>
            <p className="text-[11px] text-[#e7d8b8]">Ask about products, stock and gifts</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close shopping assistant"
            className="cursor-pointer rounded-full p-1.5 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e7d8b8]"
          >
            <HiX className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <p
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-[#1d4b47] text-[#f6efe4]"
                    : "border border-[#c98f86]/25 bg-white text-[#2a231f]"
                }`}
              >
                {m.content || (busy ? "Typing..." : "")}
              </p>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form onSubmit={send} className="flex items-center gap-2 border-t border-[#c98f86]/25 bg-white/70 p-3">
          <label htmlFor="assistant-input" className="sr-only">
            Message
          </label>
          <input
            id="assistant-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
            placeholder="Ask about a product..."
            autoComplete="off"
            className="min-w-0 flex-1 rounded-full border border-[#c98f86]/35 bg-[#fdfaf6] px-4 py-2.5 text-sm text-[#2a231f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4b47]"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#1d4b47] text-[#f6efe4] transition hover:bg-[#123330] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <HiOutlinePaperAirplane className="h-5 w-5 rotate-90" />
          </button>
        </form>
        
      </section>
    </>
  );
}