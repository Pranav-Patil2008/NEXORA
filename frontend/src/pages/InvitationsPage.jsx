import { useCallback, useEffect, useMemo, useState } from "react";

import {
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  Crown,
  Edit3,
  GraduationCap,
  Heart,
  Lightbulb,
  Mail,
  MessageSquareText,
  RefreshCw,
  Send,
  Sparkles,
  Star,
  UserRound,
  Users,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import { eventService, invitationService } from "../services";

/* =========================================================
   HELPERS
   ========================================================= */

const idOf = (value) =>
  String(value?._id || value?.id || value || "");

const arrayOf = (response) =>
  Array.isArray(response)
    ? response
    : response?.data?.data ||
      response?.data ||
      response?.items ||
      [];

const errorOf = (error, fallback) =>
  error?.response?.data?.message ||
  error?.message ||
  fallback;

const nameOf = (user) =>
  `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
  user?.name ||
  user?.email ||
  "Recipient";

const dateOf = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Date not available";

/* =========================================================
   INVITATION TEMPLATES
   ========================================================= */

const INVITATION_TYPES = [
  {
    id: "formal",
    title: "Formal",
    subtitle: "Professional & elegant",
    icon: Crown,
    gradient: "from-indigo-600 to-blue-600",
  },
  {
    id: "distinguished",
    title: "Distinguished Guest",
    subtitle: "For special guests",
    icon: Star,
    gradient: "from-violet-600 to-fuchsia-600",
  },
  {
    id: "academic",
    title: "Academic",
    subtitle: "Knowledge & excellence",
    icon: GraduationCap,
    gradient: "from-blue-600 to-cyan-600",
  },
  {
    id: "workshop",
    title: "Workshop",
    subtitle: "Learning & innovation",
    icon: Lightbulb,
    gradient: "from-amber-500 to-orange-600",
  },
  {
    id: "celebration",
    title: "Celebration",
    subtitle: "Warm & memorable",
    icon: Heart,
    gradient: "from-pink-500 to-rose-600",
  },
  {
    id: "networking",
    title: "Networking",
    subtitle: "Connect & collaborate",
    icon: Users,
    gradient: "from-emerald-500 to-teal-600",
  },
];

/* =========================================================
   DEFAULT NEXORA MESSAGE
   ========================================================= */

const DEFAULT_MESSAGE = `Dear Dr. Pranav Patil,

We are delighted to invite you to be a part of our upcoming event, [Event Name], organized through NEXORA.

Your presence and valuable contribution would be greatly appreciated. This event brings together students, faculty members, professionals, and distinguished guests to celebrate creativity, innovation, collaboration, and the achievements of our community.

We believe that your participation would add great value to the occasion and provide our students with an inspiring opportunity to learn, interact, and gain meaningful insights from your experience and expertise.

We would be honored to have you join us and share this memorable experience with our NEXORA community. Your presence would make the occasion even more special for everyone involved.

We sincerely hope you will accept our invitation and look forward to welcoming you with great enthusiasm.

Warm regards,

NEXORA Event Management Team`;

/* =========================================================
   AI MESSAGE GENERATOR
   ========================================================= */

const generateInvitation = ({
  type,
  recipientName,
  eventName,
}) => {
  const name = recipientName?.trim() || "Dr. Pranav Patil";
  const event = eventName?.trim() || "[Event Name]";

  const messages = {
    formal: `Dear ${name},

We are delighted to invite you to be a part of our upcoming event, ${event}, organized through NEXORA.

Your presence and valuable contribution would be greatly appreciated. This event brings together students, faculty members, professionals, and distinguished guests to celebrate creativity, innovation, collaboration, and the achievements of our community.

We believe that your participation would add great value to the occasion and provide our students with an inspiring opportunity to learn, interact, and gain meaningful insights from your experience and expertise.

We would be honored to have you join us and share this memorable experience with our NEXORA community. Your presence would make the occasion even more special for everyone involved.

We sincerely hope you will accept our invitation and look forward to welcoming you with great enthusiasm.

Warm regards,

NEXORA Event Management Team`,

    distinguished: `Dear ${name},

It is our great pleasure to extend a distinguished invitation to you to be a part of ${event}, organized through NEXORA.

Your achievements, experience, and contribution to the academic and professional community make your presence especially meaningful to us. We believe that your participation would provide our students and guests with an inspiring opportunity to learn from your journey and perspectives.

NEXORA brings together students, educators, professionals, innovators, and distinguished personalities to create meaningful experiences built around knowledge, collaboration, and excellence.

We would be truly honored to welcome you as a valued guest and share this memorable occasion with you.

We sincerely hope you will accept our invitation. Your presence would be a privilege for the entire NEXORA community.

Warm regards,

NEXORA Event Management Team`,

    academic: `Dear ${name},

We are pleased to invite you to be a part of ${event}, proudly organized through NEXORA.

The event is designed to bring together students, faculty members, professionals, and knowledge enthusiasts to exchange ideas, celebrate academic excellence, and encourage meaningful learning.

Your presence would provide our students with an excellent opportunity to interact with an experienced personality, gain valuable insights, and broaden their understanding beyond the classroom.

At NEXORA, we believe that meaningful knowledge grows through interaction, collaboration, and shared experiences.

We would be delighted to have you join us and contribute to this inspiring academic experience.

Warm regards,

NEXORA Event Management Team`,

    workshop: `Dear ${name},

We are delighted to invite you to be a part of ${event}, organized through NEXORA.

The event is designed to encourage practical learning, creativity, innovation, and meaningful interaction between students and experienced professionals.

Your knowledge and experience would make a valuable contribution to the learning experience and inspire participants to explore new ideas, develop their skills, and approach challenges with confidence.

We believe that your participation would make this experience more engaging, insightful, and memorable for everyone involved.

We sincerely hope you will join us and share your valuable perspective with the NEXORA community.

Warm regards,

NEXORA Event Management Team`,

    celebration: `Dear ${name},

It gives us immense pleasure to invite you to be a part of ${event}, organized through NEXORA.

This occasion is a celebration of creativity, achievement, collaboration, and the wonderful spirit of our community.

Your presence would make this celebration even more meaningful and memorable. We would be delighted to share this special experience with you alongside our students, faculty members, professionals, and distinguished guests.

At NEXORA, every memorable occasion becomes more special when shared with people who inspire and contribute to our community.

We sincerely hope you will accept our invitation and join us for this memorable occasion.

Warm regards,

NEXORA Event Management Team`,

    networking: `Dear ${name},

We are pleased to invite you to be a part of ${event}, organized through NEXORA.

The event provides an opportunity for students, faculty members, professionals, innovators, and distinguished guests to connect, exchange ideas, and build meaningful professional relationships.

Your experience and perspective would bring valuable depth to the conversations and provide participants with an opportunity to learn, interact, and discover new possibilities.

We believe that meaningful connections can lead to meaningful opportunities, and we would be delighted to have you as a part of this experience.

We sincerely hope you will accept our invitation and look forward to welcoming you to the NEXORA community.

Warm regards,

NEXORA Event Management Team`,
  };

  return messages[type] || messages.formal;
};

/* =========================================================
   STATUS BADGE
   ========================================================= */

const Badge = ({ status }) => {
  const classes = {
    pending:
      "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",

    accepted:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",

    declined:
      "bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300",

    cancelled:
      "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300",

    expired:
      "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300",
  };

  const value = String(status || "pending").toLowerCase();

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-black capitalize ${
        classes[value] || classes.pending
      }`}
    >
      {value}
    </span>
  );
};

