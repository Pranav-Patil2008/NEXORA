import { useEffect, useState } from "react";

import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Heart,
  Mail,
  MapPin,
  PenLine,
  Send,
  Sparkle,
  Sparkles,
  Star,
  X,
  XCircle,
} from "lucide-react";

import { useParams } from "react-router-dom";

import { invitationService } from "../services";

/* =========================================================
   EXTERNAL INVITATION PAGE
   Ancient Scroll / Royal Invitation Style
========================================================= */

const ExternalInvitationPage = () => {
  const { token } = useParams();

  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const [opening, setOpening] = useState(false);
  const [responding, setResponding] = useState("");

  /* =======================================================
     LOAD INVITATION
  ======================================================= */

  useEffect(() => {
    let active = true;
    let timer;

    setStatus("loading");
    setData(null);
    setMessage("");
    setOpening(false);

    if (!token) {
      setMessage("This invitation link is invalid.");
      setStatus("error");
      return () => {
        active = false;
      };
    }

    invitationService
      .getExternalInvitation(token)
      .then((result) => {
        if (!active) return;

        const invitationData =
          result?.data?.invitation
            ? result.data
            : result?.data || result;

        setData(invitationData);
        setOpening(true);

        timer = window.setTimeout(() => {
          if (!active) return;
          setStatus("ready");
        }, 700);
      })
      .catch((error) => {
        if (!active) return;

        setMessage(
          error?.response?.data?.message ||
            error?.message ||
            "This invitation is invalid or expired."
        );

        setStatus("error");
      });

    return () => {
      active = false;

      if (timer) {
        window.clearTimeout(timer);
      }
    };
  }, [token]);

  /* =======================================================
     RESPOND
  ======================================================= */

  const respond = async (action) => {
    if (responding || !token) return;

    try {
      setResponding(action);
      setMessage("");

      const result =
        await invitationService.respondToExternalInvitation(
          token,
          action
        );

      const updatedData =
        result?.data || result || data;

      setData(updatedData);

      setMessage(
        action === "accept"
          ? "Your place has been reserved successfully."
          : "Your response has been recorded."
      );

      setStatus("done");
    } catch (error) {
      setMessage(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to update this invitation."
      );
    } finally {
      setResponding("");
    }
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (status === "loading") {
    return (
      <InvitationShell>
        <div className="relative z-10">
          <BrandHeader />
          <EnvelopeLoader />
        </div>
      </InvitationShell>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (status === "error") {
    return (
      <InvitationShell>
        <div className="relative z-10">
          <BrandHeader />
          <ErrorState message={message} />
          <InvitationFooter />
        </div>
      </InvitationShell>
    );
  }

  /* =======================================================
     DATA
  ======================================================= */

  const invitation =
    data?.invitation || data || {};

  const event =
    invitation?.event || {};

  const invitationStatus = String(
    invitation?.status || "pending"
  ).toLowerCase();

  const alreadyResponded = [
    "accepted",
    "declined",
    "expired",
    "cancelled",
  ].includes(invitationStatus);

  const done =
    status === "done" || alreadyResponded;

  const recipientName =
    invitation?.recipientName ||
    invitation?.recipient?.name ||
    invitation?.recipient?.fullName ||
    "there";

  return (
    <InvitationShell>
      <div className="relative z-10">

        {/* =================================================
            BRAND HEADER
            ALWAYS ABOVE THE INVITATION
        ================================================== */}

        <BrandHeader />

        {/* =================================================
            INVITATION WRAPPER
        ================================================== */}

        <section
          className={`relative z-20 mt-8 ${
            opening
              ? "animate-[invitationReveal_.9s_cubic-bezier(.16,1,.3,1)]"
              : ""
          }`}
        >
          <Particles />

          {/* =================================================
              ANCIENT SCROLL OUTER
          ================================================== */}

          <div className="relative">

            {/* Top scroll rod */}
            <ScrollRod position="top" />

            {/* Main parchment */}
            <div className="relative mx-1 overflow-hidden rounded-[28px] border border-indigo-200/70 bg-white/95 shadow-[0_35px_100px_rgba(30,41,59,.18)] backdrop-blur-xl dark:border-indigo-400/20 dark:bg-slate-950/95 dark:shadow-black/50 sm:mx-2">

              {/* Parchment texture */}
              <div className="pointer-events-none absolute inset-0 opacity-40">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,.08),transparent_28%),radial-gradient(circle_at_80%_30%,rgba(124,58,237,.06),transparent_30%),radial-gradient(circle_at_40%_90%,rgba(37,99,235,.06),transparent_30%)]" />

                <div className="absolute inset-0 opacity-[0.035] [background-image:radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:18px_18px]" />
              </div>

              {/* Side ornaments */}
              <ScrollSideDecoration side="left" />
              <ScrollSideDecoration side="right" />

              {/* =================================================
                  HERO
              ================================================== */}

              <InvitationHero event={event} />

              {/* =================================================
                  PAPER CONTENT
              ================================================== */}

              <div className="relative overflow-hidden px-5 py-9 sm:px-10 sm:py-12">

                {/* Top glow */}
                <div className="pointer-events-none absolute left-1/2 top-0 h-52 w-96 -translate-x-1/2 rounded-full bg-indigo-200/30 blur-3xl dark:bg-indigo-500/10" />

                {/* Inner parchment frame */}
                <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-indigo-100/60 dark:border-indigo-400/10 sm:inset-5" />

                {/* Personal greeting */}
                <Greeting
                  recipientName={recipientName}
                />

                {/* Event highlights */}
                <EventHighlights event={event} />

                {/* Personal message */}
                {invitation?.message && (
                  <InvitationLetter
                    message={invitation.message}
                  />
                )}

                {/* Response */}
                {done ? (
                  <StatusCard
                    status={
                      status === "done"
                        ? getResponseStatus(
                            data,
                            invitationStatus
                          )
                        : invitationStatus
                    }
                    message={
                      message ||
                      getStatusMessage(
                        invitationStatus
                      )
                    }
                  />
                ) : (
                  <ResponseSection
                    responding={responding}
                    onRespond={respond}
                  />
                )}

                {/* Bottom seal */}
                <InvitationSeal />
              </div>
            </div>

            {/* Bottom scroll rod */}
            <ScrollRod position="bottom" />
          </div>
        </section>

        {/* Footer */}
        <InvitationFooter />
      </div>
    </InvitationShell>
  );
};

/* =========================================================
   BRAND HEADER
   IMPORTANT: normal document flow
   NEVER absolute
========================================================= */

const BrandHeader = () => (
  <header className="relative z-50 flex flex-col items-center text-center">

    {/* Logo */}
    <div className="relative">

      {/* Outer glow */}
      <div className="absolute inset-[-10px] rounded-[30px] bg-indigo-400/20 blur-xl dark:bg-indigo-500/10" />

      <div className="relative flex h-[78px] w-[78px] items-center justify-center rounded-[27px] border border-white/60 bg-gradient-to-br from-indigo-500 via-violet-600 to-blue-600 text-white shadow-[0_18px_45px_rgba(79,70,229,.30)] transition-all duration-500 hover:scale-105 hover:rotate-2 dark:border-white/10">

        <div className="relative">
          <Mail
            size={31}
            strokeWidth={2.2}
          />

          <span className="absolute -right-4 -top-4">
            <Sparkle
              size={14}
              className="animate-[sparkleFloat_3s_ease-in-out_infinite]"
            />
          </span>

          <span className="absolute -bottom-3 -left-4">
            <Star
              size={9}
              className="animate-[sparkleFloat_3.5s_ease-in-out_infinite]"
            />
          </span>
        </div>
      </div>
    </div>

    {/* Brand name */}
    <div className="mt-5 flex items-center justify-center gap-3">

      <span className="h-px w-12 bg-gradient-to-r from-transparent to-indigo-300 dark:to-indigo-500/30" />

      <span className="text-[11px] font-black uppercase tracking-[0.38em] text-indigo-600 dark:text-indigo-300">
        NEXORA
      </span>

      <span className="h-px w-12 bg-gradient-to-l from-transparent to-indigo-300 dark:to-indigo-500/30" />
    </div>

    <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400">
      Where Campus Connects
    </p>
  </header>
);

