import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context";
import { UserManagement } from "../components/admin";
import { analyticsService } from "../services";

const Icon = ({ children, className = "h-4 w-4" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const AdminDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeEvents: 0,
    upcomingEvents: 0,
    registrations: 0,
    systemHealth: "Operational",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && user.role !== "admin") navigate("/home");
  }, [user, navigate]);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user || user.role !== "admin") return;

      try {
        setLoading(true);
        const analytics = await analyticsService.getAdminAnalytics();
        setStats({
          totalUsers: analytics.users.total,
          activeEvents: analytics.events.active,
          upcomingEvents: analytics.events.upcoming,
          registrations: analytics.registrations.total,
          systemHealth: "Operational",
        });
        setError(null);
      } catch (err) {
        console.error("Failed to fetch statistics:", err);
        setError(err.message || "Failed to load platform statistics");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  const managementCards = [
    {
      title: "User Management",
      description: "Manage users, roles, and permissions across the platform.",
      button: activeSection === "users" ? "Hide Users" : "Manage Users",
      color: "blue",
      icon: (
        <Icon className="h-4 w-4">
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </Icon>
      ),
      action: () => setActiveSection(activeSection === "users" ? null : "users"),
    },
    {
      title: "Event Management",
      description: "Review and approve events, manage categories, and monitor event metrics.",
      button: "Manage Events",
      color: "emerald",
      icon: (
        <Icon className="h-4 w-4">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 11h18" />
        </Icon>
      ),
      to: "/events",
    },
    {
      title: "System Settings",
      description: "Configure system settings, manage integrations, and monitor platform health.",
      button: "System Settings",
      color: "slate",
      icon: (
        <Icon className="h-4 w-4">
          <circle cx="12" cy="12" r="3" />
          <path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3H3.7a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 0 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" />
        </Icon>
      ),
      to: "/system-settings",
    },
  ];



  const colorStyles = {
    blue: {
      border: "border-t-blue-500",
      icon: "bg-blue-50 text-blue-600",
      button: "bg-blue-600 hover:bg-blue-700",
      value: "text-blue-600",
    },
    emerald: {
      border: "border-t-emerald-500",
      icon: "bg-emerald-50 text-emerald-600",
      button: "bg-emerald-600 hover:bg-emerald-700",
      value: "text-emerald-600",
    },
    slate: {
      border: "border-t-slate-500",
      icon: "bg-slate-100 text-slate-600",
      button: "bg-slate-700 hover:bg-slate-800",
      value: "text-slate-700",
    },
    amber: {
      border: "border-t-amber-400",
      icon: "bg-amber-50 text-amber-600",
      button: "bg-amber-500 hover:bg-amber-600",
      value: "text-amber-600",
    },
    purple: {
      border: "border-t-purple-500",
      icon: "bg-purple-50 text-purple-600",
      button: "bg-purple-600 hover:bg-purple-700",
      value: "text-purple-600",
    },
    teal: {
      border: "border-t-teal-500",
      icon: "bg-teal-50 text-teal-600",
      button: "bg-teal-600 hover:bg-teal-700",
      value: "text-teal-600",
    },
  };

  return (
    <main className="min-h-screen bg-slate-50/80 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-5">
        {/* Dashboard hero */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 px-4 py-5 text-white shadow-lg shadow-indigo-200/60 sm:px-7">
          <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-sm font-semibold tracking-wide text-white/95">
                <Icon className="h-3 w-3"><path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7l-8-4Z" /><path d="m9 12 2 2 4-4" /></Icon>
                ADMINISTRATION
              </span>
              <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-white/80">
                Welcome to the admin dashboard, {user?.firstName || "Admin"}!
              </p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              <Icon className="h-3.5 w-3.5"><path d="M14 3h7v7M10 14 21 3M21 14v7h-7M3 10V3h7M3 14v7h7" /></Icon>
              Open Advanced Analytics
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        {/* Platform management */}
        <section>
          <div className="mb-3">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">Administration</p>
            <h2 className="text-base font-bold text-slate-900">Platform Management</h2>
            <p className="text-sm text-slate-500">Manage the core areas of your platform.</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {managementCards.map((card) => {
              const styles = colorStyles[card.color];
              const content = (
                <div className={`flex h-full flex-col rounded-xl border border-slate-100 border-t-2 ${styles.border} bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md`}>
                  <div className="mb-2 flex items-start justify-between">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${styles.icon}`}>
                      {card.icon}
                    </span>
                    <span className="text-sm text-indigo-500">↗</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">{card.title}</h3>
                  <p className="mt-1.5 min-h-[32px] text-sm leading-relaxed text-slate-500">
                    {card.description}
                  </p>
                  {card.to ? (
                    <Link
                      to={card.to}
                      onClick={(event) => event.stopPropagation()}
                      className={`mt-3 inline-flex w-fit items-center gap-1.5 rounded-md ${styles.button} px-3 py-1.5 text-sm font-semibold text-white transition`}
                    >
                      {card.button}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={card.action}
                      className={`mt-3 inline-flex w-fit items-center gap-1.5 rounded-md ${styles.button} px-3 py-1.5 text-sm font-semibold text-white transition`}
                    >
                      {card.icon}
                      {card.button}
                    </button>
                  )}
                </div>
              );

              return <div key={card.title}>{content}</div>;
            })}
          </div>
        </section>

        {activeSection === "users" && (
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <UserManagement />
          </section>
        )}

        {/* Analytics overview */}
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">Overview</p>
              <h2 className="text-base font-bold text-slate-900">Platform Analytics</h2>
              <p className="text-sm text-slate-500">A quick overview of your platform activity.</p>
            </div>
            <Link to="/analytics" className="mb-0.5 whitespace-nowrap text-sm font-semibold text-indigo-600 hover:text-indigo-800">
              View analytics <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-2.5 shadow-sm sm:p-3">
            {loading ? (
              <div className="flex h-28 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />
              </div>
            ) : error ? (
              <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Platform Activity Overview</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Separate visual summaries for each key platform metric
                    </p>
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-sm font-semibold text-indigo-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                    Live summary
                  </span>
                </div>

                {(() => {
                  const chartItems = [
                    { label: "Total Users", value: Number(stats.totalUsers) || 0, color: "#3B82F6", type: "bar" },
                    { label: "Active Events", value: Number(stats.activeEvents) || 0, color: "#10B981", type: "donut" },
                    { label: "Upcoming Events", value: Number(stats.upcomingEvents) || 0, color: "#F59E0B", type: "line" },
                    { label: "Registrations", value: Number(stats.registrations) || 0, color: "#8B5CF6", type: "progress" },
                  ];
                  const maxValue = Math.max(...chartItems.map((item) => item.value), 1);

                  return (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      {chartItems.map((item) => (
                        <article
                          key={item.label}
                          className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                        >
                          <div className="mb-4 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h4 className="text-sm font-semibold text-slate-700">{item.label}</h4>
                              <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                                {item.value.toLocaleString()}
                              </p>
                            </div>
                            <span
                              className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: item.color }}
                              aria-hidden="true"
                            />
                          </div>

                          {item.type === "bar" && (
                            <div role="img" aria-label={`Bar graph showing ${item.value} total users`} className="pt-2">
                              <div className="mb-2 flex items-end gap-2">
                                {[0.35, 0.58, 0.76, 1].map((fraction, index) => (
                                  <div key={index} className="flex-1 rounded-t-md bg-blue-100" style={{ height: `${Math.max(10, 54 * fraction * (item.value ? 1 : 0.18))}px` }}>
                                    <div className="h-full rounded-t-md" style={{ backgroundColor: item.color, opacity: 0.45 + index * 0.15 }} />
                                  </div>
                                ))}
                              </div>
                              <div className="h-px bg-slate-200" />
                              <p className="mt-2 text-sm text-slate-500">User count snapshot</p>
                            </div>
                          )}

                          {item.type === "donut" && (
                            <div className="flex items-center gap-4 pt-1" role="img" aria-label={`Donut chart showing ${item.value} active events`}>
                              <svg viewBox="0 0 100 100" className="h-20 w-20 shrink-0" aria-hidden="true">
                                <circle cx="50" cy="50" r="35" fill="none" stroke="#E2E8F0" strokeWidth="12" />
                                <circle cx="50" cy="50" r="35" fill="none" stroke={item.color} strokeWidth="12"
                                  strokeLinecap="round" strokeDasharray={`${Math.max(item.value ? 8 : 0, 220 * item.value / maxValue)} 220`}
                                  transform="rotate(-90 50 50)" />
                                <text x="50" y="54" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0F172A">{item.value}</text>
                              </svg>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-700">Active now</p>
                                <p className="mt-1 text-sm leading-relaxed text-slate-500">Current active event total</p>
                              </div>
                            </div>
                          )}

                          {item.type === "line" && (
                            <div role="img" aria-label={`Line graph snapshot showing ${item.value} upcoming events`} className="pt-1">
                              <svg viewBox="0 0 240 82" className="h-20 w-full" preserveAspectRatio="none" aria-hidden="true">
                                {[18, 40, 62].map((y) => <line key={y} x1="8" y1={y} x2="232" y2={y} stroke="#E2E8F0" strokeDasharray="3 4" />)}
                                <path d={`M 8 62 L 62 ${item.value ? 44 : 62} L 118 ${item.value ? 50 : 62} L 174 ${item.value ? 25 : 62} L 232 ${item.value ? 18 : 62} L 232 72 L 8 72 Z`} fill={item.color} opacity="0.12" />
                                <path d={`M 8 62 L 62 ${item.value ? 44 : 62} L 118 ${item.value ? 50 : 62} L 174 ${item.value ? 25 : 62} L 232 ${item.value ? 18 : 62}`} fill="none" stroke={item.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                                {[[8,62],[62,item.value ? 44 : 62],[118,item.value ? 50 : 62],[174,item.value ? 25 : 62],[232,item.value ? 18 : 62]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="3.5" fill={item.color} />)}
                              </svg>
                              <p className="mt-2 text-sm text-slate-500">Upcoming events snapshot</p>
                            </div>
                          )}

                          {item.type === "progress" && (
                            <div role="img" aria-label={`Progress bar showing ${item.value} registrations`} className="pt-2">
                              <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
                                <span>Registration volume</span>
                                <span>{Math.round((item.value / maxValue) * 100)}% of largest metric</span>
                              </div>
                              <div className="h-3 overflow-hidden rounded-full bg-violet-100">
                                <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(item.value ? 3 : 0, (item.value / maxValue) * 100)}%`, backgroundColor: item.color }} />
                              </div>
                              <p className="mt-3 text-sm text-slate-500">Total registrations snapshot</p>
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </section>

        {/* System status */}
        {!loading && !error && (
          <section className="flex items-center justify-between gap-4 rounded-xl border border-emerald-100 bg-emerald-50/90 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                <Icon className="h-4 w-4"><path d="m3 12 4 0 3-7 4 14 3-7h4" /></Icon>
              </span>
              <div>
                <p className="text-sm font-bold text-emerald-900">System Operational</p>
                <p className="text-sm text-emerald-700">All major platform services are currently operational.</p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Operational
            </span>
          </section>
        )}
      </div>
    </main>
  );
};

export default AdminDashboardPage;
