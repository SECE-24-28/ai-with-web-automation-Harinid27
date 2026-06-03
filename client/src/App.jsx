import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import {
  Send,
  Sparkles,
  Bot,
  User,
  Download,
  Copy,
  RotateCcw,
  Settings2,
  MessageSquarePlus,
  WandSparkles,
  Clock3,
} from "lucide-react";

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const STORAGE_KEY = "gemini.chat.v2";

const STARTER_PROMPTS = [
  "Draft a professional follow-up email after an interview.",
  "Summarize this week into a concise progress report format.",
  "Create a 30-day learning plan for React fundamentals.",
  "Turn this rough note into polished client-ready text.",
];

function formatTime(ts) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(ts);
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3 bg-slate-900/80 border border-slate-700 rounded-2xl rounded-bl-md w-fit">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-slate-300"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

function Message({ m, onCopy }) {
  const isUser = m.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-3 group ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && (
        <div className="h-9 w-9 shrink-0 rounded-2xl bg-cyan-400/20 border border-cyan-300/30 flex items-center justify-center">
          <Bot className="h-4 w-4 text-cyan-200" />
        </div>
      )}
      <div className="max-w-[84%]">
        <div
          className={`px-4 py-3 text-sm leading-relaxed rounded-2xl border shadow-sm ${
            isUser
              ? "bg-gradient-to-br from-teal-500 to-cyan-600 text-white border-teal-300/30 rounded-br-md"
              : "bg-slate-900/85 text-slate-100 border-slate-700 rounded-bl-md"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{m.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none prose-p:my-2 prose-pre:bg-slate-950 prose-pre:border prose-pre:border-slate-700 prose-code:text-cyan-200">
              <ReactMarkdown>{m.content}</ReactMarkdown>
            </div>
          )}
        </div>
        <div className={`mt-1.5 flex items-center gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
          <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
            <Clock3 className="h-3 w-3" />
            {formatTime(m.createdAt || Date.now())}
          </span>
          <button
            type="button"
            onClick={() => onCopy(m.content)}
            className="opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
          >
            <Copy className="h-3 w-3" />
            Copy
          </button>
        </div>
        {!isUser && m.scrapeError && (
          <div className="mt-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-50">
            <p className="font-semibold">Could not scrape this website</p>
            <p className="mt-1 text-amber-100/90">{m.scrapeError}</p>
          </div>
        )}
        {!isUser && m.source && (
          <div className="mt-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-50">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">Scraped website details</p>
              <span className="text-cyan-200/80">{m.source.charCount} chars</span>
            </div>
            <p className="mt-1 break-all text-cyan-100/90">{m.source.title}</p>
            <p className="mt-1 break-all text-cyan-200/80">{m.source.url}</p>
            {m.source.excerpt && (
              <p className="mt-2 text-slate-100/90 leading-relaxed">
                {m.source.excerpt}
                {m.source.charCount > m.source.excerpt.length ? "..." : ""}
              </p>
            )}
          </div>
        )}
      </div>
      {isUser && (
        <div className="h-9 w-9 shrink-0 rounded-2xl bg-teal-400/20 border border-teal-300/30 flex items-center justify-center">
          <User className="h-4 w-4 text-teal-200" />
        </div>
      )}
    </motion.div>
  );
}

function EmptyState({ onUsePrompt }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-14"
    >
      <div className="max-w-2xl mx-auto text-center">
        <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center shadow-lg shadow-cyan-600/25">
          <WandSparkles className="h-7 w-7 text-slate-950" />
        </div>
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-100">Professional AI Assistant</h2>
        <p className="text-sm text-slate-400 mt-2">
          Ask for drafts, research summaries, debugging help, or planning support.
        </p>
      </div>
      <div className="max-w-3xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-2 gap-3">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onUsePrompt(prompt)}
            className="text-left rounded-xl border border-slate-700 bg-slate-900/70 hover:bg-slate-800 px-4 py-3 text-sm text-slate-200 transition"
          >
            {prompt}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