/* =========================================================
   SCROLL ROD
========================================================= */

const ScrollRod = ({ position }) => {
  const top = position === "top";

  return (
    <div
      className={`relative z-30 ${
        top ? "mb-[-8px]" : "mt-[-8px]"
      }`}
    >
      <div className="mx-auto flex items-center">

        <div className="h-5 w-6 shrink-0 rounded-l-full border border-indigo-300 bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 shadow-md dark:border-indigo-400/30" />

        <div className="h-3 flex-1 rounded-full border-y border-indigo-200 bg-gradient-to-r from-indigo-500/90 via-violet-500/90 to-blue-500/90 shadow-[0_5px_15px_rgba(79,70,229,.20)] dark:border-indigo-400/20" />

        <div className="h-5 w-6 shrink-0 rounded-r-full border border-indigo-300 bg-gradient-to-r from-blue-600 via-violet-600 to-indigo-600 shadow-md dark:border-indigo-400/30" />
      </div>
    </div>
  );
};

/* =========================================================
   SCROLL SIDE DECORATION
========================================================= */

const ScrollSideDecoration = ({ side }) => (
  <div
    className={`pointer-events-none absolute top-20 z-20 hidden h-[calc(100%-160px)] w-5 sm:block ${
      side === "left"
        ? "left-2"
        : "right-2"
    }`}
  >
    <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-indigo-200 to-transparent dark:via-indigo-500/20" />

    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
      <Sparkle
        size={12}
        className="text-indigo-300 dark:text-indigo-500/40"
      />
    </div>
  </div>
);

/* =========================================================
   HERO
========================================================= */

const InvitationHero = ({ event }) => (
  <div className="relative overflow-hidden bg-gradient-to-br from-[#312e81] via-[#5b21b6] to-[#2563eb] px-6 py-12 text-center text-white sm:px-12 sm:py-14">

    {/* Aurora */}
    <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl animate-[softPulse_5s_ease-in-out_infinite]" />

    <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl animate-[softPulse_6s_ease-in-out_infinite]" />

    <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-3xl" />

    {/* Decorative stars */}
    <Sparkle
      size={16}
      className="absolute left-[9%] top-10 animate-[sparkleFloat_3s_ease-in-out_infinite]"
    />

    <Sparkle
      size={12}
      className="absolute right-[13%] top-16 animate-[sparkleFloat_4s_ease-in-out_infinite]"
    />

    <Star
      size={13}
      className="absolute bottom-10 left-[19%] animate-[sparkleFloat_4.5s_ease-in-out_infinite]"
    />

    <Star
      size={10}
      className="absolute bottom-8 right-[23%] animate-[sparkleFloat_3.5s_ease-in-out_infinite]"
    />

    {/* Decorative crown-like line */}
    <div className="relative mx-auto mb-5 flex max-w-xs items-center justify-center gap-2">
      <span className="h-px flex-1 bg-white/20" />

      <Sparkles
        size={14}
        className="text-indigo-100"
      />

      <span className="h-px flex-1 bg-white/20" />
    </div>

    {/* Hero content */}
    <div className="relative mx-auto max-w-xl">

      <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[9px] font-black uppercase tracking-[0.22em] text-indigo-50 shadow-lg backdrop-blur-md">
        <Sparkles size={12} />
        You are warmly invited
      </div>

      <h1 className="mt-6 break-words text-3xl font-black leading-tight tracking-tight sm:text-5xl">
        {event?.title || "You are invited"}
      </h1>

      <div className="mx-auto mt-6 flex items-center justify-center gap-3">
        <span className="h-px w-10 bg-white/30" />

        <Heart
          size={15}
          className="animate-pulse fill-white/90 text-white"
        />

        <span className="h-px w-10 bg-white/30" />
      </div>

      <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-indigo-100 sm:text-[15px]">
        A special invitation from the NEXORA community.
        We would be delighted to have you be part of
        this experience.
      </p>
    </div>
  </div>
);

/* =========================================================
   GREETING
========================================================= */

const Greeting = ({ recipientName }) => (
  <div className="relative z-10 text-center">

    <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">
      This invitation is especially for
    </div>

    <h2 className="mt-3 break-words text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
      {recipientName}
    </h2>

    <div className="mx-auto mt-5 flex items-center justify-center gap-3">

      <span className="h-px w-12 bg-gradient-to-r from-transparent to-indigo-200 dark:to-indigo-500/20" />

      <div className="grid h-8 w-8 place-items-center rounded-full border border-indigo-100 bg-indigo-50 text-indigo-500 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300">
        <Heart
          size={12}
          className="fill-current"
        />
      </div>

      <span className="h-px w-12 bg-gradient-to-l from-transparent to-indigo-200 dark:to-indigo-500/20" />
    </div>
  </div>
);

/* =========================================================
   EVENT HIGHLIGHTS
========================================================= */

const EventHighlights = ({ event }) => {
  const hasDate = Boolean(event?.date);
  const hasLocation = Boolean(event?.location);

  if (!hasDate && !hasLocation) {
    return null;
  }

  return (
    <div className="relative z-10 mt-9 grid gap-3 sm:grid-cols-2">

      {hasDate && (
        <InfoCard
          icon={<CalendarDays size={19} />}
          label="Date & Time"
          value={formatEventDate(event.date)}
        />
      )}

      {hasLocation && (
        <InfoCard
          icon={<MapPin size={19} />}
          label="Location"
          value={event.location}
        />
      )}
    </div>
  );
};

/* =========================================================
   INFO CARD
========================================================= */

const InfoCard = ({
  icon,
  label,
  value,
}) => (
  <div className="group relative overflow-hidden rounded-[22px] border border-indigo-100/80 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_15px_35px_rgba(79,70,229,.10)] dark:border-white/[0.08] dark:from-white/[0.04] dark:to-white/[0.02] dark:hover:border-indigo-400/30">

    <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-indigo-100/50 blur-2xl transition-opacity duration-300 group-hover:opacity-100 dark:bg-indigo-500/10" />

    <div className="relative flex items-start gap-3">

      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-100 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3 dark:bg-white/[0.06] dark:text-indigo-300 dark:ring-white/5">
        {icon}
      </div>

      <div className="min-w-0 pt-0.5">

        <div className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400">
          {label}
        </div>

        <div className="mt-1 break-words text-sm font-bold leading-6 text-slate-700 dark:text-slate-200">
          {value}
        </div>
      </div>
    </div>
  </div>
);

/* =========================================================
   INVITATION LETTER
========================================================= */

const InvitationLetter = ({ message }) => (
  <div className="relative z-10 mt-9 overflow-hidden rounded-[26px] border border-indigo-100 bg-gradient-to-br from-[#fffdf8] via-white to-indigo-50/40 px-6 py-7 shadow-sm sm:px-8 sm:py-8 dark:border-white/[0.08] dark:from-white/[0.035] dark:via-white/[0.025] dark:to-indigo-500/[0.04]">

    {/* Quote */}
    <div className="pointer-events-none absolute -right-2 -top-7 select-none font-serif text-[110px] leading-none text-indigo-100/80 dark:text-indigo-400/[0.08]">
      ”
    </div>

    {/* Header */}
    <div className="relative flex items-center gap-3">

      <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
        <PenLine size={16} />
      </div>

      <div>
        <div className="text-[9px] font-black uppercase tracking-[0.22em] text-indigo-500">
          A personal note
        </div>

        <div className="mt-0.5 text-[11px] font-semibold text-slate-400">
          From the NEXORA Event Team
        </div>
      </div>
    </div>

    {/* Message */}
    <div className="relative mt-6 whitespace-pre-wrap text-[14px] leading-7 text-slate-600 dark:text-slate-300">
      {message}
    </div>

    {/* Signature */}
    <div className="relative mt-7 border-t border-slate-200/80 pt-5 dark:border-white/10">

      <div className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400">
        With warm regards
      </div>

      <div className="mt-2 text-2xl font-black italic tracking-tight text-indigo-600 dark:text-indigo-300">
        NEXORA
      </div>

      <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
        Event Management Team
      </div>
    </div>
  </div>
);

