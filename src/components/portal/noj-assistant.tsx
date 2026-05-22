"use client";

import {
  Component,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  type FormEvent
} from "react";
import { clsx } from "clsx";
import { X } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

type ChatMessage = { role: "user" | "assistant"; content: string };

export interface NojAssistantProps {
  side: "founder" | "investor";
  userRole: string;
  userName: string;
  companyName?: string | null;
  planTier?: string | null;
  /** Extra system guidance (e.g. admin copilot). */
  systemNote?: string;
  chatEndpoint?: string;
}

const FOUNDER_SUGGESTION_KEYS = [
  "assistant.suggestion.founder.0",
  "assistant.suggestion.founder.1",
  "assistant.suggestion.founder.2"
] as const;

const INVESTOR_SUGGESTION_KEYS = [
  "assistant.suggestion.investor.0",
  "assistant.suggestion.investor.1",
  "assistant.suggestion.investor.2"
] as const;

const FAB_BG = "#060608";
const PANEL_BORDER = "1px solid rgba(244,244,246,0.1)";
const PANEL_BG = "#060608";

type BoundaryState = { hasError: boolean };

class NojAssistantBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    /* Silently degrade — portal must remain usable */
  }

  render(): ReactNode {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function TypingDots({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-1 px-1 py-0.5" aria-live="polite" aria-label={label}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 animate-pulse rounded-full bg-white/70"
          style={{ animationDelay: `${i * 160}ms` }}
        />
      ))}
    </div>
  );
}

function NojAssistantInner({
  side,
  userRole,
  userName,
  companyName,
  planTier,
  systemNote,
  chatEndpoint = "/api/ai/chat"
}: NojAssistantProps) {
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pageContext, setPageContext] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onAdminOpen = () => setOpen(true);
    window.addEventListener("noj-admin-assistant-open", onAdminOpen);
    return () => window.removeEventListener("noj-admin-assistant-open", onAdminOpen);
  }, []);

  useEffect(() => {
    if (side !== "founder") return;
    const onCtx = (ev: Event) => {
      const detail = (ev as CustomEvent<{ tab?: string; state?: number; totalScore?: number | null }>).detail;
      if (detail?.tab !== "noj_score") return;
      const parts = [
        "Founder is viewing the NOJ Score tab.",
        detail.state != null ? `Display state: ${detail.state}.` : null,
        detail.totalScore != null ? `Latest score: ${detail.totalScore}/100.` : "No generated score yet."
      ].filter(Boolean);
      setPageContext(parts.join(" "));
    };
    window.addEventListener("noj-assistant-context", onCtx);
    return () => window.removeEventListener("noj-assistant-context", onCtx);
  }, [side]);

  const tierLabel = planTier ?? "unknown";
  const suggestionKeys = side === "founder" ? FOUNDER_SUGGESTION_KEYS : INVESTOR_SUGGESTION_KEYS;

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading, open]);

  function closePanel() {
    setOpen(false);
    setMessages([]);
    setInput("");
    setLoading(false);
  }

  async function submitContent(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(chatEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMsgs,
          userRole,
          userName,
          companyName: companyName ?? undefined,
          planTier: tierLabel,
          lang,
          pageContext: pageContext ?? undefined,
          systemNote: systemNote ?? undefined
        })
      });

      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      const reply =
        typeof data.reply === "string"
          ? data.reply
          : typeof data.error === "string"
            ? t("assistant.errorPrefix", { error: data.error })
            : t("assistant.errorGeneric");

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: t("assistant.errorNetwork") }]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void submitContent(input);
  }

  const roleLabel = side === "founder" ? t("assistant.role.founder") : t("assistant.role.investor");

  return (
    <>
      <button
        type="button"
        aria-label={open ? t("assistant.fab.close") : t("assistant.fab.open")}
        aria-expanded={open}
        className={clsx(
          "fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lift md:bottom-6 md:right-6",
          "text-lg font-semibold text-white outline-none ring-offset-2 ring-offset-black transition hover:brightness-125 focus-visible:ring-2 focus-visible:ring-white/40"
        )}
        style={{ backgroundColor: FAB_BG }}
        onClick={() => (open ? closePanel() : setOpen(true))}
      >
        N
      </button>

      {open ? (
      <div
        className={clsx(
          "fixed z-50 flex flex-col overflow-hidden shadow-lift",
          "inset-0 h-full w-full max-h-none max-w-none rounded-none md:inset-auto md:bottom-6 md:right-6 md:h-[520px] md:w-[380px] md:max-h-[calc(100dvh-3rem)] md:rounded-2xl"
        )}
        style={{ backgroundColor: PANEL_BG, border: PANEL_BORDER }}
      >
        <header className="flex shrink-0 items-start justify-between border-b px-5 py-4" style={{ borderColor: "rgba(244,244,246,0.1)" }}>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-white">NOJ</span>
              <span className="text-sm text-white/65">{t("assistant.header.ai")}</span>
            </div>
          </div>
          <button
            type="button"
            className="rounded-full p-1.5 text-white/75 transition hover:bg-white/10 hover:text-white"
            aria-label={t("assistant.close")}
            onClick={closePanel}
          >
            <X size={20} aria-hidden />
          </button>
        </header>

        <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.length === 0 && (
            <p className="text-sm leading-relaxed text-white/65">{t("assistant.intro", { role: roleLabel })}</p>
          )}

          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[90%] rounded-2xl bg-white px-3.5 py-2.5 text-[15px] leading-snug text-[#0a0a0a]">
                  {m.content}
                </div>
              </div>
            ) : (
              <div key={i} className="flex justify-start gap-2">
                <div
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: FAB_BG }}
                  aria-hidden
                >
                  N
                </div>
                <div
                  className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed text-white"
                  style={{ backgroundColor: "rgba(244,244,246,0.06)" }}
                >
                  {m.content}
                </div>
              </div>
            )
          )}

          {loading && (
            <div className="flex justify-start gap-2">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white opacity-70"
                style={{ backgroundColor: FAB_BG }}
                aria-hidden
              >
                N
              </div>
              <div
                className="flex items-center rounded-2xl px-4 py-2"
                style={{ backgroundColor: "rgba(244,244,246,0.06)" }}
              >
                <TypingDots label={t("assistant.typing")} />
              </div>
            </div>
          )}

          {messages.length === 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {suggestionKeys.map((key) => (
                <button
                  key={key}
                  type="button"
                  className="rounded-full border px-3 py-1.5 text-left text-xs font-medium text-white/85 transition hover:bg-white/10"
                  style={{ borderColor: "rgba(244,244,246,0.22)" }}
                  onClick={() => void submitContent(t(key))}
                  disabled={loading}
                >
                  {t(key)}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          className="shrink-0 border-t px-4 py-3"
          style={{ borderColor: "rgba(244,244,246,0.1)" }}
          onSubmit={onSubmit}
        >
          <div className="flex gap-2">
            <input
              className="min-w-0 flex-1 rounded-xl border bg-transparent px-3 py-2.5 text-[15px] text-white outline-none placeholder:text-white/40 focus:ring-1 focus:ring-white/30"
              style={{ borderColor: "rgba(244,244,246,0.18)" }}
              placeholder={t("assistant.placeholder")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              autoComplete="off"
            />
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90 disabled:opacity-40"
              disabled={loading || !input.trim()}
            >
              {t("assistant.send")}
            </button>
          </div>
        </form>
      </div>
      ) : null}
    </>
  );
}

export function NojAssistant(props: NojAssistantProps) {
  return (
    <NojAssistantBoundary>
      <NojAssistantInner {...props} />
    </NojAssistantBoundary>
  );
}
