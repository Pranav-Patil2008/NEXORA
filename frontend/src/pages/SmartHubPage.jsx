import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  CheckCircle2,
  FileCheck2,
  History,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  WalletCards,
  X,
  Zap,
} from "lucide-react";
import { useAuth } from "../context";
import { premiumService } from "../services";

const unwrap = (response, fallback = null) => {
  if (response == null) return fallback;
  if (response?.data?.data !== undefined) return response.data.data;
  if (response?.data !== undefined) return response.data;
  return response;
};

const unwrapArray = (response) => {
  const value = unwrap(response, []);
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.rows)) return value.rows;
  return [];
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error?.message ||
  error?.message ||
  fallback;

const ROLE_CONFIG = {
  admin: {
    label: "Admin Copilot",
    subtitle: "Your NEXORA operations assistant",
    title: "What can I help you manage?",
    description:
      "Ask about operations, event governance, announcements, finance, sponsorships, and analytics.",
    icon: ShieldCheck,
    suggestions: [
      "Give me a quick operations briefing",
      "What upcoming events need attention?",
      "Summarize the latest announcements",
      "What can I manage from NEXORA?",
    ],
    capabilities: [
      ["Governance", "Approvals, policies and platform workflows", ShieldCheck],
      ["Operations", "Events, attendance and announcements", CalendarDays],
      ["Finance", "Verified finance and sponsorship context", WalletCards],
      ["Insights", "Analytics and decision support", Zap],
    ],
  },
  organizer: {
    label: "Organizer Copilot",
    subtitle: "Your NEXORA event assistant",
    title: "Let's make your next event a success.",
    description:
      "Get help planning events, checking attendance, reviewing announcements, and improving engagement.",
    icon: CalendarDays,
    suggestions: [
      "Which upcoming events should I check first?",
      "Help me prepare an event operations checklist",
      "Show the latest announcements",
      "What can I manage as an organizer?",
    ],
    capabilities: [
      ["Events", "Planning, schedules and event operations", CalendarDays],
      ["Attendance", "Check-in and participation workflows", CheckCircle2],
      ["Audience", "Teams, comments and announcements", Users],
      ["Growth", "Engagement and recommendations", Trophy],
    ],
  },
  participant: {
    label: "NEXORA AI",
    subtitle: "Your personal campus assistant",
    title: "Where should we start?",
    description:
      "Discover campus events, understand announcements, find certificates, and get help using NEXORA.",
    icon: Sparkles,
    suggestions: [
      "What should I attend this week?",
      "Show the latest announcements",
      "How is my engagement doing?",
      "Where can I find my certificates?",
    ],
    capabilities: [
      ["Discover", "Find relevant upcoming events", CalendarDays],
      ["Participate", "Teams, attendance and event help", Users],
      ["Achievements", "Certificates and verified achievements", FileCheck2],
      ["Progress", "Personal engagement and recommendations", Trophy],
    ],
  },
};

function MarkdownLite({ text }) {
  const lines = String(text || "").split("\n");

  return (
    <div className="space-y-2 whitespace-pre-wrap break-words text-[15px] leading-7">
      {lines.map((line, index) => {
        const bullet = line.match(/^\s*[-•]\s+(.*)$/);
        const numbered = line.match(/^\s*(\d+)\.\s+(.*)$/);

        if (bullet) {
          return (
            <div key={index} className="flex gap-3">
              <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span>{bullet[1]}</span>
            </div>
          );
        }

        if (numbered) {
          return (
            <div key={index} className="flex gap-3">
              <span className="min-w-4 font-semibold text-indigo-500">{numbered[1]}.</span>
              <span>{numbered[2]}</span>
            </div>
          );
        }

        return <p key={index}>{line || "\u00a0"}</p>;
      })}
    </div>
  );
}

function ErrorBanner({ message, onClose, onRetry }) {
  if (!message) return null;

  return (
    <div className="mx-auto mb-3 flex w-full max-w-3xl items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">I couldn’t complete that request</p>
        <p className="mt-1 text-xs leading-5 opacity-90">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold hover:bg-white/60 dark:border-rose-400/20"
        >
          Retry
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-1 opacity-60 hover:bg-black/5 hover:opacity-100"
        aria-label="Close error"
      >
        <X size={15} />
      </button>
    </div>
  );
}

function MessageRow({ role, content }) {
  const assistant = role === "assistant";

  if (!assistant) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[88%] rounded-3xl rounded-br-md bg-slate-100 px-4 py-3 text-slate-800 dark:bg-white/10 dark:text-slate-100 sm:max-w-[78%]">
          <p className="whitespace-pre-wrap break-words text-[15px] leading-7">{content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-sm">
        <Sparkles size={16} />
      </div>
      <div className="min-w-0 flex-1 pt-1 text-slate-700 dark:text-slate-200">
        <p className="mb-2 text-xs font-bold text-slate-900 dark:text-white">NEXORA AI</p>
        <MarkdownLite text={content} />
      </div>
    </div>
  );
}

