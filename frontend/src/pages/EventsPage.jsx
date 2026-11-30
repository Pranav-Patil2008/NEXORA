import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { eventService } from "../services";
import EventCard from "../components/events/EventCard";
import { useAuth } from "../context/AuthContext";

const EventsPage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("upcoming");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  let active = true;

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await eventService.getAllEvents();

      console.log("EVENT API RESPONSE:", response);

      const data = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];

      console.log("EVENT COUNT:", data.length);

      if (active) {
        setEvents(data);
      }
    } catch (err) {
      console.error("EVENT LOAD ERROR:", err);

      if (active) {
        setError("We could not load events right now.");
      }
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  };

  loadEvents();

  return () => {
    active = false;
  };
}, []);

  const categories = useMemo(() => {
    const values = events.map((event) => event.category).filter(Boolean);
    return ["all", ...new Set(values)];
  }, [events]);

const filteredEvents = useMemo(() => {
  const now = new Date();
  const term = query.trim().toLowerCase();

  return [...events]
    .filter((event) => {
      const eventDate = new Date(event.date);

      // Ignore invalid dates
      if (Number.isNaN(eventDate.getTime())) {
        return false;
      }

      const matchesTime =
        filter === "all" ||
        (filter === "upcoming" && eventDate.getTime() >= now.getTime()) ||
        (filter === "past" && eventDate.getTime() < now.getTime());

      const matchesCategory =
        category === "all" || event.category === category;

      const haystack = `
        ${event.title || ""}
        ${event.description || ""}
        ${event.location || ""}
      `.toLowerCase();

      const matchesSearch =
        !term || haystack.includes(term);

      return (
        matchesTime &&
        matchesCategory &&
        matchesSearch
      );
    })
    .sort(
      (a, b) =>
        new Date(a.date).getTime() -
        new Date(b.date).getTime()
    );
}, [events, filter, category, query]);
  const canCreateEvent = user?.role === "organizer" || user?.role === "admin";

  return (
    <div className="nx-page pb-14">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <section className="nx-hero">
          <div className="nx-orb right-10 top-8 h-28 w-28 bg-cyan-300/20" />
          <div className="relative z-10 px-6 py-9 sm:px-10 sm:py-12">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <span className="nx-chip bg-white/10 text-cyan-100 ring-1 ring-white/15">
                  ✦ CAMPUS EXPERIENCES
                </span>
                <h1 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl">
                  Find your next{" "}
                  <span className="text-cyan-200">challenge.</span>
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
                  Explore competitions, workshops and activities. Search by
                  name, place or category and jump into the action.
                </p>
              </div>
              {canCreateEvent && (
                <Link
  to="/events/create"
  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg"
>
  <span className="text-lg leading-none">＋</span>
  Create Event
</Link>
              )}
            </div>
          </div>
        </section>

        <section className="nx-card -mt-5 relative z-20 p-4 sm:p-5">
          <div className="grid gap-3 lg:grid-cols-[1.5fr_.7fr_auto]">
            <label className="relative block">
              <span className="sr-only">Search events</span>
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                ⌕
              </span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events, topics or locations…"
                className="w-full border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-semibold text-slate-800 outline-none"
              />
            </label>
            <label>
              <span className="sr-only">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item === "all" ? "All categories" : item}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex rounded-xl bg-slate-100 p-1">
              {["upcoming", "all", "past"].map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-3 py-2 text-xs font-black capitalize transition ${filter === item ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="mt-9 flex items-end justify-between gap-4">
          <div>
            <p className="nx-section-label">Discover</p>
            <h2 className="nx-section-title">Campus events</h2>
            <p className="nx-section-copy">
              {filteredEvents.length} event
              {filteredEvents.length === 1 ? "" : "s"} matching your filters.
            </p>
          </div>
          {(query || category !== "all") && (
            <button
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="nx-btn-secondary text-sm"
            >
              Clear filters
            </button>
          )}
        </div>

        {loading && (
          <div
            className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading events"
          >
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="nx-card h-[430px] animate-pulse bg-slate-100/80"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="nx-card mt-7 border-rose-200 bg-rose-50 p-7 text-center">
            <div className="text-3xl">⚠️</div>
            <h3 className="mt-3 font-black text-rose-900">
              Events are taking a break
            </h3>
            <p className="mt-1 text-sm text-rose-700">{error}</p>
          </div>
        )}

        {!loading && !error && filteredEvents.length === 0 && (
          <div className="nx-card mt-7 p-12 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-3xl">
              🔎
            </div>
            <h3 className="mt-5 text-xl font-black text-slate-900">
              No events found
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Try a different search, category or time filter.
            </p>
            <button
              onClick={() => {
                setQuery("");
                setCategory("all");
                setFilter("upcoming");
              }}
              className="nx-btn-primary mt-5"
            >
              Reset discovery
            </button>
          </div>
        )}

        {!loading && !error && filteredEvents.length > 0 && (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
