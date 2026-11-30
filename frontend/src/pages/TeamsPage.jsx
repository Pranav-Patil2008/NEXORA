import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Plus,
  UserPlus,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Crown,
  CheckCircle2,
} from "lucide-react";
import { eventService, visionService } from "../services";

/**
 * Safely extract a Mongo/Mongoose ID.
 */
const getId = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "object") {
    return String(
      value?._id ??
        value?.id ??
        value?.$oid ??
        ""
    ).trim();
  }

  return "";
};

/**
 * Normalize API responses to an array.
 */
const getArray = (response, keys = []) => {
  if (Array.isArray(response)) {
    return response;
  }

  const candidates = [
    response?.data?.data?.items,
    response?.data?.data?.events,
    response?.data?.data?.teams,
    response?.data?.data?.results,

    response?.data?.items,
    response?.data?.events,
    response?.data?.teams,
    response?.data?.results,

    response?.data?.data,

    response?.items,
    response?.events,
    response?.teams,
    response?.results,

    response?.data,
    response,
  ];

  for (const value of candidates) {
    if (Array.isArray(value)) {
      return value;
    }
  }

  for (const key of keys) {
    const values = [
      response?.data?.data?.[key],
      response?.data?.[key],
      response?.[key],
    ];

    for (const value of values) {
      if (Array.isArray(value)) {
        return value;
      }
    }
  }

  return [];
};

/**
 * Extract useful backend error messages.
 */
const getErrorMessage = (error, fallback = "Something went wrong.") => {
  const data = error?.response?.data;

  if (
    typeof data?.message === "string" &&
    data.message.trim()
  ) {
    return data.message.trim();
  }

  if (
    typeof data?.error?.message === "string" &&
    data.error.message.trim()
  ) {
    return data.error.message.trim();
  }

  if (
    typeof data?.error === "string" &&
    data.error.trim()
  ) {
    return data.error.trim();
  }

  if (Array.isArray(data?.errors) && data.errors.length) {
    const messages = data.errors
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        return (
          item?.message ||
          item?.msg ||
          item?.error ||
          (item?.field
            ? `${item.field} is invalid`
            : null)
        );
      })
      .filter(Boolean);

    if (messages.length) {
      return messages.join(", ");
    }
  }

  if (
    typeof data?.details === "string" &&
    data.details.trim()
  ) {
    return data.details.trim();
  }

  if (
    typeof error?.message === "string" &&
    error.message.trim()
  ) {
    return error.message.trim();
  }

  return fallback;
};

const normalizeStatus = (value) =>
  String(value || "active")
    .trim()
    .toLowerCase();

const getEventName = (event) =>
  event?.title ||
  event?.name ||
  event?.eventName ||
  event?.eventTitle ||
  "Untitled event";

const getTeamName = (team) =>
  team?.name ||
  team?.teamName ||
  team?.title ||
  "Unnamed team";