/* =========================================================
   MAIN PAGE
   ========================================================= */

const InvitationsPage = () => {
  const { user } = useAuth();

  const userId = idOf(user);

  const canSend =
    user?.role === "organizer" ||
    user?.role === "admin";

  const [events, setEvents] = useState([]);

  const [sent, setSent] = useState([]);

  const [eventId, setEventId] = useState("");

  const [recipientEmail, setRecipientEmail] =
    useState("");

  const [recipientName, setRecipientName] =
    useState("");

  const [invitationType, setInvitationType] =
    useState("formal");

  const [message, setMessage] =
    useState(DEFAULT_MESSAGE);

  const [loading, setLoading] =
    useState(true);

  const [sending, setSending] =
    useState(false);

  const [generating, setGenerating] =
    useState(false);

  const [copied, setCopied] =
    useState(false);

  const [busy, setBusy] =
    useState("");

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  /* =======================================================
     LOAD DATA
     ======================================================= */

  const load = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    setError("");

    try {
      const sentResponse =
        canSend
          ? await invitationService.getSentInvitations()
          : [];

      setSent(arrayOf(sentResponse));

      if (canSend) {
        const response =
          await eventService.getAllEvents(
            user?.role === "organizer"
              ? {
                  organizer: userId,
                  createdBy: userId,
                }
              : undefined
          );

        const now = Date.now();

        const list = arrayOf(response)
          .filter((event) => {
            const date =
              new Date(event?.date).getTime();

            return (
              Number.isFinite(date) &&
              date > now &&
              ![
                "cancelled",
                "completed",
              ].includes(
                String(
                  event?.status || ""
                ).toLowerCase()
              ) &&
              (
                user?.role !== "organizer" ||
                idOf(event.createdBy) === userId ||
                idOf(event.organizer) === userId
              )
            );
          })
          .sort(
            (a, b) =>
              new Date(a.date) -
              new Date(b.date)
          );

        setEvents(list);
      }
    } catch (err) {
      setError(
        errorOf(
          err,
          "Failed to load invitations."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [
    userId,
    canSend,
    user?.role,
  ]);

  useEffect(() => {
    load();
  }, [load]);

  /* =======================================================
     SELECTED EVENT
     ======================================================= */

  const selectedEvent = useMemo(
    () =>
      events.find(
        (event) =>
          idOf(event) === eventId
      ),
    [events, eventId]
  );

  /* =======================================================
     GENERATE AI INVITATION
     ======================================================= */

  const generateAIInvitation = () => {
    setError("");
    setNotice("");
    setGenerating(true);

    window.setTimeout(() => {
      const generated =
        generateInvitation({
          type: invitationType,
          recipientName,
          eventName:
            selectedEvent?.title,
        });

      setMessage(generated);
      setGenerating(false);
    }, 650);
  };

  /* =======================================================
     SEND INVITATION
     ======================================================= */

  const send = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");

    const email =
      recipientEmail
        .trim()
        .toLowerCase();

    if (!eventId) {
      return setError(
        "Please select an event."
      );
    }

    if (
      !/^\S+@\S+\.\S+$/.test(email)
    ) {
      return setError(
        "Enter a valid recipient email address."
      );
    }

    if (!message.trim()) {
      return setError(
        "Please enter an invitation message."
      );
    }

    try {
      setSending(true);

      await invitationService.createInvitation({
        eventId,
        recipientEmail: email,
        recipientName:
          recipientName.trim(),
        message:
          message
            .trim()
            .slice(0, 1000),
      });

      setNotice(
        `Invitation sent successfully to ${email}.`
      );

      setEventId("");
      setRecipientEmail("");
      setRecipientName("");
      setInvitationType("formal");
      setMessage(DEFAULT_MESSAGE);

      await load();
    } catch (err) {
      setError(
        errorOf(
          err,
          "The invitation could not be sent."
        )
      );
    } finally {
      setSending(false);
    }
  };

  /* =======================================================
     COPY
     ======================================================= */

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(
        message
      );

      setCopied(true);

      window.setTimeout(
        () => setCopied(false),
        1800
      );
    } catch {
      setError(
        "Unable to copy the invitation."
      );
    }
  };

  /* =======================================================
     ACTIONS
     ======================================================= */

  const action = async (
    invitation,
    type
  ) => {
    const id = idOf(invitation);

    if (!id) return;

    setBusy(id);
    setError("");
    setNotice("");

    try {
      if (type === "cancel") {
        await invitationService.cancelInvitation(
          id
        );
      }

      if (type === "resend") {
        await invitationService.resendInvitation(
          id
        );
      }

      setNotice(
        type === "resend"
          ? "Invitation email sent again."
          : `Invitation ${type}ed.`
      );

      await load();
    } catch (err) {
      setError(
        errorOf(
          err,
          "Invitation action failed."
        )
      );
    } finally {
      setBusy("");
    }
  };

  /* =======================================================
     STATS
     ======================================================= */

  const stats = useMemo(() => {
    return {
      total: sent.length,

      pending: sent.filter(
        (x) =>
          String(x.status).toLowerCase() ===
          "pending"
      ).length,

      accepted: sent.filter(
        (x) =>
          String(x.status).toLowerCase() ===
          "accepted"
      ).length,
    };
  }, [sent]);

  if (!userId) return null;

  return (
    <main className="min-h-full bg-slate-50 p-4 dark:bg-slate-950 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* =================================================
            HERO
            ================================================= */}

        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-600 p-6 text-white shadow-xl sm:p-8">

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/15 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.15em] backdrop-blur">
                <Sparkles size={14} />
                NEXORA Invitation Studio
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                Create memorable invitations.
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
                Design professional, personalized event
                invitations with the NEXORA AI invitation
                studio and send them directly to any real
                email address.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <Stat
                value={stats.total}
                label="Sent"
              />

              <Stat
                value={stats.pending}
                label="Pending"
              />

              <Stat
                value={stats.accepted}
                label="Accepted"
              />
            </div>
          </div>

          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />

          <div className="pointer-events-none absolute right-1/4 top-1/2 h-32 w-32 rounded-full bg-indigo-300/10 blur-2xl" />
        </section>

        {/* =================================================
            ALERTS
            ================================================= */}

        {error && (
          <div
            role="alert"
            className="animate-[fadeIn_.3s_ease-out] rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="animate-[fadeIn_.3s_ease-out] rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300"
          >
            {notice}
          </div>
        )}

        {canSend && (
          <>
            {/* =================================================
                MAIN STUDIO
                ================================================= */}

            <div className="grid items-stretch gap-6 xl:grid-cols-2">

              {/* =================================================
                  LEFT — INVITATION BUILDER
                  ================================================= */}

              <form
                onSubmit={send}
                className="flex min-h-[760px] h-full flex-col overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-sm transition-all duration-500 hover:shadow-xl dark:border-white/10 dark:bg-slate-900"
              >

                {/* HEADER */}

                <div className="border-b border-slate-100 p-5 dark:border-white/10 sm:p-6">

                  <div className="flex items-center justify-between gap-4">

                    <div className="flex items-center gap-3">

                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/20">
                        <WandSparkles
                          size={21}
                        />
                      </div>

                      <div>
                        <h2 className="font-black text-slate-900 dark:text-white">
                          Invitation Builder
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Build your invitation
                        </p>
                      </div>
                    </div>

                    <div className="hidden items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300 sm:flex">
                      <Zap size={12} />
                      AI powered
                    </div>
                  </div>

                </div>

                {/* FORM CONTENT */}

                <div className="flex-1 space-y-5 p-5 sm:p-6">

                  {/* EVENT */}

                  <Field label="Event">

                    <div className="relative mt-2">

                      <CalendarDays
                        size={17}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <select
                        value={eventId}
                        onChange={(e) =>
                          setEventId(
                            e.target.value
                          )
                        }
                        disabled={loading}
                        className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-10 text-sm font-semibold text-slate-800 outline-none transition-all duration-200 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900"
                      >
                        <option value="">
                          {loading
                            ? "Loading events..."
                            : "Select event"}
                        </option>

                        {events.map((e) => (
                          <option
                            key={idOf(e)}
                            value={idOf(e)}
                          >
                            {e.title ||
                              "Untitled event"}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                    </div>
                  </Field>

                  {/* EMAIL */}

                  <Field label="Recipient email">

                    <div className="relative mt-2">

                      <Mail
                        size={17}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="email"
                        required
                        value={recipientEmail}
                        onChange={(e) =>
                          setRecipientEmail(
                            e.target.value
                          )
                        }
                        placeholder="person@example.com"
                        autoComplete="email"
                        className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm font-medium text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                      />

                    </div>
                  </Field>

                  {/* NAME */}

                  <Field label="Recipient name">

                    <div className="relative mt-2">

                      <UserRound
                        size={17}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        value={recipientName}
                        onChange={(e) =>
                          setRecipientName(
                            e.target.value
                          )
                        }
                        placeholder="Dr. Pranav Patil"
                        autoComplete="name"
                        className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm font-medium text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                      />

                    </div>
                  </Field>

                  {/* INVITATION TYPE */}

                  <div>

                    <div className="mb-3 flex items-center justify-between">

                      <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                        Invitation style
                      </span>

                      <span className="text-[10px] font-bold text-indigo-500">
                        Choose a tone
                      </span>

                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">

                      {INVITATION_TYPES.map(
                        (type) => {
                          const Icon =
                            type.icon;

                          const active =
                            invitationType ===
                            type.id;

                          return (
                            <button
                              key={type.id}
                              type="button"
                              onClick={() =>
                                setInvitationType(
                                  type.id
                                )
                              }
                              className={`group relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-300 ${
                                active
                                  ? "border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-500/10 dark:border-indigo-400 dark:bg-indigo-400/10"
                                  : "border-slate-200 bg-slate-50 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white dark:border-white/10 dark:bg-slate-950 dark:hover:bg-slate-900"
                              }`}
                            >

                              <div
                                className={`mb-2 grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br ${type.gradient} text-white shadow-sm`}
                              >
                                <Icon
                                  size={15}
                                />
                              </div>

                              <div className="text-xs font-black text-slate-800 dark:text-white">
                                {type.title}
                              </div>

                              <div className="mt-0.5 text-[9px] font-medium text-slate-500 dark:text-slate-400">
                                {type.subtitle}
                              </div>

                              {active && (
                                <div className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-indigo-600 text-white">
                                  <Check
                                    size={12}
                                  />
                                </div>
                              )}
                            </button>
                          );
                        }
                      )}

                    </div>
                  </div>

                  {/* AI BUTTON */}

                  <button
                    type="button"
                    onClick={
                      generateAIInvitation
                    }
                    disabled={generating}
                    className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-indigo-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-wait disabled:opacity-70"
                  >

                    <span className="absolute inset-0 -translate-x-full bg-white/10 transition-transform duration-700 group-hover:translate-x-full" />

                    {generating ? (
                      <RefreshCw
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Sparkles
                        size={17}
                      />
                    )}

                    {generating
                      ? "Creating your invitation..."
                      : "Generate with AI"}

                  </button>

                </div>

                {/* MESSAGE */}

                <div className="border-t border-slate-100 p-5 dark:border-white/10 sm:p-6">

                  <div className="mb-3 flex items-center justify-between gap-3">

                    <div className="flex items-center gap-2">

                      <MessageSquareText
                        size={16}
                        className="text-indigo-500"
                      />

                      <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                        Invitation message
                      </span>

                    </div>

                    <div className="flex items-center gap-2">

                      <span className="text-[10px] font-semibold text-slate-400">
                        {message.length}/1000
                      </span>

                      <button
                        type="button"
                        onClick={copyMessage}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[10px] font-black text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
                      >
                        {copied ? (
                          <Check
                            size={12}
                          />
                        ) : (
                          <Copy
                            size={12}
                          />
                        )}

                        {copied
                          ? "Copied"
                          : "Copy"}
                      </button>

                    </div>
                  </div>

                  <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 transition-all duration-300 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10 dark:border-white/10 dark:bg-slate-950 dark:focus-within:bg-slate-900">

                    <div className="pointer-events-none absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-indigo-500 via-blue-500 to-cyan-500 opacity-70" />

                    <textarea
                      value={message}
                      onChange={(e) =>
                        setMessage(
                          e.target.value.slice(
                            0,
                            1000
                          )
                        )
                      }
                      maxLength={1000}
                      spellCheck="true"
                      className="min-h-[300px] w-full resize-y border-0 bg-transparent px-6 py-5 text-sm font-medium leading-7 text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-200"
                    />

                  </div>

                </div>

                {/* SEND */}

                <div className="border-t border-slate-100 p-5 dark:border-white/10 sm:p-6">

                  <button
                    type="submit"
                    disabled={
                      sending ||
                      !events.length
                    }
                    className="group relative flex h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-indigo-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-blue-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >

                    <span className="absolute inset-0 -translate-x-full bg-white/10 transition-transform duration-700 group-hover:translate-x-full" />

                    {sending ? (
                      <RefreshCw
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Send size={17} />
                    )}

                    {sending
                      ? "Sending email..."
                      : "Send real email invitation"}

                  </button>

                  <p className="mt-3 text-center text-[10px] leading-5 text-slate-400">
                    The invitation will be delivered
                    to the exact email address entered
                    above using your configured SMTP
                    account.
                  </p>

                </div>

              </form>

              {/* =================================================
                  RIGHT — LIVE AI PREVIEW
                  ================================================= */}

              <section className="flex min-h-[760px] h-full flex-col overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-sm transition-all duration-500 hover:shadow-xl dark:border-white/10 dark:bg-slate-900">

                {/* PREVIEW HEADER */}

                <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-white/10 sm:p-6">

                  <div className="flex items-center gap-3">

                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/20">
                      <Sparkles
                        size={21}
                      />
                    </div>

                    <div>
                      <h2 className="font-black text-slate-900 dark:text-white">
                        Live Invitation
                      </h2>

                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Preview your email before sending
                      </p>
                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={
                      generateAIInvitation
                    }
                    disabled={generating}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-[11px] font-black text-indigo-600 transition hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300"
                  >
                    <RefreshCw
                      size={13}
                      className={
                        generating
                          ? "animate-spin"
                          : ""
                      }
                    />
                    Regenerate
                  </button>

                </div>

                {/* EMAIL PREVIEW */}

                <div className="flex-1 overflow-y-auto p-5 sm:p-7">

                  <div className="mx-auto max-w-2xl overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-white/10 dark:bg-slate-950 dark:shadow-black/20">

                    {/* EMAIL TOP */}

                    <div className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-600 px-6 py-8 text-white sm:px-8">

                      <div className="relative z-10">

                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] backdrop-blur">
                          <Sparkles
                            size={12}
                          />
                          NEXORA
                        </div>

                        <h3 className="text-2xl font-black tracking-tight sm:text-3xl">
                          You're Invited
                        </h3>

                        <p className="mt-2 text-sm text-blue-100">
                          An exclusive invitation
                          from the NEXORA community.
                        </p>
                      </div>

                      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

                      <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-cyan-300/10 blur-2xl" />

                    </div>

                    {/* EMAIL BODY */}

                    <div className="p-6 sm:p-8">

                      <div className="mb-6 flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.04]">

                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
                          <UserRound
                            size={18}
                          />
                        </div>

                        <div className="min-w-0">

                          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Invited guest
                          </div>

                          <div className="truncate text-sm font-black text-slate-800 dark:text-white">
                            {recipientName.trim() ||
                              "Dr. Pranav Patil"}
                          </div>

                        </div>

                      </div>

                      {selectedEvent && (
                        <div className="mb-6 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 dark:border-indigo-400/10 dark:bg-indigo-400/5">

                          <div className="flex items-start gap-3">

                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white">
                              <CalendarDays
                                size={17}
                              />
                            </div>

                            <div className="min-w-0">

                              <div className="text-[10px] font-black uppercase tracking-wider text-indigo-500">
                                Event
                              </div>

                              <div className="mt-0.5 text-sm font-black text-slate-800 dark:text-white">
                                {selectedEvent.title}
                              </div>

                              {selectedEvent.date && (
                                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                  {dateOf(
                                    selectedEvent.date
                                  )}
                                </div>
                              )}

                            </div>

                          </div>

                        </div>
                      )}

                      <div className="whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
                        {message}
                      </div>

                    </div>

                    {/* EMAIL FOOTER */}

                    <div className="border-t border-slate-100 bg-slate-50 px-6 py-5 dark:border-white/10 dark:bg-white/[0.02] sm:px-8">

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        <div>

                          <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                            NEXORA Event Management
                          </div>

                          <div className="mt-0.5 text-[10px] text-slate-400">
                            Creating meaningful event experiences.
                          </div>

                        </div>

                        <div className="inline-flex items-center gap-1.5 text-[10px] font-black text-indigo-500">
                          <Sparkles
                            size={12}
                          />
                          Crafted with NEXORA
                        </div>

                      </div>

                    </div>

                  </div>

                </div>

                {/* PREVIEW FOOTER */}

                <div className="border-t border-slate-100 p-5 dark:border-white/10 sm:p-6">

                  <div className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">

                    <div className="flex items-center gap-3">

                      <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300">
                        <Check
                          size={16}
                        />
                      </div>

                      <div>
                        <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                          Ready to send
                        </div>

                        <div className="text-[10px] text-slate-400">
                          Your invitation is fully editable.
                        </div>
                      </div>

                    </div>

                    <div className="text-[10px] font-bold text-slate-400">
                      {message.length}/1000 characters
                    </div>

                  </div>

                </div>

              </section>

            </div>

            {/* =================================================
                SENT INVITATIONS
                ================================================= */}

            <InvitationList
              title="Sent invitations"
              items={sent}
              canManage
              onAction={action}
              busy={busy}
            />
          </>
        )}

      </div>
    </main>
  );
};