/* =========================================================
   RESPONSE SECTION
========================================================= */

const ResponseSection = ({
  responding,
  onRespond,
}) => (
  <div className="relative z-10 mt-10">

    <div className="mx-auto max-w-md text-center">

      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
        <Send size={19} />
      </div>

      <h3 className="mt-4 text-lg font-black text-slate-900 dark:text-white">
        Will you join us?
      </h3>

      <p className="mt-1 text-xs leading-5 text-slate-400">
        Let the organizer know your response.
      </p>
    </div>

    <div className="mt-6 grid gap-3 sm:grid-cols-2">

      {/* Decline */}
      <button
        type="button"
        disabled={Boolean(responding)}
        onClick={() => onRespond("decline")}
        className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-black text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 hover:shadow-lg active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:border-rose-400/30 dark:hover:bg-rose-400/10"
      >
        <span className="relative flex items-center justify-center gap-2">

          {responding === "decline" ? (
            <Spinner />
          ) : (
            <X
              size={17}
              className="transition-transform duration-300 group-hover:rotate-90"
            />
          )}

          {responding === "decline"
            ? "Declining..."
            : "Maybe next time"}
        </span>
      </button>

      {/* Accept */}
      <button
        type="button"
        disabled={Boolean(responding)}
        onClick={() => onRespond("accept")}
        className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 px-5 py-4 text-sm font-black text-white shadow-[0_12px_30px_rgba(79,70,229,.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(79,70,229,.35)] active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60"
      >

        {/* Shine */}
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

        {/* Glow */}
        <span className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 blur-2xl" />
        </span>

        <span className="relative flex items-center justify-center gap-2">

          {responding === "accept" ? (
            <Spinner />
          ) : (
            <Check
              size={18}
              strokeWidth={2.8}
              className="transition-transform duration-300 group-hover:scale-125"
            />
          )}

          {responding === "accept"
            ? "Accepting..."
            : "Accept Invitation"}

          {!responding && (
            <ArrowRight
              size={15}
              className="ml-1 transition-transform duration-300 group-hover:translate-x-1"
            />
          )}
        </span>
      </button>
    </div>

    <p className="mt-4 text-center text-[10px] text-slate-400">
      Your response will be securely recorded.
    </p>
  </div>
);

/* =========================================================
   STATUS CARD
========================================================= */

const StatusCard = ({
  status,
  message,
}) => {
  const accepted = status === "accepted";
  const declined = status === "declined";
  const expired = status === "expired";
  const cancelled = status === "cancelled";

  let icon = <CheckCircle2 size={28} />;
  let title = "Invitation accepted";
  let textClass =
    "text-emerald-700 dark:text-emerald-300";
  let bgClass =
    "from-emerald-50 to-teal-50/50 dark:from-emerald-400/10 dark:to-teal-400/5";
  let iconBg =
    "bg-white dark:bg-white/[0.06]";

  if (declined) {
    icon = <XCircle size={28} />;
    title = "Invitation declined";
    textClass =
      "text-rose-700 dark:text-rose-300";
    bgClass =
      "from-rose-50 to-pink-50/50 dark:from-rose-400/10 dark:to-pink-400/5";
  }

  if (expired) {
    icon = <Clock3 size={28} />;
    title = "Invitation expired";
    textClass =
      "text-amber-700 dark:text-amber-300";
    bgClass =
      "from-amber-50 to-orange-50/50 dark:from-amber-400/10 dark:to-orange-400/5";
  }

  if (cancelled) {
    icon = <XCircle size={28} />;
    title = "Invitation cancelled";
    textClass =
      "text-slate-600 dark:text-slate-300";
    bgClass =
      "from-slate-100 to-slate-50 dark:from-white/[0.06] dark:to-white/[0.02]";
  }

  return (
    <div
      className={`relative z-10 mt-10 overflow-hidden rounded-[28px] bg-gradient-to-br p-7 text-center animate-[statusPop_.6s_ease-out] ${bgClass}`}
    >

      {/* Decorative circle */}
      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/30 blur-2xl" />

      <div className="relative">

        <div
          className={`mx-auto grid h-16 w-16 place-items-center rounded-full shadow-sm ${iconBg} ${textClass}`}
        >
          <span
            className={
              accepted
                ? "animate-[successIcon_.7s_ease-out]"
                : ""
            }
          >
            {icon}
          </span>
        </div>

        <h3
          className={`mt-5 text-lg font-black ${textClass}`}
        >
          {title}
        </h3>

        <p
          className={`mx-auto mt-2 max-w-md text-sm leading-6 opacity-80 ${textClass}`}
        >
          {message}
        </p>

        {accepted && (
          <>
            <div className="mt-5 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-300">
              <Sparkles size={12} />
              We look forward to seeing you
              <Sparkles size={12} />
            </div>

            <SuccessParticles />
          </>
        )}

        {declined && (
          <div className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-500 dark:text-rose-300">
            Thank you for letting us know
          </div>
        )}

        {expired && (
          <div className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-300">
            Please contact the event organizer
          </div>
        )}

        {cancelled && (
          <div className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Please contact the event organizer
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   SUCCESS PARTICLES
========================================================= */

const SuccessParticles = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden">
    {Array.from({ length: 12 }).map(
      (_, index) => (
        <span
          key={index}
          className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-emerald-400 animate-[successParticle_1.4s_ease-out_forwards]"
          style={{
            "--x": `${
              Math.cos(
                (index / 12) * Math.PI * 2
              ) * 100
            }px`,
            "--y": `${
              Math.sin(
                (index / 12) * Math.PI * 2
              ) * 100
            }px`,
            animationDelay: `${index * 35}ms`,
          }}
        />
      )
    )}
  </div>
);

/* =========================================================
   INVITATION SEAL
========================================================= */

const InvitationSeal = () => (
  <div className="relative z-10 mt-10 flex items-center justify-center gap-4">

    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-indigo-200 to-indigo-200 dark:via-white/10 dark:to-white/10" />

    <div className="relative grid h-12 w-12 place-items-center rounded-full border border-indigo-100 bg-indigo-50 text-indigo-500 shadow-sm transition-all duration-500 hover:scale-110 hover:rotate-12 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300">

      <Sparkles size={16} />

      <span className="absolute inset-0 rounded-full border border-indigo-300/20 animate-ping" />
    </div>

    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-indigo-200 to-indigo-200 dark:via-white/10 dark:to-white/10" />
  </div>
);

/* =========================================================
   FOOTER
========================================================= */

const InvitationFooter = () => (
  <footer className="relative z-10 mt-8 pb-3 text-center">

    <div className="text-xs font-black text-slate-600 dark:text-slate-300">
      NEXORA Event Management
    </div>

    <p className="mt-1 text-[10px] text-slate-400">
      Creating meaningful event experiences.
    </p>

    <div className="mt-4 flex items-center justify-center gap-2 text-[8px] font-black uppercase tracking-[0.3em] text-slate-300 dark:text-slate-600">

      <span className="h-px w-6 bg-slate-200 dark:bg-white/10" />

      WHERE CAMPUS CONNECTS

      <span className="h-px w-6 bg-slate-200 dark:bg-white/10" />
    </div>
  </footer>
);

/* =========================================================
   SHELL
========================================================= */

const InvitationShell = ({ children }) => (
  <main className="relative min-h-screen overflow-hidden bg-[#f7f8ff] px-4 py-8 sm:px-6 sm:py-12 dark:bg-[#050816]">

    {/* =====================================================
        FIXED BACKGROUND
        ALWAYS BEHIND CONTENT
    ===================================================== */}

    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">

      <div className="absolute -left-40 -top-32 h-[420px] w-[420px] rounded-full bg-indigo-300/20 blur-[100px] dark:bg-indigo-600/10" />

      <div className="absolute -right-40 top-[30%] h-[420px] w-[420px] rounded-full bg-violet-300/20 blur-[110px] dark:bg-violet-600/10" />

      <div className="absolute -bottom-40 left-[30%] h-[400px] w-[400px] rounded-full bg-blue-300/15 blur-[110px] dark:bg-blue-600/10" />

      <div className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04] [background-image:radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:24px_24px]" />
    </div>

    {/* =====================================================
        CONTENT
    ===================================================== */}

    <div className="relative z-10 mx-auto w-full max-w-2xl">
      {children}
    </div>

    {/* =====================================================
        ANIMATIONS
    ===================================================== */}

    <style>
      {`
        @keyframes invitationReveal {
          0% {
            opacity: 0;
            transform:
              translateY(40px)
              scale(.95)
              rotateX(5deg);
          }

          60% {
            opacity: 1;
            transform:
              translateY(-6px)
              scale(1.01)
              rotateX(0deg);
          }

          100% {
            opacity: 1;
            transform:
              translateY(0)
              scale(1)
              rotateX(0deg);
          }
        }

        @keyframes softPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: .35;
          }

          50% {
            transform: scale(1.18);
            opacity: .75;
          }
        }

        @keyframes sparkleFloat {
          0%,
          100% {
            transform:
              translateY(0)
              rotate(0deg);
            opacity: .35;
          }

          50% {
            transform:
              translateY(-10px)
              rotate(15deg);
            opacity: 1;
          }
        }

        @keyframes envelopeFloat {
          0%,
          100% {
            transform:
              translateY(0)
              rotate(0deg);
          }

          50% {
            transform:
              translateY(-8px)
              rotate(1deg);
          }
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes statusPop {
          0% {
            opacity: 0;
            transform: scale(.82) translateY(15px);
          }

          70% {
            transform: scale(1.03) translateY(0);
          }

          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes successIcon {
          0% {
            transform: scale(.3) rotate(-20deg);
            opacity: 0;
          }

          60% {
            transform: scale(1.18) rotate(5deg);
            opacity: 1;
          }

          100% {
            transform: scale(1) rotate(0);
          }
        }

        @keyframes successParticle {
          0% {
            opacity: 1;
            transform:
              translate(-50%, -50%)
              translate(0, 0)
              scale(1);
          }

          100% {
            opacity: 0;
            transform:
              translate(-50%, -50%)
              translate(var(--x), var(--y))
              scale(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}
    </style>
  </main>
);

/* =========================================================
   PARTICLES
========================================================= */

const Particles = () => {
  const particles = [
    ["8%", "18%", 5, "0s"],
    ["92%", "22%", 4, ".8s"],
    ["4%", "62%", 3, "1.4s"],
    ["96%", "70%", 5, "2s"],
    ["15%", "88%", 4, "2.6s"],
    ["85%", "91%", 3, "1.8s"],
    ["25%", "8%", 3, "1s"],
    ["78%", "10%", 4, "2.2s"],
  ];

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {particles.map(
        ([left, top, size, delay], index) => (
          <span
            key={index}
            className="absolute rounded-full bg-indigo-400/40 animate-[sparkleFloat_4s_ease-in-out_infinite] dark:bg-indigo-300/30"
            style={{
              left,
              top,
              width: size,
              height: size,
              animationDelay: delay,
            }}
          />
        )
      )}
    </div>
  );
};

/* =========================================================
   ENVELOPE LOADER
========================================================= */

const EnvelopeLoader = () => (
  <div className="relative z-10 py-16 text-center">

    <div className="relative mx-auto h-32 w-40 animate-[envelopeFloat_2.5s_ease-in-out_infinite]">

      <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="absolute bottom-0 h-24 w-full rounded-2xl border border-indigo-200 bg-white shadow-[0_20px_50px_rgba(79,70,229,.16)] dark:border-indigo-400/20 dark:bg-slate-900" />

      <div
        className="absolute left-0 top-2 h-24 w-40 rounded-2xl border border-indigo-200 bg-indigo-50 dark:border-indigo-400/20 dark:bg-indigo-950/40"
        style={{
          clipPath:
            "polygon(0 0, 100% 0, 50% 72%)",
        }}
      />

      <div className="absolute inset-0 grid place-items-center text-indigo-600 dark:text-indigo-300">
        <Mail
          size={30}
          className="animate-pulse"
        />
      </div>

      <Sparkle
        size={13}
        className="absolute -left-5 top-6 animate-[sparkleFloat_2s_ease-in-out_infinite] text-indigo-400"
      />

      <Sparkle
        size={11}
        className="absolute -right-5 top-10 animate-[sparkleFloat_2.5s_ease-in-out_infinite] text-violet-400"
      />
    </div>

    <div className="mt-8 flex items-center justify-center gap-2">

      <Sparkles
        size={14}
        className="animate-pulse text-indigo-500"
      />

      <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
        Opening your invitation…
      </p>

      <Sparkles
        size={14}
        className="animate-pulse text-violet-500"
      />
    </div>

    <p className="mt-2 text-[10px] text-slate-400">
      Preparing something special for you
    </p>
  </div>
);

/* =========================================================
   SPINNER
========================================================= */

const Spinner = () => (
  <span
    className="h-4 w-4 animate-[spin_.7s_linear_infinite] rounded-full border-2 border-current border-t-transparent"
    aria-hidden="true"
  />
);

/* =========================================================
   ERROR STATE
========================================================= */

const ErrorState = ({ message }) => (
  <div className="relative z-10 py-16 text-center">

    <div className="relative mx-auto grid h-20 w-20 place-items-center rounded-[26px] bg-gradient-to-br from-rose-50 to-red-100 text-rose-500 shadow-lg shadow-rose-500/10 dark:from-rose-400/10 dark:to-red-400/5 dark:text-rose-300">

      <XCircle size={36} />

      <span className="absolute inset-0 rounded-[26px] border border-rose-200 dark:border-rose-400/20" />
    </div>

    <h1 className="mt-6 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
      Invitation unavailable
    </h1>

    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
      {message}
    </p>

    <div className="mx-auto mt-7 flex max-w-sm items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm dark:border-white/10 dark:bg-white/[0.03]">

      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400">
        <Mail size={16} />
      </div>

      <span className="text-xs leading-5 text-slate-400">
        Please contact the event organizer if you
        believe you received this invitation by
        mistake or if you need assistance.
      </span>
    </div>
  </div>
);

/* =========================================================
   DATE FORMATTER
========================================================= */

const formatEventDate = (date) => {
  if (!date) {
    return "Date to be announced";
  }

  try {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return String(date);
    }

    return parsed.toLocaleString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return String(date);
  }
};

/* =========================================================
   RESPONSE STATUS HELPER
========================================================= */

const getResponseStatus = (
  data,
  fallback
) => {
  const returnedInvitation =
    data?.invitation ||
    data ||
    {};

  return String(
    returnedInvitation?.status ||
      fallback ||
      "accepted"
  ).toLowerCase();
};

/* =========================================================
   STATUS MESSAGE HELPER
========================================================= */

const getStatusMessage = (status) => {
  switch (String(status).toLowerCase()) {
    case "accepted":
      return "Your place has been reserved successfully.";

    case "declined":
      return "Your response has been recorded.";

    case "expired":
      return "This invitation is no longer available.";

    case "cancelled":
      return "This invitation has been cancelled by the organizer.";

    default:
      return "Your invitation has been processed.";
  }
};

export default ExternalInvitationPage;



// import { useEffect, useState } from "react";

// import {
//   ArrowRight,
//   CalendarDays,
//   Check,
//   CheckCircle2,
//   Clock3,
//   Heart,
//   Mail,
//   MapPin,
//   PenLine,
//   Send,
//   Sparkle,
//   Sparkles,
//   Star,
//   X,
//   XCircle,
// } from "lucide-react";

// import { useParams } from "react-router-dom";

// import { invitationService } from "../services";

// /* =========================================================
//    EXTERNAL INVITATION PAGE
// ========================================================= */

// const ExternalInvitationPage = () => {
//   const { token } = useParams();

//   const [data, setData] = useState(null);
//   const [status, setStatus] = useState("loading");
//   const [message, setMessage] = useState("");
//   const [opening, setOpening] = useState(false);
//   const [responding, setResponding] = useState("");

//   /* =======================================================
//      LOAD INVITATION
//   ======================================================= */

//   useEffect(() => {
//     let active = true;
//     let timer;

//     setStatus("loading");
//     setData(null);
//     setMessage("");
//     setOpening(false);

//     invitationService
//       .getExternalInvitation(token)
//       .then((result) => {
//         if (!active) return;

//         const invitationData = result?.data || result;

//         setData(invitationData);
//         setOpening(true);

//         timer = window.setTimeout(() => {
//           if (!active) return;
//           setStatus("ready");
//         }, 700);
//       })
//       .catch((error) => {
//         if (!active) return;

//         setMessage(
//           error?.response?.data?.message ||
//             error?.message ||
//             "This invitation is invalid or expired."
//         );

//         setStatus("error");
//       });

//     return () => {
//       active = false;

//       if (timer) {
//         window.clearTimeout(timer);
//       }
//     };
//   }, [token]);

//   /* =======================================================
//      RESPOND
//   ======================================================= */

//   const respond = async (action) => {
//     if (responding) return;

//     try {
//       setResponding(action);
//       setMessage("");

//       const result =
//         await invitationService.respondToExternalInvitation(
//           token,
//           action
//         );

//       const updatedData = result?.data || data;

//       setData(updatedData);

//       setMessage(
//         action === "accept"
//           ? "Your place has been reserved successfully."
//           : "Your response has been recorded."
//       );

//       setStatus("done");
//     } catch (error) {
//       setMessage(
//         error?.response?.data?.message ||
//           error?.message ||
//           "Unable to update this invitation."
//       );
//     } finally {
//       setResponding("");
//     }
//   };

//   /* =======================================================
//      LOADING
//   ======================================================= */

//   if (status === "loading") {
//     return (
//       <InvitationShell>
//         <EnvelopeLoader />
//       </InvitationShell>
//     );
//   }

//   /* =======================================================
//      ERROR
//   ======================================================= */

//   if (status === "error") {
//     return (
//       <InvitationShell>
//         <ErrorState message={message} />
//       </InvitationShell>
//     );
//   }

//   /* =======================================================
//      DATA
//   ======================================================= */

//   const invitation = data?.invitation || data || {};
//   const event = invitation.event || {};

//   const invitationStatus = String(
//     invitation.status || "pending"
//   ).toLowerCase();

//   const alreadyResponded = [
//     "accepted",
//     "declined",
//     "expired",
//     "cancelled",
//   ].includes(invitationStatus);

//   const done = status === "done" || alreadyResponded;

//   const recipientName =
//     invitation.recipientName ||
//     invitation.recipient?.name ||
//     "there";

//   return (
//     <InvitationShell>
//       <div
//         className={`relative ${
//           opening
//             ? "animate-[invitationReveal_.9s_cubic-bezier(.16,1,.3,1)]"
//             : ""
//         }`}
//       >
//         <Particles />

//         {/* =================================================
//             TOP BRAND
//         ================================================== */}

//         <BrandHeader />

//         {/* =================================================
//             MAIN INVITATION
//         ================================================== */}

//         <section className="relative z-10 mt-8">
//           <div className="relative overflow-hidden rounded-[34px] border border-white/70 bg-white/90 shadow-[0_35px_100px_rgba(30,41,59,.16)] backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/90 dark:shadow-black/40">

//             {/* =================================================
//                 HERO
//             ================================================== */}

//             <InvitationHero event={event} />

//             {/* =================================================
//                 PAPER CONTENT
//             ================================================== */}

//             <div className="relative overflow-hidden px-5 py-8 sm:px-10 sm:py-11">

//               {/* Paper glow */}
//               <div className="pointer-events-none absolute left-1/2 top-0 h-52 w-80 -translate-x-1/2 rounded-full bg-indigo-200/30 blur-3xl dark:bg-indigo-500/5" />

//               {/* Side decoration */}
//               <div className="pointer-events-none absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-indigo-500 via-violet-400 to-cyan-400" />

//               {/* =================================================
//                   PERSONAL GREETING
//               ================================================== */}

//               <Greeting recipientName={recipientName} />

//               {/* =================================================
//                   EVENT HIGHLIGHTS
//               ================================================== */}

//               <EventHighlights event={event} />

//               {/* =================================================
//                   MESSAGE
//               ================================================== */}

//               {invitation.message && (
//                 <InvitationLetter
//                   message={invitation.message}
//                 />
//               )}

//               {/* =================================================
//                   RESPONSE
//               ================================================== */}

//               {done ? (
//                 <StatusCard
//                   status={
//                     status === "done"
//                       ? getResponseStatus(
//                           data,
//                           invitationStatus
//                         )
//                       : invitationStatus
//                   }
//                   message={
//                     message ||
//                     getStatusMessage(
//                       invitationStatus
//                     )
//                   }
//                 />
//               ) : (
//                 <ResponseSection
//                   responding={responding}
//                   onRespond={respond}
//                 />
//               )}

//               {/* =================================================
//                   BOTTOM SEAL
//               ================================================== */}

//               <InvitationSeal />
//             </div>
//           </div>
//         </section>

//         {/* =================================================
//             FOOTER
//         ================================================== */}

//         <InvitationFooter />
//       </div>
//     </InvitationShell>
//   );
// };

// /* =========================================================
//    BRAND HEADER
// ========================================================= */

// const BrandHeader = () => (
//   <header className="relative z-10 text-center">

//     <div className="mx-auto flex h-[74px] w-[74px] items-center justify-center rounded-[26px] bg-gradient-to-br from-indigo-500 via-violet-600 to-blue-600 text-white shadow-[0_15px_40px_rgba(79,70,229,.28)] transition-all duration-500 hover:scale-105 hover:rotate-3">
//       <div className="relative">
//         <Mail size={30} strokeWidth={2.2} />

//         <span className="absolute -right-3 -top-3">
//           <Sparkle
//             size={13}
//             className="animate-[sparkleFloat_3s_ease-in-out_infinite]"
//           />
//         </span>
//       </div>
//     </div>

//     <div className="mt-5 flex items-center justify-center gap-3">
//       <span className="h-px w-10 bg-gradient-to-r from-transparent to-indigo-300 dark:to-indigo-500/30" />

//       <span className="text-[11px] font-black uppercase tracking-[0.38em] text-indigo-600 dark:text-indigo-300">
//         NEXORA
//       </span>

//       <span className="h-px w-10 bg-gradient-to-l from-transparent to-indigo-300 dark:to-indigo-500/30" />
//     </div>

//     <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400">
//       Where Campus Connects
//     </p>
//   </header>
// );

// /* =========================================================
//    HERO
// ========================================================= */

// const InvitationHero = ({ event }) => (
//   <div className="relative overflow-hidden bg-gradient-to-br from-[#312e81] via-[#5b21b6] to-[#2563eb] px-6 py-12 text-center text-white sm:px-12 sm:py-14">

//     {/* Aurora */}
//     <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl animate-[softPulse_5s_ease-in-out_infinite]" />

//     <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl animate-[softPulse_6s_ease-in-out_infinite]" />

//     <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-3xl" />

//     {/* Stars */}
//     <Sparkle
//       size={16}
//       className="absolute left-[9%] top-10 animate-[sparkleFloat_3s_ease-in-out_infinite]"
//     />

//     <Sparkle
//       size={12}
//       className="absolute right-[13%] top-16 animate-[sparkleFloat_4s_ease-in-out_infinite]"
//     />

//     <Star
//       size={13}
//       className="absolute bottom-10 left-[19%] animate-[sparkleFloat_4.5s_ease-in-out_infinite]"
//     />

//     <Star
//       size={10}
//       className="absolute bottom-8 right-[23%] animate-[sparkleFloat_3.5s_ease-in-out_infinite]"
//     />

//     {/* Hero content */}
//     <div className="relative mx-auto max-w-xl">

//       <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[9px] font-black uppercase tracking-[0.22em] text-indigo-50 shadow-lg backdrop-blur-md">
//         <Sparkles size={12} />
//         You are warmly invited
//       </div>

//       <h1 className="mt-6 break-words text-3xl font-black leading-tight tracking-tight sm:text-5xl">
//         {event.title || "You are invited"}
//       </h1>

//       <div className="mx-auto mt-6 flex items-center justify-center gap-3">
//         <span className="h-px w-10 bg-white/30" />

//         <Heart
//           size={15}
//           className="fill-white/90 text-white animate-pulse"
//         />

//         <span className="h-px w-10 bg-white/30" />
//       </div>

//       <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-indigo-100 sm:text-[15px]">
//         A special invitation from the NEXORA community.
//         We would be delighted to have you be part of
//         this experience.
//       </p>
//     </div>
//   </div>
// );

// /* =========================================================
//    GREETING
// ========================================================= */

// const Greeting = ({ recipientName }) => (
//   <div className="relative text-center">

//     <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">
//       This invitation is especially for
//     </div>

//     <h2 className="mt-3 break-words text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
//       {recipientName}
//     </h2>

//     <div className="mx-auto mt-5 flex items-center justify-center gap-3">
//       <span className="h-px w-12 bg-slate-200 dark:bg-white/10" />

//       <div className="grid h-7 w-7 place-items-center rounded-full bg-indigo-50 text-indigo-500 dark:bg-indigo-400/10 dark:text-indigo-300">
//         <Heart
//           size={12}
//           className="fill-current"
//         />
//       </div>

//       <span className="h-px w-12 bg-slate-200 dark:bg-white/10" />
//     </div>
//   </div>
// );

// /* =========================================================
//    EVENT HIGHLIGHTS
// ========================================================= */

// const EventHighlights = ({ event }) => {
//   const hasDate = Boolean(event.date);
//   const hasLocation = Boolean(event.location);

//   if (!hasDate && !hasLocation) {
//     return null;
//   }

//   return (
//     <div className="relative mt-9 grid gap-3 sm:grid-cols-2">

//       {hasDate && (
//         <InfoCard
//           icon={<CalendarDays size={19} />}
//           label="Date & Time"
//           value={formatEventDate(event.date)}
//         />
//       )}

//       {hasLocation && (
//         <InfoCard
//           icon={<MapPin size={19} />}
//           label="Location"
//           value={event.location}
//         />
//       )}
//     </div>
//   );
// };

// /* =========================================================
//    INFO CARD
// ========================================================= */

// const InfoCard = ({
//   icon,
//   label,
//   value,
// }) => (
//   <div className="group relative overflow-hidden rounded-[22px] border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_15px_35px_rgba(79,70,229,.10)] dark:border-white/[0.08] dark:from-white/[0.04] dark:to-white/[0.02] dark:hover:border-indigo-400/30">

//     <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-indigo-100/50 blur-2xl transition-opacity duration-300 group-hover:opacity-100 dark:bg-indigo-500/10" />

//     <div className="relative flex items-start gap-3">

//       <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-100 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3 dark:bg-white/[0.06] dark:text-indigo-300 dark:ring-white/5">
//         {icon}
//       </div>

//       <div className="min-w-0 pt-0.5">

//         <div className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400">
//           {label}
//         </div>

//         <div className="mt-1 break-words text-sm font-bold leading-6 text-slate-700 dark:text-slate-200">
//           {value}
//         </div>
//       </div>
//     </div>
//   </div>
// );

// /* =========================================================
//    INVITATION LETTER
// ========================================================= */

// const InvitationLetter = ({ message }) => (
//   <div className="relative mt-9 overflow-hidden rounded-[26px] border border-amber-100 bg-gradient-to-br from-[#fffdf8] via-white to-indigo-50/40 px-6 py-7 shadow-sm sm:px-8 sm:py-8 dark:border-white/[0.08] dark:from-white/[0.035] dark:via-white/[0.025] dark:to-indigo-500/[0.04]">

//     {/* Quote */}
//     <div className="pointer-events-none absolute -right-2 -top-7 select-none font-serif text-[110px] leading-none text-indigo-100/80 dark:text-indigo-400/[0.08]">
//       ”
//     </div>

//     {/* Top line */}
//     <div className="relative flex items-center gap-3">

//       <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
//         <PenLine size={16} />
//       </div>

//       <div>
//         <div className="text-[9px] font-black uppercase tracking-[0.22em] text-indigo-500">
//           A personal note
//         </div>

//         <div className="mt-0.5 text-[11px] font-semibold text-slate-400">
//           From the NEXORA Event Team
//         </div>
//       </div>
//     </div>

//     {/* Message */}
//     <div className="relative mt-6 whitespace-pre-wrap text-[14px] leading-7 text-slate-600 dark:text-slate-300">
//       {message}
//     </div>

//     {/* Signature */}
//     <div className="relative mt-7 border-t border-slate-200/80 pt-5 dark:border-white/10">

//       <div className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400">
//         With warm regards
//       </div>

//       <div className="mt-2 text-2xl font-black italic tracking-tight text-indigo-600 dark:text-indigo-300">
//         NEXORA
//       </div>

//       <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
//         Event Management Team
//       </div>
//     </div>
//   </div>
// );

// /* =========================================================
//    RESPONSE SECTION
// ========================================================= */

// const ResponseSection = ({
//   responding,
//   onRespond,
// }) => (
//   <div className="relative mt-10">

//     <div className="mx-auto max-w-md text-center">

//       <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
//         <Send size={19} />
//       </div>

//       <h3 className="mt-4 text-lg font-black text-slate-900 dark:text-white">
//         Will you join us?
//       </h3>

//       <p className="mt-1 text-xs leading-5 text-slate-400">
//         Let the organizer know your response.
//       </p>
//     </div>

//     <div className="mt-6 grid gap-3 sm:grid-cols-2">

//       {/* Decline */}
//       <button
//         type="button"
//         disabled={Boolean(responding)}
//         onClick={() => onRespond("decline")}
//         className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-black text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 hover:shadow-lg active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:border-rose-400/30 dark:hover:bg-rose-400/10"
//       >
//         <span className="relative flex items-center justify-center gap-2">

//           {responding === "decline" ? (
//             <Spinner />
//           ) : (
//             <X
//               size={17}
//               className="transition-transform duration-300 group-hover:rotate-90"
//             />
//           )}

//           {responding === "decline"
//             ? "Declining..."
//             : "Maybe next time"}
//         </span>
//       </button>

//       {/* Accept */}
//       <button
//         type="button"
//         disabled={Boolean(responding)}
//         onClick={() => onRespond("accept")}
//         className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 px-5 py-4 text-sm font-black text-white shadow-[0_12px_30px_rgba(79,70,229,.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(79,70,229,.35)] active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60"
//       >
//         {/* Shine */}
//         <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

//         {/* Glow */}
//         <span className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
//           <span className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 blur-2xl" />
//         </span>

//         <span className="relative flex items-center justify-center gap-2">

//           {responding === "accept" ? (
//             <Spinner />
//           ) : (
//             <Check
//               size={18}
//               strokeWidth={2.8}
//               className="transition-transform duration-300 group-hover:scale-125"
//             />
//           )}

//           {responding === "accept"
//             ? "Accepting..."
//             : "Accept Invitation"}

//           {!responding && (
//             <ArrowRight
//               size={15}
//               className="ml-1 transition-transform duration-300 group-hover:translate-x-1"
//             />
//           )}
//         </span>
//       </button>
//     </div>

//     <p className="mt-4 text-center text-[10px] text-slate-400">
//       Your response will be securely recorded.
//     </p>
//   </div>
// );

// /* =========================================================
//    STATUS CARD
// ========================================================= */

// const StatusCard = ({
//   status,
//   message,
// }) => {
//   const accepted = status === "accepted";
//   const declined = status === "declined";
//   const expired = status === "expired";
//   const cancelled = status === "cancelled";

//   let icon = <CheckCircle2 size={28} />;
//   let title = "Invitation accepted";
//   let textClass =
//     "text-emerald-700 dark:text-emerald-300";
//   let bgClass =
//     "from-emerald-50 to-teal-50/50 dark:from-emerald-400/10 dark:to-teal-400/5";
//   let iconBg =
//     "bg-white dark:bg-white/[0.06]";

//   if (declined) {
//     icon = <XCircle size={28} />;
//     title = "Invitation declined";
//     textClass =
//       "text-rose-700 dark:text-rose-300";
//     bgClass =
//       "from-rose-50 to-pink-50/50 dark:from-rose-400/10 dark:to-pink-400/5";
//   }

//   if (expired) {
//     icon = <Clock3 size={28} />;
//     title = "Invitation expired";
//     textClass =
//       "text-amber-700 dark:text-amber-300";
//     bgClass =
//       "from-amber-50 to-orange-50/50 dark:from-amber-400/10 dark:to-orange-400/5";
//   }

//   if (cancelled) {
//     icon = <XCircle size={28} />;
//     title = "Invitation cancelled";
//     textClass =
//       "text-slate-600 dark:text-slate-300";
//     bgClass =
//       "from-slate-100 to-slate-50 dark:from-white/[0.06] dark:to-white/[0.02]";
//   }

//   return (
//     <div
//       className={`relative mt-10 overflow-hidden rounded-[28px] bg-gradient-to-br p-7 text-center animate-[statusPop_.6s_ease-out] ${bgClass}`}
//     >

//       {/* Decorative circles */}
//       <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/30 blur-2xl" />

//       <div className="relative">

//         <div
//           className={`mx-auto grid h-16 w-16 place-items-center rounded-full shadow-sm ${iconBg} ${textClass}`}
//         >
//           <span
//             className={
//               accepted
//                 ? "animate-[successIcon_.7s_ease-out]"
//                 : ""
//             }
//           >
//             {icon}
//           </span>
//         </div>

//         <h3
//           className={`mt-5 text-lg font-black ${textClass}`}
//         >
//           {title}
//         </h3>

//         <p
//           className={`mx-auto mt-2 max-w-md text-sm leading-6 opacity-80 ${textClass}`}
//         >
//           {message}
//         </p>

//         {accepted && (
//           <>
//             <div className="mt-5 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-300">
//               <Sparkles size={12} />
//               We look forward to seeing you
//               <Sparkles size={12} />
//             </div>

//             <SuccessParticles />
//           </>
//         )}

//         {declined && (
//           <div className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-500 dark:text-rose-300">
//             Thank you for letting us know
//           </div>
//         )}

//         {expired && (
//           <div className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-300">
//             Please contact the event organizer
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// /* =========================================================
//    SUCCESS PARTICLES
// ========================================================= */

// const SuccessParticles = () => (
//   <div className="pointer-events-none absolute inset-0 overflow-hidden">
//     {Array.from({ length: 12 }).map(
//       (_, index) => (
//         <span
//           key={index}
//           className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-emerald-400 animate-[successParticle_1.4s_ease-out_forwards]"
//           style={{
//             "--x": `${Math.cos(
//               (index / 12) * Math.PI * 2
//             ) * 100}px`,
//             "--y": `${Math.sin(
//               (index / 12) * Math.PI * 2
//             ) * 100}px`,
//             animationDelay: `${index * 35}ms`,
//           }}
//         />
//       )
//     )}
//   </div>
// );

// /* =========================================================
//    INVITATION SEAL
// ========================================================= */

// const InvitationSeal = () => (
//   <div className="mt-10 flex items-center justify-center gap-4">

//     <span className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-200 to-slate-200 dark:via-white/10 dark:to-white/10" />

//     <div className="relative grid h-11 w-11 place-items-center rounded-full border border-indigo-100 bg-indigo-50 text-indigo-500 shadow-sm transition-all duration-500 hover:scale-110 hover:rotate-12 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300">
//       <Sparkles size={16} />

//       <span className="absolute inset-0 rounded-full border border-indigo-300/20 animate-ping" />
//     </div>

//     <span className="h-px flex-1 bg-gradient-to-l from-transparent via-slate-200 to-slate-200 dark:via-white/10 dark:to-white/10" />
//   </div>
// );

// /* =========================================================
//    FOOTER
// ========================================================= */

// const InvitationFooter = () => (
//   <footer className="relative z-10 mt-7 pb-2 text-center">

//     <div className="text-xs font-black text-slate-600 dark:text-slate-300">
//       NEXORA Event Management
//     </div>

//     <p className="mt-1 text-[10px] text-slate-400">
//       Creating meaningful event experiences.
//     </p>

//     <div className="mt-4 flex items-center justify-center gap-2 text-[8px] font-black uppercase tracking-[0.3em] text-slate-300 dark:text-slate-600">
//       <span className="h-px w-6 bg-slate-200 dark:bg-white/10" />

//       WHERE CAMPUS CONNECTS

//       <span className="h-px w-6 bg-slate-200 dark:bg-white/10" />
//     </div>
//   </footer>
// );

// /* =========================================================
//    SHELL
// ========================================================= */

// const InvitationShell = ({ children }) => (
//   <main className="relative min-h-screen overflow-hidden bg-[#f7f8ff] px-4 py-8 sm:px-6 sm:py-12 dark:bg-[#050816]">

//     {/* =====================================================
//         BACKGROUND AURORA
//     ===================================================== */}

//     <div className="pointer-events-none fixed inset-0 overflow-hidden">

//       <div className="absolute -left-40 -top-32 h-[420px] w-[420px] rounded-full bg-indigo-300/20 blur-[100px] dark:bg-indigo-600/10" />

//       <div className="absolute -right-40 top-[30%] h-[420px] w-[420px] rounded-full bg-violet-300/20 blur-[110px] dark:bg-violet-600/10" />

//       <div className="absolute -bottom-40 left-[30%] h-[400px] w-[400px] rounded-full bg-blue-300/15 blur-[110px] dark:bg-blue-600/10" />

//       <div className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04] [background-image:radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:24px_24px]" />
//     </div>

//     {/* =====================================================
//         CONTENT
//     ===================================================== */}

//     <div className="relative mx-auto w-full max-w-2xl">
//       {children}
//     </div>

//     {/* =====================================================
//         ANIMATIONS
//     ===================================================== */}

//     <style>
//       {`
//         @keyframes invitationReveal {
//           0% {
//             opacity: 0;
//             transform:
//               translateY(40px)
//               scale(.95)
//               rotateX(5deg);
//           }

//           60% {
//             opacity: 1;
//             transform:
//               translateY(-6px)
//               scale(1.01)
//               rotateX(0deg);
//           }

//           100% {
//             opacity: 1;
//             transform:
//               translateY(0)
//               scale(1)
//               rotateX(0deg);
//           }
//         }

//         @keyframes softPulse {
//           0%,
//           100% {
//             transform: scale(1);
//             opacity: .35;
//           }

//           50% {
//             transform: scale(1.18);
//             opacity: .75;
//           }
//         }

//         @keyframes sparkleFloat {
//           0%,
//           100% {
//             transform:
//               translateY(0)
//               rotate(0deg);
//             opacity: .35;
//           }

//           50% {
//             transform:
//               translateY(-10px)
//               rotate(15deg);
//             opacity: 1;
//           }
//         }

//         @keyframes envelopeFloat {
//           0%,
//           100% {
//             transform:
//               translateY(0)
//               rotate(0deg);
//           }

//           50% {
//             transform:
//               translateY(-8px)
//               rotate(1deg);
//           }
//         }

//         @keyframes spin {
//           to {
//             transform: rotate(360deg);
//           }
//         }

//         @keyframes statusPop {
//           0% {
//             opacity: 0;
//             transform: scale(.82) translateY(15px);
//           }

//           70% {
//             transform: scale(1.03) translateY(0);
//           }

//           100% {
//             opacity: 1;
//             transform: scale(1) translateY(0);
//           }
//         }

//         @keyframes successIcon {
//           0% {
//             transform: scale(.3) rotate(-20deg);
//             opacity: 0;
//           }

//           60% {
//             transform: scale(1.18) rotate(5deg);
//             opacity: 1;
//           }

//           100% {
//             transform: scale(1) rotate(0);
//           }
//         }

//         @keyframes successParticle {
//           0% {
//             opacity: 1;
//             transform:
//               translate(-50%, -50%)
//               translate(0, 0)
//               scale(1);
//           }

//           100% {
//             opacity: 0;
//             transform:
//               translate(-50%, -50%)
//               translate(var(--x), var(--y))
//               scale(0);
//           }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           *,
//           *::before,
//           *::after {
//             animation-duration: .01ms !important;
//             animation-iteration-count: 1 !important;
//             transition-duration: .01ms !important;
//             scroll-behavior: auto !important;
//           }
//         }
//       `}
//     </style>
//   </main>
// );

// /* =========================================================
//    PARTICLES
// ========================================================= */

// const Particles = () => {
//   const particles = [
//     ["8%", "18%", 5, "0s"],
//     ["92%", "22%", 4, ".8s"],
//     ["4%", "62%", 3, "1.4s"],
//     ["96%", "70%", 5, "2s"],
//     ["15%", "88%", 4, "2.6s"],
//     ["85%", "91%", 3, "1.8s"],
//     ["25%", "8%", 3, "1s"],
//     ["78%", "10%", 4, "2.2s"],
//   ];

//   return (
//     <div className="pointer-events-none absolute inset-0 overflow-hidden">
//       {particles.map(
//         ([left, top, size, delay], index) => (
//           <span
//             key={index}
//             className="absolute rounded-full bg-indigo-400/40 animate-[sparkleFloat_4s_ease-in-out_infinite] dark:bg-indigo-300/30"
//             style={{
//               left,
//               top,
//               width: size,
//               height: size,
//               animationDelay: delay,
//             }}
//           />
//         )
//       )}
//     </div>
//   );
// };

// /* =========================================================
//    ENVELOPE LOADER
// ========================================================= */

// const EnvelopeLoader = () => (
//   <div className="py-16 text-center">

//     <div className="relative mx-auto h-32 w-40 animate-[envelopeFloat_2.5s_ease-in-out_infinite]">

//       <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400/20 blur-3xl" />

//       <div className="absolute bottom-0 h-24 w-full rounded-2xl border border-indigo-200 bg-white shadow-[0_20px_50px_rgba(79,70,229,.16)] dark:border-indigo-400/20 dark:bg-slate-900" />

//       <div
//         className="absolute left-0 top-2 h-24 w-40 rounded-2xl border border-indigo-200 bg-indigo-50 dark:border-indigo-400/20 dark:bg-indigo-950/40"
//         style={{
//           clipPath:
//             "polygon(0 0, 100% 0, 50% 72%)",
//         }}
//       />

//       <div className="absolute inset-0 grid place-items-center text-indigo-600 dark:text-indigo-300">
//         <Mail
//           size={30}
//           className="animate-pulse"
//         />
//       </div>

//       <Sparkle
//         size={13}
//         className="absolute -left-5 top-6 animate-[sparkleFloat_2s_ease-in-out_infinite] text-indigo-400"
//       />

//       <Sparkle
//         size={11}
//         className="absolute -right-5 top-10 animate-[sparkleFloat_2.5s_ease-in-out_infinite] text-violet-400"
//       />
//     </div>

//     <div className="mt-8 flex items-center justify-center gap-2">

//       <Sparkles
//         size={14}
//         className="animate-pulse text-indigo-500"
//       />

//       <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
//         Opening your invitation…
//       </p>

//       <Sparkles
//         size={14}
//         className="animate-pulse text-violet-500"
//       />
//     </div>

//     <p className="mt-2 text-[10px] text-slate-400">
//       Preparing something special for you
//     </p>
//   </div>
// );

// /* =========================================================
//    SPINNER
// ========================================================= */

// const Spinner = () => (
//   <span
//     className="h-4 w-4 animate-[spin_.7s_linear_infinite] rounded-full border-2 border-current border-t-transparent"
//     aria-hidden="true"
//   />
// );

// /* =========================================================
//    ERROR STATE
// ========================================================= */

// const ErrorState = ({ message }) => (
//   <div className="py-16 text-center">

//     <div className="relative mx-auto grid h-20 w-20 place-items-center rounded-[26px] bg-gradient-to-br from-rose-50 to-red-100 text-rose-500 shadow-lg shadow-rose-500/10 dark:from-rose-400/10 dark:to-red-400/5 dark:text-rose-300">
//       <XCircle size={36} />

//       <span className="absolute inset-0 rounded-[26px] border border-rose-200 dark:border-rose-400/20" />
//     </div>

//     <h1 className="mt-6 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
//       Invitation unavailable
//     </h1>

//     <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
//       {message}
//     </p>

//     <div className="mx-auto mt-7 flex max-w-sm items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm dark:border-white/10 dark:bg-white/[0.03]">

//       <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400">
//         <Mail size={16} />
//       </div>

//       <span className="text-xs leading-5 text-slate-400">
//         Please contact the event organizer if you
//         believe you received this invitation by
//         mistake or if you need assistance.
//       </span>
//     </div>
//   </div>
// );

// /* =========================================================
//    DATE FORMATTER
// ========================================================= */

// const formatEventDate = (date) => {
//   if (!date) {
//     return "Date to be announced";
//   }

//   try {
//     const parsed = new Date(date);

//     if (Number.isNaN(parsed.getTime())) {
//       return String(date);
//     }

//     return parsed.toLocaleString(undefined, {
//       weekday: "short",
//       day: "numeric",
//       month: "short",
//       year: "numeric",
//       hour: "numeric",
//       minute: "2-digit",
//     });
//   } catch {
//     return String(date);
//   }
// };

// /* =========================================================
//    RESPONSE STATUS HELPER
// ========================================================= */

// const getResponseStatus = (
//   data,
//   fallback
// ) => {
//   const returnedInvitation =
//     data?.invitation ||
//     data ||
//     {};

//   return String(
//     returnedInvitation.status ||
//       fallback ||
//       "accepted"
//   ).toLowerCase();
// };

// /* =========================================================
//    STATUS MESSAGE HELPER
// ========================================================= */

// const getStatusMessage = (status) => {
//   switch (status) {
//     case "accepted":
//       return "Your place has been reserved successfully.";

//     case "declined":
//       return "Your response has been recorded.";

//     case "expired":
//       return "This invitation is no longer available.";

//     case "cancelled":
//       return "This invitation has been cancelled by the organizer.";

//     default:
//       return "Your invitation has been processed.";
//   }
// };

// export default ExternalInvitationPage;