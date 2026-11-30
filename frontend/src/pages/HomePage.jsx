import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context";
import {
  eventService,
  announcementService,
  leaderboardService,
  gamificationService,
} from "../services";
import { RealtimeAnnouncements } from "../components/announcements";

const HomePage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(null);

  const [announcements, setAnnouncements] = useState([]);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [gameProfile, setGameProfile] = useState(null);
const getImageUrl = (image) => {
  if (!image) return "/placeholder-event.jpg";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  const backendUrl = (import.meta.env.VITE_API_URL || "http://localhost:8011/api").replace(/\/api\/?$/, "");

  return `${backendUrl}${image}`;
};
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch the player's game profile alongside campus content.
        try {
          const gameResponse = await gamificationService.getProfile();
          setGameProfile(gameResponse?.data?.data || null);
        } catch {
          setGameProfile(null);
        }

        // Fetch events
        const eventsData = await eventService.getAllEvents();

        // Get events data, ensuring we have an array
        let eventsArray = Array.isArray(eventsData)
          ? eventsData
          : eventsData.data || [];

        // Filter out sample events (events with titles containing 'sample' or 'test')
        eventsArray = eventsArray.filter((event) => {
          const title = event.title.toLowerCase();
          return !title.includes("sample") && !title.includes("test");
        });

        // Sort events by date (upcoming first)
        eventsArray.sort((a, b) => new Date(a.date) - new Date(b.date));

        // Take only the first 3 upcoming events
        const upcomingEventsData = eventsArray
          .filter((event) => new Date(event.date) >= new Date())
          .slice(0, 3);

        setEvents(upcomingEventsData);

        // Fetch announcements
        const announcementsData = await announcementService.getAllAnnouncements(
          {
            isPublished: true,
          },
        );

        // Get announcements data, ensuring we have an array
        const announcementsArray = Array.isArray(announcementsData)
          ? announcementsData
          : announcementsData.data || [];

        // Sort announcements by date (newest first)
        announcementsArray.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        );

        // Take only the first 3 announcements
        const latestAnnouncements = announcementsArray.slice(0, 3);

        setAnnouncements(latestAnnouncements);

        // Fetch top performers for leaderboard
        try {
          const topPerformersData = await leaderboardService.getTopPerformers();

          // Format the data to match the expected structure for the leaderboard table
          const formattedLeaderboardData = topPerformersData
            .slice(0, 5) // Take only top 5 performers
            .map((performer, index) => ({
              id: performer.userId || index + 1,
              name: performer.userName,
              event: `${performer.eventCount} ${performer.eventCount === 1 ? "Event" : "Events"}`,
              score: performer.totalScore,
            }));

          setLeaderboardData(formattedLeaderboardData);
        } catch (leaderboardErr) {
          console.error("Failed to fetch leaderboard data:", leaderboardErr);
          // Keep the leaderboard empty if there's an error
          setLeaderboardData([]);
        }

        setError(null);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Failed to load data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="nx-page pb-12">
      {gameProfile && (
        <Link to="/quest" className="nx-card mx-auto mb-6 block max-w-7xl overflow-hidden p-0 transition hover:-translate-y-0.5">
          <div className="grid gap-4 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-xl font-black text-white shadow-lg">L{gameProfile.level}</div>
            <div><div className="flex items-center justify-between gap-3"><p className="text-sm font-black">Your NEXORA quest · {gameProfile.xp} XP</p><span className="text-xs font-black text-violet-600">#{gameProfile.rank}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400" style={{width:`${gameProfile.progress||0}%`}} /></div><p className="mt-1 text-[11px] font-bold text-slate-400">{gameProfile.streak||0} day streak · {gameProfile.achievementCount||0} badges</p></div>
            <span className="text-sm font-black text-violet-600">Play →</span>
          </div>
        </Link>
      )}
      <RealtimeAnnouncements />

      {loading && (
        <p
          role="status"
          className="mx-auto mb-5 max-w-7xl rounded-xl bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-200"
        >
          Loading your campus updates…
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mx-auto mb-5 max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {error}
        </p>
      )}

      <section className="nx-hero mb-9">
        <div className="nx-orb right-[8%] top-10 h-32 w-32 bg-cyan-300/20" />
        <div
          className="nx-orb bottom-[-30px] left-[35%] h-40 w-40 bg-violet-400/20"
          style={{ animationDelay: "1.5s" }}
        />
        <div className="relative z-10 grid gap-10 px-6 py-10 sm:px-9 md:grid-cols-[1.4fr_.6fr] md:px-12 md:py-14">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-cyan-100 backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />{" "}
              Campus event ecosystem · Live
            </div>
            <h1 className="max-w-3xl text-4xl font-black leading-[1.04] tracking-[-.045em] sm:text-5xl lg:text-6xl">
              Welcome back,{" "}
              <span className="text-cyan-200">
                {user?.firstName || "Participant"}
              </span>
              .
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
              Discover competitions, workshops and campus experiences. Register
              in seconds, climb the leaderboard and collect achievements along
              the way.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-extrabold text-indigo-700 shadow-xl transition hover:-translate-y-0.5 hover:bg-cyan-50"
              >
                Explore events <span>→</span>
              </Link>
              <Link
                to="/leaderboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 font-extrabold text-white backdrop-blur transition hover:bg-white/15"
              >
                See leaderboard
              </Link>
            </div>
          </div>
          <div className="hidden items-end justify-end md:flex">
            <div className="w-full max-w-xs rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-200">
                  Next up
                </span>
                <span className="nx-chip bg-emerald-300/15 text-emerald-200">
                  {events.length} events
                </span>
              </div>
              <div className="mt-5 space-y-3">
                {events.slice(0, 3).map((event, i) => (
                  <Link
                    key={event._id}
                    to={`/events/${event._id}`}
                    className="block rounded-2xl border border-white/10 bg-black/10 p-3 transition hover:bg-white/10"
                  >
                    <div className="flex gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-lg">
                        {["🚀", "⚡", "🎯"][i]}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-white">
                          {event.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-300">
                          {new Date(event.date).toLocaleDateString()} ·{" "}
                          {event.location}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
                {!events.length && (
                  <p className="text-sm text-slate-300">
                    No upcoming events yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-9 grid gap-4 sm:grid-cols-3">
        <div className="nx-stat">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-400">
            Upcoming
          </p>
          <p className="mt-1 text-3xl font-black text-slate-900">
            {events.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Events ready to discover
          </p>
        </div>
        <div className="nx-stat">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-400">
            Community
          </p>
          <p className="mt-1 text-3xl font-black text-slate-900">Live</p>
          <p className="mt-1 text-xs text-slate-500">
            Real-time announcements & rankings
          </p>
        </div>
        <div className="nx-stat">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-400">
            Your journey
          </p>
          <p className="mt-1 text-3xl font-black nx-gradient-text">∞</p>
          <p className="mt-1 text-xs text-slate-500">
            Earn points, badges & certificates
          </p>
        </div>
      </section>

      <section className="mb-9 nx-game-card p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="nx-section-label">Mission board</p>
            <h2 className="nx-section-title">Play the campus. Build your legacy.</h2>
            <p className="nx-section-copy">NEXORA is your campus game layer — discover quests, join squads, collect proof and climb the board.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { icon: "🎯", title: "Discover", text: `${events.length} live quests`, to: "/events" },
              { icon: "👥", title: "Squad up", text: "Join a team", to: "/teams" },
              { icon: "🏆", title: "Level up", text: "Collect badges", to: "/achievements" },
            ].map((m) => (
              <Link key={m.title} to={m.to} className="group min-w-[92px] rounded-2xl border border-slate-100 bg-white/80 p-3 text-center transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg dark:border-white/10 dark:bg-white/5">
                <div className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-lg dark:bg-indigo-400/10">{m.icon}</div>
                <p className="mt-2 text-xs font-black">{m.title}</p>
                <p className="mt-0.5 text-[10px] font-bold text-slate-400">{m.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-8 xl:grid-cols-[1.65fr_.75fr]">
        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="nx-section-label">Don't miss out</p>
              <h2 className="nx-section-title">Upcoming events</h2>
              <p className="nx-section-copy">
                Fresh opportunities to learn, compete and connect on campus.
              </p>
            </div>
            <Link
              to="/events"
              className="hidden text-sm font-extrabold text-indigo-600 transition hover:text-indigo-800 sm:inline-flex"
            >
              View all →
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-2">
            {events.length ? (
              events.map((event) => (
                <div key={event._id} className="nx-event-card">
                  <div className="nx-event-image">
                   <img
    src={getImageUrl(event.image)}
    alt={event.title}
    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    onError={(e) => {
      e.currentTarget.src = "/placeholder-event.jpg";
    }}
  />
                    <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/60 to-transparent px-4 pb-3 pt-10">
                      <span className="text-xs font-black uppercase tracking-[.16em] text-white/90">
                        {event.category || event.eventType || "Campus experience"}
                      </span>
                    </div>
                    <div className="absolute left-4 top-4 z-10">
                      <span className="nx-chip bg-white/90 text-indigo-700 shadow">
                        {new Date(event.date).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="line-clamp-1 text-lg font-black text-slate-900">
                      {event.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {event.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>📍 {event.location}</span>
                      <span>
                        {event.participants?.length || 0}/{event.capacity} seats
                      </span>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Link
                        to={`/events/${event._id}`}
                        className="nx-btn-primary flex-1 text-sm"
                      >
                        View event
                      </Link>
                      <Link
                        to={`/leaderboard/${event._id}`}
                        className="nx-btn-secondary text-sm"
                      >
                        Rankings
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="nx-card col-span-full p-10 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-2xl">
                  🗓️
                </div>
                <h3 className="mt-4 font-black text-slate-900">
                  No upcoming events
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Check back soon for the next campus experience.
                </p>
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <div className="nx-card overflow-hidden">
            <div className="border-b border-slate-100 bg-gradient-to-r from-amber-50 to-orange-50 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="nx-section-label !text-amber-600">
                    Stay informed
                  </p>
                  <h2 className="mt-1 text-xl font-black text-slate-900">
                    Announcements
                  </h2>
                </div>
                <span className="text-xl">📣</span>
              </div>
            </div>
            <div className="p-5">
              <div className="space-y-4">
                {announcements.length ? (
                  announcements.map((a) => (
                    <div
                      key={a._id}
                      className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-extrabold text-slate-900">
                          {a.title}
                        </h3>
                        {a.priority === "high" && (
                          <span className="nx-chip bg-rose-50 text-rose-600">
                            High
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">
                        {a.content}
                      </p>
                      <p className="mt-3 text-[11px] font-bold text-slate-400">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No announcements available.
                  </p>
                )}
              </div>
              <Link
                to="/announcements"
                className="mt-5 block text-center text-sm font-extrabold text-indigo-600 hover:text-indigo-800"
              >
                View all announcements →
              </Link>
            </div>
          </div>

          <div className="nx-card overflow-hidden">
            <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-cyan-50 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="nx-section-label">Top of the campus</p>
                  <h2 className="mt-1 text-xl font-black text-slate-900">
                    Top performers
                  </h2>
                </div>
                <span className="text-xl">🏆</span>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-2">
                {leaderboardData.length ? (
                  leaderboardData.map((entry, index) => (
                    <div
                      key={entry.id}
                      className="flex items-center gap-3 rounded-2xl p-3 transition hover:bg-slate-50"
                    >
                      <div
                        className={`grid h-9 w-9 place-items-center rounded-xl text-sm font-black ${index === 0 ? "bg-amber-100 text-amber-700" : index === 1 ? "bg-slate-200 text-slate-700" : index === 2 ? "bg-orange-100 text-orange-700" : "bg-indigo-50 text-indigo-600"}`}
                      >
                        {index + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold text-slate-900">
                          {entry.name}
                        </p>
                        <p className="text-xs text-slate-400">{entry.event}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-indigo-600">
                          {entry.score}
                        </p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          points
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="p-3 text-center text-sm text-slate-500">
                    No leaderboard data yet.
                  </p>
                )}
              </div>
              <Link
                to="/leaderboard"
                className="mt-4 block text-center text-sm font-extrabold text-indigo-600 hover:text-indigo-800"
              >
                Open full leaderboard →
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default HomePage;
