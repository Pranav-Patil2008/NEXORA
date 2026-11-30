import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { eventService } from "../services";
import { gamificationService } from "../services";
import { useAuth } from "../context/AuthContext";
import EventRegistrationForm from "../components/events/EventRegistrationForm";
import EventAnnouncements from "../components/events/EventAnnouncements";
import PremiumEventPanel from "../components/events/PremiumEventPanel";

const EventDetailPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [waitlistNotice, setWaitlistNotice] = useState(null);
  const [waitlist, setWaitlist] = useState([]);
  const [exporting, setExporting] = useState(false);

  // Check if user is an organizer or admin
  const isOrganizerOrAdmin =
    user && (user.role === "organizer" || user.role === "admin");
  // Check if user is the event creator
  const isEventCreator =
    event &&
    user &&
    String(event.createdBy) === String(user.id);
  // Check if the current account has the participant role.
  const isParticipant = user && user.role === "participant";
  const isEventFull = Boolean(
    participants && event && participants.length >= (event.capacity || 0),
  );

  // Function to fetch event details
  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // Validate eventId before making API call
      if (!eventId) {
        setError("Invalid event ID");
        setLoading(false);
        return;
      }

      const eventData = await eventService.getEventById(eventId);
      setEvent(eventData);
      setIsRegistered(Boolean(eventData?.isRegistered));

      // Fetch participants in a separate call to avoid race conditions
      await fetchParticipants();
    } catch (err) {
      console.error("Failed to fetch event details:", err);
      setError("Failed to load event details. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch participants
  const fetchParticipants = async () => {
    if (!user || !eventId) return;

    try {
      const participantsData = await eventService.getEventParticipants(eventId);

      // Ensure we have an array of participants
      const list = Array.isArray(participantsData)
        ? participantsData
        : participantsData && participantsData.data
          ? participantsData.data
          : [];

      setParticipants(list);
      setIsRegistered(list.some((p) => p.userId === user.id));

      if (user.role === "organizer" || user.role === "admin") {
        try {
          const waitlistData = await eventService.getEventWaitlist(eventId);
          setWaitlist(Array.isArray(waitlistData) ? waitlistData : []);
        } catch (waitlistError) {
          console.warn("Failed to fetch waitlist:", waitlistError);
        }
      }
    } catch (participantError) {
      console.warn("Failed to fetch participants:", participantError);
      setParticipants([]);
    }
  };

  useEffect(() => {
    // Only fetch if eventId exists
    if (eventId) {
      fetchEventDetails();
    } else {
      setError("No event ID provided");
      setLoading(false);
    }

    // Set up polling to refresh participant data every 10 seconds
    const participantPolling = setInterval(() => {
      if (eventId && user) {
        fetchParticipants();
      }
    }, 10000); // 10 seconds

    // Clean up interval on component unmount
    return () => clearInterval(participantPolling);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, user]);

  const handleRegister = async () => {
    if (!user) {
      // Redirect to login if not authenticated
      navigate("/login", { state: { from: `/events/${eventId}` } });
      return;
    }

    // Only allow participants to register
    if (user.role !== "participant") {
      return;
    }

    setShowRegistrationForm(true);
  };

  const handleCancelRegistration = async () => {
    try {
      await eventService.cancelRegistration(eventId);
      setIsRegistered(false);
      setWaitlistNotice(null);
      // Fetch updated participants list after cancellation
      fetchParticipants();
    } catch (err) {
      console.error("Failed to cancel registration:", err);
      // Show error message
    }
  };

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const blob = await eventService.exportParticipantsCsv(eventId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${(event?.title || "event").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-participants.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export participants:", err);
    } finally {
      setExporting(false);
    }
  };

  const handleCloneEvent = async () => {
    const newDate = window.prompt(
      "Enter the new date/time for the cloned event (e.g. 2026-09-01T18:00):",
    );
    if (!newDate) return;
    try {
      const cloned = await eventService.cloneEvent(eventId, { date: newDate });
      navigate(`/events/${cloned._id || cloned.id}/edit`);
    } catch (err) {
      console.error("Failed to clone event:", err);
      setError(err.message || "Failed to clone event");
    }
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete this event? This action cannot be undone.",
      )
    ) {
      try {
        await eventService.deleteEvent(eventId);
        navigate("/events");
      } catch (err) {
        console.error("Failed to delete event:", err);
        // Show error message
      }
    }
  };
