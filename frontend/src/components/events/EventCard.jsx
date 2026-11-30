import React from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";

const EventCard = ({ event }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "Date not available";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "Date not available";
    }

    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // ---------------------------------------------------------
  // IMAGE URL
  // ---------------------------------------------------------
  const getImageUrl = (image) => {
    if (!image) {
      return "/placeholder-event.jpg";
    }

    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:")
    ) {
      return image;
    }

    const apiUrl = import.meta.env.VITE_API_URL || "";

    const backendUrl = apiUrl.replace(/\/api\/?$/, "");

    if (image.startsWith("/")) {
      return `${backendUrl}${image}`;
    }

    return `${backendUrl}/${image}`;
  };

  // ---------------------------------------------------------
  // EVENT STATUS
  // ---------------------------------------------------------
  const getStatusBadge = () => {
    if (!event?.date) {
      return (
        <span className="nx-chip bg-slate-500/90 text-white">
          Date unavailable
        </span>
      );
    }

    const eventDate = new Date(event.date);

    if (Number.isNaN(eventDate.getTime())) {
      return (
        <span className="nx-chip bg-slate-500/90 text-white">
          Date unavailable
        </span>
      );
    }

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

    if (eventDate < today) {
      return (
        <span className="nx-chip bg-slate-900/80 text-white">
          Past event
        </span>
      );
    }

    if (eventDate < tomorrow) {
      return (
        <span className="nx-chip bg-amber-300/90 text-amber-950">
          Today
        </span>
      );
    }

    if (eventDate < dayAfterTomorrow) {
      return (
        <span className="nx-chip bg-cyan-300/90 text-cyan-950">
          Tomorrow
        </span>
      );
    }

    return (
      <span className="nx-chip bg-emerald-300/90 text-emerald-950">
        Upcoming
      </span>
    );
  };

  // ---------------------------------------------------------
  // REGISTERED PARTICIPANTS
  // ---------------------------------------------------------
  const getRegisteredCount = () => {
    // Most common backend structure
    if (Array.isArray(event?.participants)) {
      return event.participants.length;
    }

    // Alternative structures
    if (Array.isArray(event?.registrations)) {
      return event.registrations.length;
    }

    if (Array.isArray(event?.attendees)) {
      return event.attendees.length;
    }

    if (Array.isArray(event?.registeredUsers)) {
      return event.registeredUsers.length;
    }

    // Backend may already return a count
    const possibleCounts = [
      event?.registeredCount,
      event?.participantCount,
      event?.registrationCount,
      event?.attendeeCount,
      event?.totalParticipants,
      event?.totalRegistrations,
    ];

    for (const value of possibleCounts) {
      if (
        value !== undefined &&
        value !== null &&
        value !== "" &&
        !Number.isNaN(Number(value))
      ) {
        return Number(value);
      }
    }

    return 0;
  };

  // ---------------------------------------------------------
  // CAPACITY
  // ---------------------------------------------------------
  const getCapacity = () => {
    const capacity = Number(event?.capacity);

    if (!Number.isFinite(capacity) || capacity <= 0) {
      return 1;
    }

    return capacity;
  };

  const registered = getRegisteredCount();
  const capacity = getCapacity();

  const fill = Math.min(
    100,
    Math.max(0, Math.round((registered / capacity) * 100))
  );

  const seatsLeft = Math.max(capacity - registered, 0);

  const isFull = registered >= capacity;

  // ---------------------------------------------------------
  // EVENT ID
  // ---------------------------------------------------------
  const eventId = event?._id || event?.id;

  return (
    <article className="nx-event-card group overflow-hidden">
      {/* =====================================================
          IMAGE
      ====================================================== */}
      <div className="nx-event-image relative overflow-hidden">
        <img
          src={getImageUrl(event?.image)}
          alt={event?.title || "Event"}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallback) {
              e.currentTarget.dataset.fallback = "true";
              e.currentTarget.src = "/placeholder-event.jpg";
            }
          }}
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Status */}
        <div className="absolute left-4 top-4 z-10">
          {getStatusBadge()}
        </div>

        {/* Event title */}
        <div className="absolute bottom-3 left-4 right-4 z-10 text-white">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-200">
            Campus event
          </p>

          <h3 className="mt-1 line-clamp-1 text-xl font-black drop-shadow">
            {event?.title || "Untitled Event"}
          </h3>
        </div>
      </div>

      {/* =====================================================
          CONTENT
      ====================================================== */}
      <div className="p-5">
        {/* Description */}
        <p className="line-clamp-2 text-sm leading-6 text-slate-500">
          {event?.description || "No description available."}
        </p>

        {/* Event information */}
        <div className="mt-4 grid gap-2 text-sm text-slate-600">
          {/* Date */}
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
              📅
            </span>

            <span>{formatDate(event?.date)}</span>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cyan-50 text-cyan-600">
              📍
            </span>

            <span className="line-clamp-1">
              {event?.location || "Location not available"}
            </span>
          </div>
        </div>

        {/* =================================================
            SEATS
        ================================================== */}
        <div className="mt-5">
          {/* Header */}
          <div className="mb-2 flex items-center justify-between text-xs font-bold">
            <span className="text-slate-500">
              Seats filled
            </span>

            <span
              className={
                isFull
                  ? "text-red-600"
                  : "text-indigo-600"
              }
            >
              {registered}/{capacity}
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 transition-all duration-500"
              style={{
                width: `${fill}%`,
              }}
            />
          </div>

          {/* Seat status */}
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500">
              {fill}% filled
            </span>

            {isFull ? (
              <span className="font-bold text-red-600">
                Event full
              </span>
            ) : (
              <span className="font-medium text-emerald-600">
                {seatsLeft}{" "}
                {seatsLeft === 1 ? "seat" : "seats"} left
              </span>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================
          ACTIONS
      ====================================================== */}
      <div className="flex gap-2 border-t border-slate-100 bg-slate-50/80 p-4">
        <Link
          to={eventId ? `/events/${eventId}` : "/events"}
          className="nx-btn-primary flex-1 text-center text-sm"
        >
          View event
        </Link>

        {eventId && (
          <Link
            to={`/leaderboard/${eventId}`}
            className="nx-btn-secondary flex-1 text-center text-sm"
          >
            Leaderboard
          </Link>
        )}
      </div>
    </article>
  );
};

EventCard.propTypes = {
  event: PropTypes.shape({
    _id: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.object,
    ]),

    id: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.object,
    ]),

    title: PropTypes.string,

    description: PropTypes.string,

    date: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.instanceOf(Date),
    ]),

    location: PropTypes.string,

    capacity: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.string,
    ]),

    image: PropTypes.string,

    participants: PropTypes.array,

    registrations: PropTypes.array,

    attendees: PropTypes.array,

    registeredUsers: PropTypes.array,

    registeredCount: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.string,
    ]),

    participantCount: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.string,
    ]),

    registrationCount: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.string,
    ]),

    attendeeCount: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.string,
    ]),

    totalParticipants: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.string,
    ]),

    totalRegistrations: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.string,
    ]),
  }).isRequired,
};

export default EventCard;