const TeamsPage = () => {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState("");

  const [teams, setTeams] = useState([]);
  const [name, setName] = useState("");

  const [eventsLoading, setEventsLoading] = useState(true);
  const [teamsLoading, setTeamsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /**
   * Currently selected event.
   */
  const selectedEvent = useMemo(() => {
    if (!eventId) {
      return null;
    }

    return (
      events.find(
        (event) => getId(event) === eventId
      ) || null
    );
  }, [events, eventId]);

  /**
   * Load teams.
   */
  const loadTeams = useCallback(async (id) => {
    const cleanEventId = getId(id);

    if (!cleanEventId) {
      setTeams([]);
      return;
    }

    setTeamsLoading(true);
    setError("");

    try {
      console.log(
        "[NEXORA Teams] Loading teams:",
        cleanEventId
      );

      const response =
        await visionService.getTeams(cleanEventId);

      console.log(
        "[NEXORA Teams] Teams API response:",
        response
      );

      const normalizedTeams = getArray(response, [
        "items",
        "teams",
        "results",
      ]);

      setTeams(
        normalizedTeams.filter(
          (team) => Boolean(getId(team))
        )
      );
    } catch (error) {
      console.error(
        "[NEXORA Teams] Failed to load teams:",
        {
          status: error?.response?.status,
          data: error?.response?.data,
          message: error?.message,
        }
      );

      setTeams([]);

      setError(
        getErrorMessage(
          error,
          "Unable to load teams for this event."
        )
      );
    } finally {
      setTeamsLoading(false);
    }
  }, []);

  /**
   * Load events.
   */
  const loadEvents = useCallback(async () => {
    setEventsLoading(true);
    setError("");
    setSuccess("");

    try {
      const response =
        await eventService.getAllEvents({
          limit: 100,
        });

      console.log(
        "[NEXORA Teams] Event API response:",
        response
      );

      const allEvents = getArray(response, [
        "items",
        "events",
        "results",
      ]);

      const validEvents = allEvents.filter((event) =>
        Boolean(getId(event))
      );

      setEvents(validEvents);

      if (!validEvents.length) {
        setEventId("");
        setTeams([]);
        return;
      }

      setEventId((currentId) => {
        const stillExists = validEvents.some(
          (event) =>
            getId(event) === currentId
        );

        if (stillExists) {
          return currentId;
        }

        return getId(validEvents[0]);
      });
    } catch (error) {
      console.error(
        "[NEXORA Teams] Failed to load events:",
        {
          status: error?.response?.status,
          data: error?.response?.data,
          message: error?.message,
        }
      );

      setEvents([]);
      setEventId("");
      setTeams([]);

      setError(
        getErrorMessage(
          error,
          "Unable to load events. Please try again."
        )
      );
    } finally {
      setEventsLoading(false);
    }
  }, []);

  /**
   * Initial load.
   */
  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  /**
   * Load teams after event selection.
   */
  useEffect(() => {
    if (!eventId) {
      setTeams([]);
      return;
    }

    loadTeams(eventId);
  }, [eventId, loadTeams]);

  /**
   * Event selector.
   */
  const handleEventChange = (event) => {
    const nextEventId = getId(
      event.target.value
    );

    setEventId(nextEventId);
    setTeams([]);
    setError("");
    setSuccess("");
  };

  /**
   * Create team.
   */
  const createTeam = async () => {
    if (actionLoading) {
      return;
    }

    const cleanName = name.trim();
    const cleanEventId = getId(eventId);

    if (!cleanEventId) {
      setError("Please select an event first.");
      return;
    }

    if (!cleanName) {
      setError("Please enter a team name.");
      return;
    }

    if (cleanName.length < 2) {
      setError(
        "Team name must contain at least 2 characters."
      );
      return;
    }

    if (cleanName.length > 60) {
      setError(
        "Team name cannot exceed 60 characters."
      );
      return;
    }

    /**
     * IMPORTANT:
     * This is the exact payload sent to the backend.
     */
    const payload = {
      eventId: cleanEventId,
      name: cleanName,
    };

    console.log(
      "[NEXORA Teams] Creating team payload:",
      payload
    );

    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      const response =
        await visionService.createTeam(payload);

      console.log(
        "[NEXORA Teams] Team created successfully:",
        response
      );

      setName("");

      setSuccess(
        `Team "${cleanName}" created successfully.`
      );

      await loadTeams(cleanEventId);
    } catch (error) {
      console.error(
        "[NEXORA Teams] Failed to create team:",
        {
          status: error?.response?.status,
          data: error?.response?.data,
          message: error?.message,
          payload,
        }
      );

      setError(
        getErrorMessage(
          error,
          "Could not create the team."
        )
      );
    } finally {
      setActionLoading(false);
    }
  };

  /**
   * Join team.
   */
  const joinTeam = async (teamId) => {
    if (actionLoading) {
      return;
    }

    const cleanTeamId = getId(teamId);
    const cleanEventId = getId(eventId);

    if (!cleanTeamId) {
      setError("Invalid team.");
      return;
    }

    if (!cleanEventId) {
      setError(
        "Please select an event first."
      );
      return;
    }

    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      console.log(
        "[NEXORA Teams] Joining team:",
        cleanTeamId
      );

      const response =
        await visionService.joinTeam(
          cleanTeamId
        );

      console.log(
        "[NEXORA Teams] Join response:",
        response
      );

      setSuccess(
        "Join request sent successfully."
      );

      await loadTeams(cleanEventId);
    } catch (error) {
      console.error(
        "[NEXORA Teams] Failed to join team:",
        {
          status: error?.response?.status,
          data: error?.response?.data,
          message: error?.message,
          teamId: cleanTeamId,
        }
      );

      setError(
        getErrorMessage(
          error,
          "Could not send the join request."
        )
      );
    } finally {
      setActionLoading(false);
    }
  };

  /**
   * Form submit.
   */
  const handleSubmit = (event) => {
    event.preventDefault();
    createTeam();
  };

  /**
   * Refresh selected teams.
   */
  const refresh = async () => {
    if (
      !eventId ||
      teamsLoading ||
      actionLoading
    ) {
      return;
    }

    setError("");
    setSuccess("");

    await loadTeams(eventId);
  };

  /**
   * Refresh everything.
   */
  const refreshAll = async () => {
    if (
      eventsLoading ||
      teamsLoading ||
      actionLoading
    ) {
      return;
    }

    await loadEvents();
  };

  /**
   * Leader name.
   */
  const getLeaderName = (team) => {
    const leader =
      team?.leaderId ||
      team?.leader ||
      team?.captain ||
      team?.owner;

    if (!leader) {
      return "Not assigned";
    }

    if (typeof leader === "string") {
      return "Team leader";
    }

    const fullName = [
      leader?.firstName,
      leader?.lastName,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    return (
      fullName ||
      leader?.name ||
      leader?.username ||
      leader?.email ||
      "Team leader"
    );
  };

  /**
   * Accepted members.
   */
  const getAcceptedMembers = (team) => {
    if (!Array.isArray(team?.members)) {
      return 0;
    }

    return team.members.filter(
      (member) => {
        if (!member) {
          return false;
        }

        if (typeof member === "string") {
          return true;
        }

        if (typeof member === "object") {
          if (!member.status) {
            return true;
          }

          const status =
            String(member.status)
              .trim()
              .toLowerCase();

          return [
            "accepted",
            "approved",
            "active",
          ].includes(status) ||
            member.accepted === true;
        }

        return false;
      }
    ).length;
  };

  /**
   * Team status.
   */
  const getTeamStatus = (team) => {
    const status = normalizeStatus(
      team?.status
    );

    return (
      status.charAt(0).toUpperCase() +
      status.slice(1)
    );
  };

  /**
   * Status styles.
   */
  const getStatusClasses = (status) => {
    const normalized =
      normalizeStatus(status);

    if (
      [
        "active",
        "approved",
        "open",
        "available",
      ].includes(normalized)
    ) {
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300";
    }

    if (
      [
        "full",
        "closed",
        "completed",
      ].includes(normalized)
    ) {
      return "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300";
    }

    if (
      [
        "cancelled",
        "canceled",
        "rejected",
        "inactive",
        "deleted",
      ].includes(normalized)
    ) {
      return "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300";
    }

    return "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300";
  };

  /**
   * Team capacity.
   */
  const isTeamFull = (team) => {
    const status =
      normalizeStatus(team?.status);

    if (
      [
        "full",
        "closed",
        "cancelled",
        "canceled",
        "inactive",
      ].includes(status)
    ) {
      return true;
    }

    const members =
      getAcceptedMembers(team);

    const maxMembers = Number(
      team?.maxMembers ??
        team?.maxTeamSize ??
        team?.capacity ??
        0
    );

    return (
      maxMembers > 0 &&
      members >= maxMembers
    );
  };

  /**
   * Current membership.
   */
  const hasMembershipState = (team) => {
    const membershipStatus =
      normalizeStatus(
        team?.membershipStatus
      );

    return Boolean(
      team?.isMember ||
        team?.alreadyMember ||
        team?.currentUserMember ||
        [
          "accepted",
          "approved",
          "active",
        ].includes(membershipStatus)
    );
  };

  return (
    <div className="nx-page min-h-full pb-14">
      {/* HERO */}
      <div className="nx-hero mx-auto mb-7 max-w-7xl overflow-hidden">
        <div className="relative z-10 px-6 py-9 sm:px-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-black tracking-wide text-cyan-100 backdrop-blur">
            <Sparkles size={14} />
            COLLABORATION MODE
          </div>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
                Build your squad.
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200 sm:text-base">
                Create a team, join a challenge,
                and turn campus events into
                multiplayer experiences.
              </p>
            </div>

            <button
              type="button"
              onClick={refreshAll}
              disabled={
                eventsLoading ||
                teamsLoading ||
                actionLoading
              }
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-black text-white backdrop-blur transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={
                  eventsLoading
                    ? "animate-spin"
                    : ""
                }
              />
              Refresh
            </button>
          </div>

          {selectedEvent && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white backdrop-blur">
              <Users size={14} />
              {getEventName(selectedEvent)}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl">
        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
          >
            <AlertCircle
              className="mt-0.5 shrink-0"
              size={18}
            />

            <div className="min-w-0 flex-1">
              <p>{error}</p>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 rounded-lg px-2 py-1 text-xs hover:bg-rose-100 dark:hover:bg-rose-500/20"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* SUCCESS */}
        {success && (
          <div
            role="status"
            className="mb-4 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
          >
            <CheckCircle2 size={18} />
            <span>{success}</span>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[0.7fr_1.3fr]">
          {/* CREATE */}
          <section className="nx-card h-fit p-5">
            <div className="mb-5">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                <Plus size={21} />
              </div>

              <h2 className="text-xl font-black">
                Create a team
              </h2>

              <p className="mt-1 text-sm leading-5 text-slate-500">
                Start your own squad and invite
                other participants.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* EVENT */}
              <label className="block text-sm font-bold">
                <span className="mb-2 block text-xs uppercase tracking-wider text-slate-400">
                  Event
                </span>

                <select
                  value={eventId}
                  onChange={handleEventChange}
                  disabled={
                    eventsLoading ||
                    actionLoading
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                >
                  <option value="">
                    {eventsLoading
                      ? "Loading events..."
                      : events.length
                        ? "Select an event"
                        : "No events available"}
                  </option>

                  {events.map(
                    (event, index) => {
                      const id = getId(event);

                      return (
                        <option
                          key={
                            id ||
                            `event-${index}`
                          }
                          value={id}
                        >
                          {getEventName(event)}
                        </option>
                      );
                    }
                  )}
                </select>
              </label>

              {/* TEAM NAME */}
              <label className="mt-4 block text-sm font-bold">
                <span className="mb-2 block text-xs uppercase tracking-wider text-slate-400">
                  New team name
                </span>

                <input
                  value={name}
                  onChange={(event) => {
                    setName(
                      event.target.value
                    );

                    if (error) {
                      setError("");
                    }

                    if (success) {
                      setSuccess("");
                    }
                  }}
                  disabled={actionLoading}
                  maxLength={60}
                  placeholder="Cyber Titans"
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                />

                <span className="mt-1 block text-right text-[11px] font-medium text-slate-400">
                  {name.length}/60
                </span>
              </label>

              <button
                type="submit"
                disabled={
                  actionLoading ||
                  eventsLoading ||
                  !eventId ||
                  !name.trim()
                }
                className="nx-btn-primary mt-3 flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionLoading ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    Create team
                  </>
                )}
              </button>
            </form>
          </section>

          {/* TEAMS */}
          <section className="nx-card p-5">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black">
                    Teams
                  </h2>

                  {!teamsLoading && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-black text-slate-500 dark:bg-white/10 dark:text-slate-300">
                      {teams.length}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedEvent
                    ? `Teams available for ${getEventName(
                        selectedEvent
                      )}`
                    : "Select an event to view teams."}
                </p>
              </div>

              <button
                type="button"
                onClick={refresh}
                disabled={
                  !eventId ||
                  teamsLoading ||
                  actionLoading
                }
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:hover:bg-white/5"
                title="Refresh teams"
                aria-label="Refresh teams"
              >
                <RefreshCw
                  size={16}
                  className={
                    teamsLoading
                      ? "animate-spin"
                      : ""
                  }
                />
              </button>
            </div>

            {/* LOADING */}
            {teamsLoading && (
              <div className="grid gap-3 md:grid-cols-2">
                {[1, 2, 3, 4].map(
                  (item) => (
                    <div
                      key={item}
                      className="animate-pulse rounded-2xl border border-slate-100 p-4 dark:border-white/10"
                    >
                      <div className="h-5 w-32 rounded bg-slate-200 dark:bg-white/10" />
                      <div className="mt-3 h-3 w-44 rounded bg-slate-200 dark:bg-white/10" />
                      <div className="mt-3 h-3 w-28 rounded bg-slate-200 dark:bg-white/10" />
                      <div className="mt-4 h-9 rounded-xl bg-slate-200 dark:bg-white/10" />
                    </div>
                  )
                )}
              </div>
            )}

            {/* NO EVENT */}
            {!teamsLoading &&
              !eventId && (
                <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-white/10">
                  <Users
                    size={32}
                    className="mx-auto text-slate-300 dark:text-slate-600"
                  />

                  <h3 className="mt-3 font-black">
                    Select an event
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Choose an event to see available
                    squads.
                  </p>
                </div>
              )}

            {/* NO TEAMS */}
            {!teamsLoading &&
              eventId &&
              !teams.length && (
                <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-white/10">
                  <Users
                    size={32}
                    className="mx-auto text-slate-300 dark:text-slate-600"
                  />

                  <h3 className="mt-3 font-black">
                    No teams yet
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Be the first participant to
                    create a team for this event.
                  </p>
                </div>
              )}

            {/* TEAM CARDS */}
            {!teamsLoading &&
              teams.length > 0 && (
                <div className="grid gap-3 md:grid-cols-2">
                  {teams.map(
                    (team, index) => {
                      const teamId =
                        getId(team);

                      const acceptedMembers =
                        getAcceptedMembers(
                          team
                        );

                      const status =
                        getTeamStatus(team);

                      const isFull =
                        isTeamFull(team);

                      const alreadyMember =
                        hasMembershipState(
                          team
                        );

                      const normalizedStatus =
                        normalizeStatus(
                          team?.status
                        );

                      const joinDisabled =
                        actionLoading ||
                        !teamId ||
                        isFull ||
                        alreadyMember ||
                        [
                          "closed",
                          "cancelled",
                          "canceled",
                          "inactive",
                          "rejected",
                          "deleted",
                        ].includes(
                          normalizedStatus
                        );

                      const maxMembers =
                        Number(
                          team?.maxMembers ??
                            team?.maxTeamSize ??
                            team?.capacity ??
                            0
                        );

                      return (
                        <article
                          key={
                            teamId ||
                            `team-${index}`
                          }
                          className="group rounded-2xl border border-slate-100 bg-white p-4 transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-500/5 dark:border-white/10 dark:bg-slate-950/40 dark:hover:border-violet-500/20"
                        >
                          {/* HEADER */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="truncate font-black">
                                {getTeamName(
                                  team
                                )}
                              </h3>

                              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                                <Crown
                                  size={12}
                                  className="text-amber-500"
                                />

                                <span className="truncate">
                                  Leader:{" "}
                                  {getLeaderName(
                                    team
                                  )}
                                </span>
                              </div>
                            </div>

                            <span
                              className={`nx-chip shrink-0 ${getStatusClasses(
                                status
                              )}`}
                            >
                              {status}
                            </span>
                          </div>

                          {/* MEMBERS */}
                          <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/5">
                            <span className="text-xs font-bold text-slate-500">
                              Members
                            </span>

                            <span className="text-sm font-black">
                              {acceptedMembers}

                              {maxMembers >
                              0
                                ? ` / ${maxMembers}`
                                : ""}
                            </span>
                          </div>

                          {/* JOIN */}
                          <button
                            type="button"
                            onClick={() =>
                              joinTeam(
                                teamId
                              )
                            }
                            disabled={
                              joinDisabled
                            }
                            className="nx-btn-secondary mt-3 flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {actionLoading ? (
                              <>
                                <RefreshCw
                                  size={15}
                                  className="animate-spin"
                                />
                                Processing...
                              </>
                            ) : alreadyMember ? (
                              <>
                                <CheckCircle2
                                  size={15}
                                />
                                Already joined
                              </>
                            ) : isFull ? (
                              <>
                                <Users
                                  size={15}
                                />
                                Team full
                              </>
                            ) : (
                              <>
                                <UserPlus
                                  size={15}
                                />
                                Request to join
                              </>
                            )}
                          </button>
                        </article>
                      );
                    }
                  )}
                </div>
              )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default TeamsPage;