const handleIssueCertificate = async (userId) => {
  try {
    await gamificationService.issueCertificate(eventId, userId);
    setError(null);
  } catch (err) {
    setError(err.response?.data?.message || "Failed to issue certificate");
  }
};
  // Format date to readable format
  const formatDate = (dateString) => {
    if (!dateString || isNaN(new Date(dateString))) return "Invalid Date";
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Show error if no eventId
  if (!eventId) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
          <svg
            className="h-12 w-12 text-red-500 mx-auto"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h2 className="mt-4 text-xl font-bold text-center text-gray-800">
            Invalid Event ID
          </h2>
          <p className="mt-2 text-center text-gray-600">
            The event ID is missing or invalid.
          </p>
          <div className="mt-6 text-center">
            <Link
              to="/events"
              className="text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Back to Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
          <svg
            className="h-12 w-12 text-red-500 mx-auto"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h2 className="mt-4 text-xl font-bold text-center text-gray-800">
            {error}
          </h2>
          <div className="mt-6 text-center">
            <Link
              to="/events"
              className="text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Back to Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
          <h2 className="text-xl font-bold text-gray-800">Event not found</h2>
          <p className="mt-2 text-gray-600">
            The event you're looking for doesn't exist or has been removed.
          </p>
          <div className="mt-6">
            <Link
              to="/events"
              className="text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Back to Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <div className="mb-6">
          <Link
            to="/events"
            className="text-indigo-600 hover:text-indigo-900 flex items-center"
          >
            <svg
              className="h-5 w-5 mr-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Events
          </Link>
        </div>

        {/* Event details card */}
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 flex justify-between items-start">
            <div>
              <h3 className="text-2xl leading-6 font-bold text-gray-900">
                {event?.title || "Event Title"}
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Organized by{" "}
                {event?.organizerName &&
                event.organizerName.trim() !== "undefined undefined"
                  ? event.organizerName
                  : "Event Organizer"}
              </p>
            </div>
            {/* Admin/Organizer actions */}
            <div className="flex space-x-3">
              {isEventCreator && (
                <>
                  <Link
                    to={`/events/${eventId}/edit`}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    Delete
                  </button>
                </>
              )}
              <Link
                to={`/leaderboard/${eventId}`}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                View Leaderboard
              </Link>
              <Link
                to={`/gallery?eventId=${eventId}`}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-slate-800 hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Gallery
              </Link>
            </div>
          </div>
          <div className="border-t border-gray-200">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">
                  Date and Time
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {event?.date ? formatDate(event.date) : "Date not specified"}
                </dd>
              </div>
              <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Location</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {event?.location || "Location not specified"}
                </dd>
              </div>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">
                  Description
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {event?.description || "No description provided"}
                </dd>
              </div>
              <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Capacity</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {participants && event
                    ? `${participants.length} / ${event.capacity || 0} registered`
                    : "Loading capacity information..."}
                </dd>
              </div>
              {/* Removing duplicate Description section */}
              {event?.tags && event.tags.length > 0 && (
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Tags</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    <div className="flex flex-wrap gap-2">
                      {event.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Registration section - only visible to participants */}
        {isParticipant && (
          <div className="mt-8 bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Event Registration
              </h3>
              <div className="mt-2 max-w-xl text-sm text-gray-500">
                <p>
                  {isRegistered
                    ? "You are registered for this event."
                    : isEventFull
                      ? event?.waitlistEnabled === false
                        ? "This event has reached its capacity."
                        : "This event is full — you can join the waitlist and we'll register you automatically if a spot opens up."
                      : "Register to secure your spot for this event."}
                </p>
                {waitlistNotice && (
                  <p className="mt-2 font-medium text-indigo-600">
                    {waitlistNotice}
                  </p>
                )}
              </div>
              <div className="mt-5">
                {isRegistered ? (
                  <button
                    onClick={handleCancelRegistration}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Cancel Registration
                  </button>
                ) : (
                  <button
                    onClick={handleRegister}
                    disabled={isEventFull && event?.waitlistEnabled === false}
                    className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                      isEventFull && event?.waitlistEnabled === false
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    }`}
                  >
                    {isEventFull && event?.waitlistEnabled !== false
                      ? "Join Waitlist"
                      : "Register Now"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Registration form modal */}
        {showRegistrationForm && (
          <EventRegistrationForm
            event={event}
            onClose={() => setShowRegistrationForm(false)}
            onSuccess={(result) => {
              setShowRegistrationForm(false);
              if (result?.waitlisted) {
                // Full event — the user was placed on the waitlist
                // instead of being registered outright.
                setWaitlistNotice(result.message);
              } else {
                setIsRegistered(true);
                setWaitlistNotice(null);
              }
              // Fetch updated participants list after successful registration
              fetchParticipants();
            }}
          />
        )}

        {/* Participants section (visible to organizers/admins) */}
        {isOrganizerOrAdmin && (
          <div className="mt-8 bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Registered Participants (
                  {participants ? participants.length : 0})
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={handleExportCsv}
                    disabled={exporting}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                  >
                    {exporting ? "Exporting…" : "Export CSV"}
                  </button>
                  {(isEventCreator || user?.role === "admin") && (
                    <Link
                      to={`/invitations?eventId=${eventId}`}
                      className="inline-flex items-center px-3 py-1.5 border border-blue-200 shadow-sm text-xs font-bold rounded-md text-blue-700 bg-blue-50 hover:bg-blue-100"
                    >
                      Invitations
                    </Link>
                  )}
                  <button
                    onClick={handleCloneEvent}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Clone as Draft
                  </button>
                </div>
              </div>
              <div className="mt-4">
                {participants && participants.length > 0 ? (
           <ul className="divide-y divide-gray-200">
  {participants.map((participant) => (
    <li
      key={participant.userId}
      className="py-4 flex items-center justify-between"
    >
      <div>
        <p className="text-sm font-medium text-gray-900">
          {participant.name || "Unnamed Participant"}
        </p>

        <p className="text-sm text-gray-500">
          {participant.email || "No email provided"}
        </p>
      </div>

      {(isEventCreator || user?.role === "admin") && (
        <button
          onClick={() =>
            handleIssueCertificate(participant.userId)
          }
          className="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
        >
          Issue Certificate
        </button>
      )}
    </li>
  ))}
</ul>
                ) : (
                  <p className="text-sm text-gray-500">
                    No participants registered yet.
                  </p>
                )}
              </div>

              {waitlist.length > 0 && (
                <div className="mt-6 border-t border-gray-200 pt-4">
                  <h4 className="text-sm font-semibold text-gray-900">
                    Waitlist ({waitlist.length})
                  </h4>
                  <ol className="mt-2 space-y-1 list-decimal list-inside">
                    {waitlist.map((entry) => (
                      <li key={entry._id} className="text-sm text-gray-600">
                        {entry.name || "Unnamed"} — {entry.email || "no email"}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Event Announcements Section */}
        <div className="mt-8">
          <EventAnnouncements eventId={eventId} eventTitle={event?.title} />
        </div>
        {event && (
          <PremiumEventPanel
            event={event}
            user={user}
            isRegistered={isRegistered}
          />
        )}
      </div>
    </div>
  );
};

export default EventDetailPage;