export default function App() {
  const [messages, setMessages] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed.messages) ? parsed.messages : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copiedFlag, setCopiedFlag] = useState(false);
  const [style, setStyle] = useState("balanced");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a professional AI assistant. Be accurate, practical, and concise.",
  );
  const [showSettings, setShowSettings] = useState(false);
  const scrollRef = useRef(null);
  const taRef = useRef(null);

  const messageStats = useMemo(
    () => ({
      total: messages.length,
      user: messages.filter((m) => m.role === "user").length,
      assistant: messages.filter((m) => m.role === "assistant").length,
    }),
    [messages],
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages }));
  }, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function copyText(content) {
    await navigator.clipboard.writeText(content);
    setCopiedFlag(true);
    setTimeout(() => setCopiedFlag(false), 900);
  }

  async function send(customText) {
    const text = (customText ?? input).trim();
    if (!text || loading) return;
    setError(null);
    const userMsg = { id: uid(), role: "user", content: text, createdAt: Date.now() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map(({ role, content }) => ({ role, content })),
          options: {
            systemPrompt,
            style,
            sourceUrl: websiteUrl.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMessages((p) => [
        ...p,
        {
          id: uid(),
          role: "assistant",
          content: data.reply || "(empty)",
          createdAt: Date.now(),
          source: data.source || null,
          scrapeError: data.scrapeError || null,
        },
      ]);
    } catch (e) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
      taRef.current?.focus();
    }
  }

  async function regenerateLast() {
    if (loading) return;
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;

    let base = messages;
    if (messages.at(-1)?.role === "assistant") {
      base = messages.slice(0, -1);
      setMessages(base);
    }

    const payload = [...base, { id: uid(), role: "user", content: lastUser.content, createdAt: Date.now() }];
    setMessages(payload);

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: payload.map(({ role, content }) => ({ role, content })),
          options: { systemPrompt, style, sourceUrl: websiteUrl.trim() },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMessages((p) => [
        ...p,
        {
          id: uid(),
          role: "assistant",
          content: data.reply || "(empty)",
          createdAt: Date.now(),
          source: data.source || null,
          scrapeError: data.scrapeError || null,
        },
      ]);
    } catch (e) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function exportChat() {
    const payload = {
      exportedAt: new Date().toISOString(),
      style,
      systemPrompt,
      messages,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chat-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearChat() {
    setMessages([]);
    setError(null);
  }

  return (
    <div className="min-h-full w-full bg-app text-slate-100">
      <div className="w-full px-3 md:px-4 py-3 md:py-4">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4 md:gap-5">
          <aside className="rounded-2xl border border-slate-700/70 bg-slate-950/70 backdrop-blur p-4 lg:h-[calc(100vh-3rem)] lg:sticky lg:top-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-md shadow-cyan-700/30">
                <Sparkles className="h-5 w-5 text-slate-950" />
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-wide">Gemini Workspace</h1>
                <p className="text-xs text-slate-400">AI assistant dashboard</p>
              </div>
            </div>

            <div className="mt-4 grid gap-2">
              <button
                onClick={clearChat}
                disabled={!messages.length}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-xs hover:bg-slate-800 disabled:opacity-40"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                New Chat
              </button>
              <button
                onClick={regenerateLast}
                disabled={loading || !messages.some((m) => m.role === "user")}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-xs hover:bg-slate-800 disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Regenerate
              </button>
              <button
                onClick={exportChat}
                disabled={!messages.length}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-xs hover:bg-slate-800 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              <button
                onClick={() => setShowSettings((p) => !p)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-xs hover:bg-slate-800"
              >
                <Settings2 className="h-3.5 w-3.5" />
                {showSettings ? "Hide Settings" : "Show Settings"}
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900/70 p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Session Stats</p>
              <div className="mt-2 space-y-1 text-sm">
                <p className="text-slate-200">Messages: {messageStats.total}</p>
                <p className="text-slate-300">User: {messageStats.user}</p>
                <p className="text-slate-300">Assistant: {messageStats.assistant}</p>
              </div>
            </div>

            {showSettings && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs text-slate-300">Response Style</label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="balanced">Balanced</option>
                    <option value="concise">Concise</option>
                    <option value="detailed">Detailed</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-300">Website URL for Scraping</label>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Optional. The server will scrape visible page text, and the assistant reply will show a visible source card.
                  </p>
                </div>
                <div>
                  <label className="text-xs text-slate-300">System Prompt</label>
                  <textarea
                    rows={4}
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-2.5 py-2 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>
            )}
          </aside>

          <main className="rounded-2xl border border-slate-700/70 bg-slate-950/65 backdrop-blur flex flex-col min-h-[78vh] lg:h-[calc(100vh-3rem)] overflow-hidden">
            <header className="border-b border-slate-700/70 px-4 md:px-6 py-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold tracking-tight">Conversation</h2>
                <p className="text-xs text-slate-400">Model: Gemini 2.5 Flash</p>
              </div>
              <div className="text-[11px] rounded-full border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-1 text-cyan-200">
                {style.charAt(0).toUpperCase() + style.slice(1)} Mode
              </div>
            </header>

            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-5">
              {messages.length === 0 && <EmptyState onUsePrompt={(p) => setInput(p)} />}

              <AnimatePresence initial={false}>
                <div className="space-y-5">
                  {messages.map((m) => (
                    <Message key={m.id} m={m} onCopy={copyText} />
                  ))}
                </div>
              </AnimatePresence>

              {loading && (
                <div className="mt-5 flex gap-3">
                  <div className="h-9 w-9 rounded-2xl bg-cyan-400/20 border border-cyan-300/30 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-cyan-200" />
                  </div>
                  <TypingDots />
                </div>
              )}

              {error && (
                <div className="mt-4 text-sm text-red-200 border border-red-500/40 bg-red-500/10 rounded-lg px-3 py-2">
                  {error}
                </div>
              )}
            </div>

            <div className="border-t border-slate-700/70 bg-slate-950/85 px-4 md:px-6 py-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
              >
                <div className="flex items-end gap-2 rounded-2xl border border-slate-600 bg-slate-900 p-2 focus-within:border-cyan-400 transition">
                  <textarea
                    ref={taRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                    placeholder="Message your assistant..."
                    className="flex-1 resize-none bg-transparent px-3 py-2 text-sm focus:outline-none max-h-48"
                    onInput={(e) => {
                      e.currentTarget.style.height = "auto";
                      e.currentTarget.style.height =
                        Math.min(e.currentTarget.scrollHeight, 190) + "px";
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="h-10 w-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white flex items-center justify-center hover:brightness-110 active:scale-95 disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                  <p>Enter to send, Shift+Enter for new line.</p>
                  <p>{copiedFlag ? "Message copied" : "AI can make mistakes, verify important info."}</p>
                </div>
              </form>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