export default function SmartHubPage() {
  const { user } = useAuth();
  const role =
    user?.role === "admin" || user?.role === "organizer"
      ? user.role
      : "participant";
  const config = ROLE_CONFIG[role];
  const RoleIcon = config.icon;

  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [lastQuestion, setLastQuestion] = useState("");
  const [showScrollButton, setShowScrollButton] = useState(false);

  const scrollAreaRef = useRef(null);
  const endRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  const ask = useCallback(
    async (text = message) => {
      const question = String(text || "").trim();
      if (!question || busy) return;

      setMessage("");
      setError("");
      setLastQuestion(question);
      setMessages((current) => [...current, { role: "user", content: question }]);
      setBusy(true);

      try {
        const result = await premiumService.assistant(question);
        const data = unwrap(result, result);
        const answer = String(
          data?.answer ||
            data?.message ||
            data?.response ||
            "I couldn't produce an answer from verified NEXORA data.",
        );

        setMessages((current) => [
          ...current,
          { role: "assistant", content: answer, mode: data?.mode },
        ]);
      } catch (err) {
        setError(
          getErrorMessage(
            err,
            "The NEXORA Smart Hub assistant could not complete your request.",
          ),
        );
      } finally {
        setBusy(false);
        requestAnimationFrame(() => textareaRef.current?.focus());
      }
    },
    [message, busy],
  );

  const retry = useCallback(() => {
    if (lastQuestion && !busy) ask(lastQuestion);
  }, [ask, busy, lastQuestion]);

  const loadHistory = useCallback(async () => {
    setError("");
    try {
      const response = await premiumService.assistantHistory();
      setHistory(unwrapArray(response));
      setHistoryOpen(true);
    } catch (err) {
      setError(getErrorMessage(err, "Conversation history could not be loaded."));
    }
  }, []);

  const startNewChat = () => {
    setMessages([]);
    setMessage("");
    setError("");
    setLastQuestion("");
    setHistoryOpen(false);
    textareaRef.current?.focus();
  };

  const onScroll = () => {
    const element = scrollAreaRef.current;
    if (!element) return;
    const distanceFromBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight;
    setShowScrollButton(distanceFromBottom > 180);
  };

  const suggestions = useMemo(() => config.suggestions, [config.suggestions]);

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-7xl">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-slate-900/40 lg:flex">
          <button
            type="button"
            onClick={startNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
          >
            <Plus size={17} />
            New chat
          </button>

          <div className="mt-7">
            <p className="px-2 text-[11px] font-bold uppercase tracking-[.18em] text-slate-400">
              Workspace
            </p>
            <div className="mt-2 flex items-center gap-3 rounded-xl bg-indigo-50 px-3 py-3 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
              <MessageCircle size={17} />
              Smart Hub
            </div>
            <button
              type="button"
              onClick={loadHistory}
              className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
            >
              <History size={17} />
              Conversation history
            </button>
          </div>

          <div className="mt-8">
            <p className="px-2 text-[11px] font-bold uppercase tracking-[.18em] text-slate-400">
              Try asking
            </p>
            <div className="mt-2 space-y-1">
              {suggestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  disabled={busy}
                  onClick={() => ask(question)}
                  className="w-full rounded-xl px-3 py-2.5 text-left text-xs leading-5 text-slate-600 transition hover:bg-white hover:text-indigo-700 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-indigo-300"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[.03]">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-500 text-white">
                <RoleIcon size={15} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{config.label}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Role-aware assistant</p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
              Answers use available NEXORA context and your account permissions.
            </p>
          </div>
        </aside>

        {/* Chat area */}
        <main className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-sm shadow-indigo-500/20">
                <Sparkles size={19} />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-extrabold sm:text-base">NEXORA AI</h1>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {config.subtitle}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Session active
              </span>
              <button
                type="button"
                onClick={startNewChat}
                aria-label="Start a new chat"
                title="New chat"
                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5 lg:hidden"
              >
                <Plus size={17} />
              </button>
              <button
                type="button"
                onClick={loadHistory}
                aria-label="Conversation history"
                title="Conversation history"
                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5 lg:hidden"
              >
                <History size={16} />
              </button>
            </div>
          </header>

          <div
            ref={scrollAreaRef}
            onScroll={onScroll}
            className="relative flex-1 overflow-y-auto"
          >
            <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 pb-8 pt-6 sm:px-6 sm:pt-10">
              {!messages.length ? (
                <div className="flex flex-1 flex-col items-center justify-center py-8 text-center sm:py-14">
                  <div className="mb-6 grid h-16 w-16 place-items-center rounded-[1.6rem] bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-xl shadow-indigo-500/20">
                    <Sparkles size={29} />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-indigo-600 dark:text-indigo-300">
                    {config.label}
                  </p>
                  <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    {config.title}
                  </h2>
                  <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400 sm:text-base">
                    {config.description}
                  </p>

                  <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
                    {suggestions.map((question, index) => {
                      const SuggestionIcon = [
                        CalendarDays,
                        MessageCircle,
                        Sparkles,
                        FileCheck2,
                      ][index % 4];
                      return (
                        <button
                          key={question}
                          type="button"
                          disabled={busy}
                          onClick={() => ask(question)}
                          className="group flex min-h-[76px] items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md disabled:opacity-50 dark:border-white/10 dark:bg-white/[.03] dark:text-slate-200 dark:hover:border-indigo-400/50"
                        >
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-indigo-600 transition group-hover:bg-indigo-50 dark:bg-white/5 dark:text-indigo-300 dark:group-hover:bg-indigo-500/10">
                            <SuggestionIcon size={17} />
                          </span>
                          <span className="leading-5">{question}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  {messages.map((item, index) => (
                    <MessageRow
                      key={`${item.role}-${index}`}
                      role={item.role}
                      content={item.content}
                    />
                  ))}
                  {busy && (
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-500 text-white">
                        <Sparkles size={16} />
                      </div>
                      <div className="pt-1">
                        <p className="mb-2 text-xs font-bold text-slate-900 dark:text-white">NEXORA AI</p>
                        <div className="flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-500 dark:bg-white/5 dark:text-slate-400">
                          <span className="flex gap-1">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-.25s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-.12s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" />
                          </span>
                          Thinking…
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {showScrollButton && (
              <button
                type="button"
                onClick={() => endRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="sticky bottom-4 left-1/2 mx-auto grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-lg dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
                aria-label="Scroll to latest message"
              >
                <ArrowDown size={16} />
              </button>
            )}
          </div>

          <div className="sticky bottom-0 z-20 border-t border-slate-200/70 bg-white/90 px-3 pb-3 pt-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90 sm:px-6 sm:pb-5">
            <ErrorBanner
              message={error}
              onClose={() => setError("")}
              onRetry={lastQuestion ? retry : null}
            />
            <div className="mx-auto w-full max-w-3xl">
              <div className="rounded-[1.6rem] border border-slate-200 bg-white p-2 shadow-[0_8px_30px_rgba(15,23,42,0.07)] transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 dark:border-white/10 dark:bg-slate-900 dark:shadow-none">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(event) => setMessage(event.target.value.slice(0, 8000))}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey &&
                      !event.nativeEvent?.isComposing
                    ) {
                      event.preventDefault();
                      ask();
                    }
                  }}
                  rows={1}
                  disabled={busy}
                  placeholder="Message NEXORA AI..."
                  className="max-h-40 min-h-12 w-full resize-none bg-transparent px-3 py-3 text-sm leading-6 text-slate-900 outline-none placeholder:text-slate-400 disabled:opacity-60 dark:text-white"
                />
                <div className="flex items-center justify-between px-1 pb-1">
                  <p className="pl-2 text-[10px] text-slate-400">
                    Enter to send · Shift + Enter for a new line
                  </p>
                  <button
                    type="button"
                    onClick={() => ask()}
                    disabled={busy || !message.trim()}
                    aria-label="Send message"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-900 text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-200"
                  >
                    {busy ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : (
                      <ArrowUp size={19} />
                    )}
                  </button>
                </div>
              </div>
              <p className="mt-2 text-center text-[10px] text-slate-400">
                NEXORA AI may make mistakes. Verify important decisions in the source module.
              </p>
            </div>
          </div>
        </main>
      </div>

      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-3xl overflow-hidden rounded-[1.75rem] border border-white/10 bg-white shadow-2xl dark:bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-white/10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.2em] text-indigo-500">History</p>
                <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                  Recent conversations
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-white/5"
                aria-label="Close history"
              >
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-5">
              {history.length ? (
                <div className="space-y-3">
                  {history.map((conversation, index) => (
                    <div
                      key={conversation?._id || `conversation-${index}`}
                      className="rounded-2xl border border-slate-200 p-4 dark:border-white/10"
                    >
                      <p className="text-xs font-bold text-slate-500">
                        {conversation.title || "NEXORA conversation"}
                      </p>
                      <div className="mt-3 space-y-2">
                        {(conversation.messages || []).slice(-6).map((item, itemIndex) => (
                          <div
                            key={itemIndex}
                            className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-white/[.04]"
                          >
                            <span className="mr-2 text-[10px] font-extrabold uppercase text-indigo-500">
                              {item.role}
                            </span>
                            <span className="whitespace-pre-wrap text-slate-700 dark:text-slate-200">
                              {item.content}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-sm text-slate-500">
                  No saved conversations yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