/* =========================================================
   FIELD
   ========================================================= */

const Field = ({
  label,
  children,
}) => (
  <label className="block">
    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
      {label}
    </span>

    {children}
  </label>
);

/* =========================================================
   STAT
   ========================================================= */

const Stat = ({
  value,
  label,
}) => (
  <div className="min-w-[76px] rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-center backdrop-blur-md">
    <div className="text-xl font-black">
      {value}
    </div>

    <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-100">
      {label}
    </div>
  </div>
);

/* =========================================================
   SENT INVITATIONS
   ========================================================= */

const InvitationList = ({
  title,
  items,
  canManage = false,
  onAction,
  busy,
}) => (
  <section className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-lg dark:border-white/10 dark:bg-slate-900 sm:p-6">

    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

      <div>
        <div className="flex items-center gap-2">

          <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
            <Mail size={16} />
          </div>

          <h2 className="font-black text-slate-900 dark:text-white">
            {title}
          </h2>

        </div>

        <p className="mt-1 pl-11 text-xs text-slate-500">
          {items.length} invitation
          {items.length === 1
            ? ""
            : "s"} sent
        </p>
      </div>

      <Link
        to="/events"
        className="inline-flex items-center justify-center rounded-xl px-3 py-2 text-xs font-black text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-400/10"
      >
        View events
      </Link>

    </div>

    {!items.length ? (
      <div className="mt-5 rounded-2xl bg-slate-50 p-10 text-center dark:bg-white/[.03]">

        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5">
          <Mail size={20} />
        </div>

        <div className="text-sm font-bold text-slate-500">
          No invitations sent yet.
        </div>

        <div className="mt-1 text-xs text-slate-400">
          Your sent invitations will appear here.
        </div>

      </div>
    ) : (
      <div className="mt-5 grid gap-3 lg:grid-cols-2">

        {items.map((inv) => {
          const event =
            inv.event || {};

          const recipient =
            inv.recipient || {};

          const label =
            inv.recipientName ||
            nameOf(recipient) ||
            inv.recipientEmail;

          const isBusy =
            busy === idOf(inv);

          return (
            <article
              key={idOf(inv)}
              className="group rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:border-white/10 dark:bg-slate-950/30 dark:hover:border-indigo-400/30"
            >

              <div className="flex items-start justify-between gap-3">

                <div className="min-w-0">

                  <div className="flex flex-wrap items-center gap-2">

                    <h3 className="truncate text-sm font-black text-slate-900 dark:text-white">
                      {event.title ||
                        "Event invitation"}
                    </h3>

                    <Badge
                      status={
                        inv.status
                      }
                    />

                  </div>

                  <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                    <UserRound size={14} />
                    <span className="truncate">
                      {label ||
                        "Recipient"}
                    </span>
                  </p>

                  {inv.recipientEmail && (
                    <p className="mt-1 break-all text-xs text-slate-500">
                      {inv.recipientEmail}
                    </p>
                  )}

                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarDays
                      size={13}
                    />
                    {dateOf(
                      event.date
                    )}
                  </p>

                </div>

              </div>

              {inv.message && (
                <div className="mt-3 max-h-28 overflow-hidden rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600 dark:bg-white/[.04] dark:text-slate-300">
                  {inv.message}
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">

                {canManage &&
                  String(
                    inv.status
                  ).toLowerCase() ===
                    "pending" && (
                    <Action
                      disabled={
                        isBusy
                      }
                      onClick={() =>
                        onAction(
                          inv,
                          "cancel"
                        )
                      }
                      icon={
                        <X size={14} />
                      }
                      label="Cancel"
                    />
                  )}

                {canManage && (
                  <Action
                    disabled={isBusy}
                    onClick={() =>
                      onAction(
                        inv,
                        "resend"
                      )
                    }
                    icon={
                      isBusy ? (
                        <RefreshCw
                          size={14}
                          className="animate-spin"
                        />
                      ) : (
                        <RefreshCw
                          size={14}
                        />
                      )
                    }
                    label={
                      isBusy
                        ? "Sending..."
                        : "Resend"
                    }
                  />
                )}

              </div>

            </article>
          );
        })}

      </div>
    )}
  </section>
);

/* =========================================================
   ACTION BUTTON
   ========================================================= */

const Action = ({
  onClick,
  icon,
  label,
  disabled,
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
  >
    {icon}
    {label}
  </button>
);

export default InvitationsPage;