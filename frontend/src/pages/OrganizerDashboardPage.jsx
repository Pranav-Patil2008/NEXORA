import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context";
import { eventService } from "../services";

const OrganizerDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Redirect if user is not an organizer
  useEffect(() => {
    if (user && user.role !== "organizer") {
      navigate("/home");
    }
  }, [user, navigate]);

  // Fetch organizer's events
  useEffect(() => {
    const fetchEvents = async () => {
      if (!user) return;

      try {
        setLoading(true);
        // Get all events and filter by the current organizer
        const allEvents = await eventService.getAllEvents();
        const organizerEvents = allEvents.data.filter(
          (event) => event.createdBy === user.id,
        );

        // Sort events by date (upcoming first)
        organizerEvents.sort((a, b) => new Date(a.date) - new Date(b.date));

        setEvents(organizerEvents);
      } catch (err) {
        console.error("Failed to fetch events:", err);
        setError("Failed to load events. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [user]);

  const totalRegistrations = events.reduce(
    (total, event) =>
      total + (event.participants ? event.participants.length : 0),
    0,
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const activeEvents = events.filter((event) => {
    const eventDate = new Date(event.date);
    return eventDate >= today && eventDate < tomorrow;
  }).length;

  const upcomingEvents = events.filter(
    (event) => new Date(event.date) >= tomorrow,
  ).length;

  return (
    <main className="min-h-screen bg-slate-50/80 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-5 pb-12">
        {/* Dashboard hero - same visual style as the Admin Dashboard */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 px-4 py-5 text-white shadow-lg shadow-indigo-200/60 sm:px-7">
          <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white/95">
                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7l-8-4Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                ORGANIZER DASHBOARD
              </span>
              <h1 className="text-3xl font-bold tracking-tight">Organizer Dashboard</h1>
              <p className="mt-1 text-lg text-white/80">
                Welcome to the organizer dashboard, {user?.firstName || "Organizer"}!
              </p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2 font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              View Analytics →
            </Link>
          </div>
        </section>

        {/* Platform management */}
        <section>
          <div className="mb-3">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-violet-600">Organizer</p>
            <h2 className="text-2xl font-bold text-slate-900">Platform Management</h2>
            <p className="text-sm text-slate-500">Manage your events and participant communications.</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {/* Create Event Card */}
            <div className="flex h-full flex-col rounded-xl border border-slate-100 border-t-2 border-t-emerald-500 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-2 flex items-start justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 6v12m-6-6h12" />
                  </svg>
                </span>
                <span className="text-xs text-indigo-500">↗</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-800">Create Event</h2>
              <p className="mt-1.5 min-h-[32px] leading-relaxed text-gray-600">
                Create a new event, set up registration, and publish it to participants.
              </p>
              <Link
                to="/events/create"
                className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-white transition hover:bg-emerald-700"
              >
                Create New Event
              </Link>
            </div>

            {/* Manage Events Card */}
            <div className="flex h-full flex-col rounded-xl border border-slate-100 border-t-2 border-t-blue-500 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-2 flex items-start justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M16 3v4M8 3v4M3 11h18" />
                  </svg>
                </span>
                <span className="text-xs text-indigo-500">↗</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-800">My Events</h2>
              <p className="mt-1.5 min-h-[32px] leading-relaxed text-gray-600">
                View and manage your created events, track registrations, and update details.
              </p>
              <Link
                to="/events"
                className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-white transition hover:bg-blue-700"
              >
                Manage Events
              </Link>
            </div>

            {/* Announcements Card */}
            <div className="flex h-full flex-col rounded-xl border border-slate-100 border-t-2 border-t-amber-400 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-2 flex items-start justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 5.882V19.24a1.76 1.76 0 0 1-3.417.592l-2.147-6.15M18 13a3 3 0 1 0 0-6M5.436 13.683A4.001 4.001 0 0 1 7 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 0 1-1.564-.317z" />
                  </svg>
                </span>
                <span className="text-xs text-indigo-500">↗</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-800">Announcements</h2>
              <p className="mt-1.5 min-h-[32px] leading-relaxed text-gray-600">
                Create and send announcements to event participants and keep them updated.
              </p>
              <Link
                to="/announcements/create"
                className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-white transition hover:bg-amber-600"
              >
                Create Announcement
              </Link>
            </div>
          </div>
        </section>

        {/* Upcoming Events Section */}
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-violet-600">Overview</p>
              <h2 className="text-2xl font-bold text-slate-900">Your Upcoming Events</h2>
            </div>
            <Link to="/events" className="mb-0.5 whitespace-nowrap text-sm font-semibold text-indigo-600 hover:text-indigo-800">
              View all events ↗
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 p-2.5 shadow-sm sm:p-3">
            {loading ? (
              <div className="flex h-28 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />
              </div>
            ) : error ? (
              <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : events.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <p className="text-gray-500">You haven't created any events yet.</p>
                <Link
                  to="/events/create"
                  className="mt-4 inline-block text-indigo-600 hover:text-indigo-800"
                >
                  Create your first event
                </Link>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
                <ul className="divide-y divide-slate-200">
                  {events.map((event) => {
                    const eventDate = new Date(event.date);
                    const eventDay = new Date(eventDate);
                    eventDay.setHours(0, 0, 0, 0);

                    let status = "";
                    let statusClass = "";

                    if (eventDay < today) {
                      status = "Completed";
                      statusClass = "bg-slate-100 text-slate-700";
                    } else if (eventDay >= today && eventDay < tomorrow) {
                      status = "Active";
                      statusClass = "bg-emerald-100 text-emerald-800";
                    } else {
                      status = "Upcoming";
                      statusClass = "bg-amber-100 text-amber-800";
                    }

                    const formattedDate = eventDate.toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    });

                    return (
                      <li key={event._id}>
                        <div className="px-4 py-4 sm:px-6">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="truncate text-sm font-medium text-indigo-600">{event.title}</p>
                            <span className={`inline-flex w-fit rounded-full px-2 py-1 text-xs font-semibold leading-5 ${statusClass}`}>
                              {status}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                            <p className="flex min-w-0 items-center gap-1.5">
                              <svg className="h-5 w-5 flex-shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M17.657 16.657 13.414 20.9a2 2 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0Z" />
                                <path d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                              </svg>
                              <span className="break-words">{event.location}</span>
                            </p>
                            <p className="flex items-center gap-1.5">
                              <svg className="h-5 w-5 flex-shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z" />
                              </svg>
                              {formattedDate}
                            </p>
                          </div>
                          <div className="mt-2">
                            <Link to={`/events/${event._id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                              View details
                            </Link>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Event Statistics */}
        <section>
          <div className="mb-3">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-violet-600">Analytics</p>
            <h2 className="text-2xl font-bold text-slate-900">Event Statistics</h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <article className="rounded-xl border border-slate-100 border-t-2 border-t-blue-500 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-gray-500 text-sm font-medium">Total Events</h3>
                <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M16 3v4M8 3v4M3 11h18" />
                  </svg>
                </span>
              </div>
              <p className="text-3xl font-bold text-blue-600">{events.length}</p>
              <p className="text-green-500 text-sm">{events.length > 0 ? `${events.length} events created` : "No events yet"}</p>
              <div className="mt-4 flex h-12 items-end gap-1.5" role="img" aria-label={`Bar graph snapshot for ${events.length} total events`}>
                {[0.35, 0.55, 0.72, 1].map((fraction, index) => (
                  <div key={index} className="flex-1 rounded-t bg-blue-500" style={{ height: `${Math.max(events.length ? 8 : 3, fraction * 42 * (events.length ? 1 : 0.15))}px`, opacity: 0.4 + index * 0.2 }} />
                ))}
              </div>
            </article>

            <article className="rounded-xl border border-slate-100 border-t-2 border-t-emerald-500 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-gray-500 text-sm font-medium">Registrations</h3>
                <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="10" cy="7" r="4" />
                    <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
              </div>
              <p className="text-3xl font-bold text-green-600">{totalRegistrations}</p>
              <p className="text-green-500 text-sm">Total registrations</p>
              <div className="mt-4 flex items-center gap-3">
                <svg viewBox="0 0 100 100" className="h-16 w-16 shrink-0" role="img" aria-label={`Donut chart showing ${totalRegistrations} registrations`}>
                  <circle cx="50" cy="50" r="35" fill="none" stroke="#D1FAE5" strokeWidth="12" />
                  <circle cx="50" cy="50" r="35" fill="none" stroke="#10B981" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${totalRegistrations ? 220 : 0} 220`} transform="rotate(-90 50 50)" />
                  <text x="50" y="54" textAnchor="middle" fontSize="15" fontWeight="700" fill="#065F46">{totalRegistrations}</text>
                </svg>
                <p className="text-xs text-slate-500">Registration total</p>
              </div>
            </article>

            <article className="rounded-xl border border-slate-100 border-t-2 border-t-purple-500 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-gray-500 text-sm font-medium">Active Events</h3>
                <span className="rounded-lg bg-purple-50 p-2 text-purple-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.64 5.64l2.12 2.12m8.48 8.48 2.12 2.12m0-12.72-2.12 2.12m-8.48 8.48-2.12 2.12" />
                    <circle cx="12" cy="12" r="5" />
                  </svg>
                </span>
              </div>
              <p className="text-3xl font-bold text-purple-600">{activeEvents}</p>
              <p className="text-green-500 text-sm">Events happening today</p>
              <svg viewBox="0 0 240 65" className="mt-4 h-12 w-full" preserveAspectRatio="none" role="img" aria-label={`Line graph snapshot for ${activeEvents} active events`}>
                {[14, 32, 50].map((y) => <line key={y} x1="5" y1={y} x2="235" y2={y} stroke="#E2E8F0" strokeDasharray="3 4" />)}
                <path d={`M5 50 L60 ${activeEvents ? 38 : 50} L120 ${activeEvents ? 43 : 50} L180 ${activeEvents ? 22 : 50} L235 ${activeEvents ? 14 : 50}`} fill="none" stroke="#8B5CF6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                {[[5,50],[60,activeEvents ? 38 : 50],[120,activeEvents ? 43 : 50],[180,activeEvents ? 22 : 50],[235,activeEvents ? 14 : 50]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="3" fill="#8B5CF6" />)}
              </svg>
            </article>

            <article className="rounded-xl border border-slate-100 border-t-2 border-t-teal-500 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-gray-500 text-sm font-medium">Upcoming Events</h3>
                <span className="rounded-lg bg-teal-50 p-2 text-teal-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 8v4l3 2" />
                    <circle cx="12" cy="12" r="9" />
                  </svg>
                </span>
              </div>
              <p className="text-3xl font-bold text-teal-600">{upcomingEvents}</p>
              <p className="text-gray-500 text-sm">Future events</p>
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                  <span>Upcoming share</span>
                  <span>{events.length ? Math.round((upcomingEvents / events.length) * 100) : 0}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-teal-100" role="img" aria-label={`Progress bar showing ${upcomingEvents} upcoming events`}>
                  <div className="h-full rounded-full bg-teal-500 transition-all" style={{ width: `${events.length ? (upcomingEvents / events.length) * 100 : 0}%` }} />
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
};

export default OrganizerDashboardPage;
