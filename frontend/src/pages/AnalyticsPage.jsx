import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  FileBadge2,
  Heart,
  PieChart as PieIcon,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
  XCircle,
  Zap,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart as RLineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ScatterChart,
  Scatter,
  ZAxis,
  ComposedChart,
} from "recharts";

import { useAuth } from "../context";
import { analyticsService } from "../services";

/* =========================================================
   HELPERS
========================================================= */

const nf = new Intl.NumberFormat("en-IN");

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const fmt = (v) => nf.format(num(v));

const moneyFmt = (v) => money.format(num(v));

const arr = (v) => (Array.isArray(v) ? v : []);

const pct = (v) => `${num(v).toFixed(num(v) % 1 ? 1 : 0)}%`;

const COLORS = [
  "#6366f1",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#f43f5e",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
];

/* =========================================================
   TOOLTIP
========================================================= */

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
      <p className="mb-2 text-xs font-black uppercase tracking-wider text-slate-400">
        {label}
      </p>

      {payload.map((item, index) => (
        <div
          key={`${item.name}-${index}`}
          className="flex items-center justify-between gap-6 text-sm"
        >
          <span className="font-semibold text-slate-500">
            {item.name}
          </span>

          <span className="font-black text-slate-900">
            {fmt(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

/* =========================================================
   SECTION
========================================================= */

const Section = ({
  icon: Icon,
  title,
  subtitle,
  children,
  className = "",
}) => (
  <section
    className={`overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ${className}`}
  >
    <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
      <div className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Icon size={19} />
      </div>

      <div>
        <h2 className="font-black text-slate-900">{title}</h2>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>

    <div className="p-6">{children}</div>
  </section>
);

/* =========================================================
   METRIC
========================================================= */

const Metric = ({
  label,
  value,
  icon: Icon,
  hint,
  tone = "indigo",
}) => {
  const tones = {
    indigo: "bg-indigo-50 text-indigo-600",
    cyan: "bg-cyan-50 text-cyan-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
    violet: "bg-violet-50 text-violet-600",
  };

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[.16em] text-slate-400">
            {label}
          </p>

          <p className="mt-2 text-3xl font-black text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`grid h-11 w-11 place-items-center rounded-2xl ${tones[tone]}`}
        >
          <Icon size={19} />
        </div>
      </div>

      {hint && (
        <p className="mt-3 text-xs leading-5 text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
};

/* =========================================================
   CHART CARD
========================================================= */

const ChartBox = ({
  icon: Icon = BarChart3,
  title,
  subtitle,
  children,
}) => (
  <Section icon={Icon} title={title} subtitle={subtitle}>
    <div className="h-[330px] w-full">{children}</div>
  </Section>
);

/* =========================================================
   LINE GRAPH
========================================================= */

const LineGraph = ({
  data,
  lines = [{ dataKey: "value", name: "Value" }],
  height = 300,
}) => {
  const rows = arr(data);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RLineChart data={rows}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#e2e8f0"
        />

        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
        />

        <Tooltip content={<ChartTooltip />} />

        <Legend />

        {lines.map((line, index) => (
          <Line
            key={line.dataKey}
            type="monotone"
            dataKey={line.dataKey}
            name={line.name}
            stroke={COLORS[index % COLORS.length]}
            strokeWidth={3}
            dot={{
              r: 4,
              strokeWidth: 2,
              fill: "#fff",
            }}
            activeDot={{ r: 7 }}
          />
        ))}
      </RLineChart>
    </ResponsiveContainer>
  );
};

/* =========================================================
   AREA GRAPH
========================================================= */

const AreaGraph = ({
  data,
  dataKey = "value",
  name = "Value",
}) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={arr(data)}>
        <defs>
          <linearGradient id="nxArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
          </linearGradient>
        </defs>

        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#e2e8f0"
        />

        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
        />

        <Tooltip content={<ChartTooltip />} />

        <Area
          type="monotone"
          dataKey={dataKey}
          name={name}
          stroke="#6366f1"
          strokeWidth={3}
          fill="url(#nxArea)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

/* =========================================================
   BAR GRAPH
========================================================= */

const BarGraph = ({
  data,
  bars = [{ dataKey: "value", name: "Value" }],
}) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={arr(data)}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#e2e8f0"
        />

        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
        />

        <Tooltip content={<ChartTooltip />} />

        <Legend />

        {bars.map((bar, index) => (
          <Bar
            key={bar.dataKey}
            dataKey={bar.dataKey}
            name={bar.name}
            fill={COLORS[index % COLORS.length]}
            radius={[7, 7, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
};

/* =========================================================
   HISTOGRAM
========================================================= */

const Histogram = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={arr(data)}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#e2e8f0"
        />

        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
        />

        <Tooltip content={<ChartTooltip />} />

        <Bar
          dataKey="value"
          name="Frequency"
          fill="#8b5cf6"
          barSize={35}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

/* =========================================================
   PIE CHART
========================================================= */

const PieGraph = ({
  data,
  nameKey = "label",
  valueKey = "value",
}) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={arr(data)}
          dataKey={valueKey}
          nameKey={nameKey}
          cx="50%"
          cy="50%"
          innerRadius={70}
          outerRadius={110}
          paddingAngle={3}
          label={({ name, percent }) =>
            `${name} ${(percent * 100).toFixed(0)}%`
          }
        >
          {arr(data).map((_, index) => (
            <Cell
              key={index}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>

        <Tooltip />

        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
};

/* =========================================================
   RADAR / POLYGON GRAPH
========================================================= */

const PolygonGraph = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <RadarChart data={arr(data)}>
        <PolarGrid />

        <PolarAngleAxis
          dataKey="label"
          tick={{
            fontSize: 11,
            fill: "#64748b",
          }}
        />

        <PolarRadiusAxis />

        <Radar
          name="Performance"
          dataKey="value"
          stroke="#6366f1"
          fill="#6366f1"
          fillOpacity={0.35}
        />

        <Tooltip content={<ChartTooltip />} />

        <Legend />
      </RadarChart>
    </ResponsiveContainer>
  );
};

/* =========================================================
   SCATTER / DISTRIBUTION GRAPH
========================================================= */

const ScatterGraph = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <ScatterChart>
        <CartesianGrid stroke="#e2e8f0" />

        <XAxis
          type="number"
          dataKey="x"
          name="Registrations"
          tick={{ fontSize: 11 }}
        />

        <YAxis
          type="number"
          dataKey="y"
          name="Attendance"
          tick={{ fontSize: 11 }}
        />

        <ZAxis range={[80, 400]} />

        <Tooltip cursor={{ strokeDasharray: "3 3" }} />

        <Scatter
          name="Events"
          data={arr(data)}
          fill="#06b6d4"
        />
      </ScatterChart>
    </ResponsiveContainer>
  );
};

/* =========================================================
   COMBINED GRAPH
========================================================= */

const CombinedGraph = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <ComposedChart data={arr(data)}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#e2e8f0"
        />

        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
        />

        <Tooltip content={<ChartTooltip />} />

        <Legend />

        <Bar
          dataKey="registrations"
          name="Registrations"
          fill="#06b6d4"
          radius={[6, 6, 0, 0]}
        />

        <Line
          type="monotone"
          dataKey="attendance"
          name="Attendance"
          stroke="#6366f1"
          strokeWidth={4}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

/* =========================================================
   TABLE
========================================================= */

const Table = ({
  columns,
  rows,
  empty = "No data available.",
}) => {
  const safeRows = arr(rows);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-3 py-3 font-black"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {safeRows.map((row, index) => (
            <tr
              key={row.id || row._id || index}
              className="border-b border-slate-50 last:border-0"
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className="px-3 py-3 font-semibold text-slate-700"
                >
                  {column.render
                    ? column.render(row)
                    : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {!safeRows.length && (
        <p className="py-8 text-center text-sm text-slate-400">
          {empty}
        </p>
      )}
    </div>
  );
};

/* =========================================================
   ANALYTICS PAGE
========================================================= */

const AnalyticsPage = () => {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [section, setSection] = useState("overview");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = isAdmin
        ? await analyticsService.getAdminAnalytics()
        : await analyticsService.getOrganizerAnalytics();

      setData(response);
    } catch (err) {
      setError(
        err?.message ||
          "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const sections = useMemo(
    () =>
      isAdmin
        ? [
            "overview",
            "users",
            "events",
            "registrations",
            "attendance",
            "certificates",
            "achievements",
            "finance",
            "community",
            "organizers",
            "health",
          ]
        : [
            "overview",
            "events",
            "registrations",
            "attendance",
            "certificates",
          ],
    [isAdmin]
  );

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <div className="h-52 animate-pulse rounded-3xl bg-slate-200" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="max-w-md rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <XCircle
            className="mx-auto text-red-500"
            size={36}
          />

          <h2 className="mt-4 text-xl font-black">
            Analytics unavailable
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error}
          </p>

          <button
            onClick={load}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const u = data?.users || {};
  const e = data?.events || {};
  const r = data?.registrations || {};
  const a =
    data?.attendanceData ||
    data?.attendance ||
    {};
  const c = data?.certificates || {};
  const ach = data?.achievements || {};
  const f = data?.finance || {};
  const s = data?.social || {};
  const o = data?.organizers || {};
  const h = data?.platformHealth || {};

  const monthlyRegistrations = arr(
    r.monthlyTrend
  );

  const monthlyEvents = arr(
    e.monthlyTrend
  );

  const roleDistribution = arr(
    u.roleDistribution
  ).map((item) => ({
    label: item.role,
    value: item.count,
  }));

  const eventStatus = [
    {
      label: "Draft",
      value: e.draft,
    },
    {
      label: "Published",
      value: e.published,
    },
    {
      label: "Upcoming",
      value: e.upcoming,
    },
    {
      label: "Ongoing",
      value: e.ongoing,
    },
    {
      label: "Completed",
      value: e.completed,
    },
    {
      label: "Cancelled",
      value: e.cancelled,
    },
  ];

  const registrationStatus = [
    {
      label: "Confirmed",
      value: r.confirmed,
    },
    {
      label: "Pending",
      value: r.pending,
    },
    {
      label: "Cancelled",
      value: r.cancelled,
    },
  ];

  const financeTrend = arr(
    f.revenueByMonth
  );

  const attendanceTrend = arr(
    a.monthlyTrend ||
      a.attendanceTrend
  );

  return (
    <div className="min-h-full space-y-6 bg-slate-50 p-4 pb-12 sm:p-6 lg:p-8">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-cyan-950 p-7 text-white shadow-xl sm:p-9">

        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />

        <div className="relative">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>
              <p className="text-xs font-black uppercase tracking-[.22em] text-cyan-300">
                NEXORA Intelligence
              </p>

              <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                {isAdmin
                  ? "Platform Analytics"
                  : "Organizer Analytics"}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                Advanced operational intelligence with
                interactive statistical visualizations.
              </p>
            </div>

            <button
              onClick={load}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-bold backdrop-blur transition hover:bg-white/20"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>

          <div className="mt-6 flex flex-wrap gap-2">

            {sections.map((item) => (
              <button
                key={item}
                onClick={() => setSection(item)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize transition ${
                  section === item
                    ? "bg-white text-slate-950 shadow"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {item}
              </button>
            ))}

          </div>

        </div>
      </header>

      {/* =====================================================
          OVERVIEW
      ===================================================== */}

      {section === "overview" && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {isAdmin ? (
              <>
                <Metric
                  label="Total users"
                  value={fmt(u.total)}
                  icon={Users}
                />

                <Metric
                  label="Total events"
                  value={fmt(e.total)}
                  icon={CalendarDays}
                  tone="cyan"
                />

                <Metric
                  label="Registrations"
                  value={fmt(r.total)}
                  icon={UserCheck}
                  tone="violet"
                />

                <Metric
                  label="Attendance"
                  value={fmt(a.present)}
                  icon={CheckCircle2}
                  tone="emerald"
                />
              </>
            ) : (
              <>
                <Metric
                  label="My events"
                  value={fmt(data?.totalEvents)}
                  icon={CalendarDays}
                />

                <Metric
                  label="Registrations"
                  value={fmt(data?.registrations)}
                  icon={Users}
                  tone="cyan"
                />

                <Metric
                  label="Attendance"
                  value={fmt(data?.attendance)}
                  icon={CheckCircle2}
                  tone="emerald"
                />

                <Metric
                  label="Utilization"
                  value={pct(data?.capacityUtilization)}
                  icon={TrendingUp}
                  tone="violet"
                />
              </>
            )}

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={TrendingUp}
              title="Registration line graph"
              subtitle="Monthly registration movement"
            >
              <LineGraph
                data={monthlyRegistrations}
              />
            </ChartBox>

            <ChartBox
              icon={BarChart3}
              title="Event bar graph"
              subtitle="Events created per month"
            >
              <BarGraph
                data={monthlyEvents}
              />
            </ChartBox>

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={TrendingUp}
              title="Registration area graph"
              subtitle="Overall registration momentum"
            >
              <AreaGraph
                data={monthlyRegistrations}
              />
            </ChartBox>

            <ChartBox
              icon={PieIcon}
              title="Event status distribution"
              subtitle="Current platform event lifecycle"
            >
              <PieGraph data={eventStatus} />
            </ChartBox>

          </div>

        </div>
      )}

      {/* =====================================================
          USERS
      ===================================================== */}

      {section === "users" && isAdmin && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <Metric
              label="Total users"
              value={fmt(u.total)}
              icon={Users}
            />

            <Metric
              label="Participants"
              value={fmt(u.participants)}
              icon={UserCheck}
            />

            <Metric
              label="Organizers"
              value={fmt(u.organizers)}
              icon={ShieldCheck}
              tone="cyan"
            />

            <Metric
              label="Admins"
              value={fmt(u.admins)}
              icon={ShieldCheck}
              tone="violet"
            />

            <Metric
              label="Active users"
              value={fmt(u.active)}
              icon={Activity}
              tone="emerald"
            />

            <Metric
              label="New this month"
              value={fmt(u.newThisMonth)}
              icon={Zap}
              tone="amber"
            />

            <Metric
              label="User growth"
              value={pct(u.growthPercent)}
              icon={TrendingUp}
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={PieIcon}
              title="Role distribution"
              subtitle="Participant / organizer / admin distribution"
            >
              <PieGraph data={roleDistribution} />
            </ChartBox>

            <ChartBox
              icon={BarChart3}
              title="Role distribution bar graph"
              subtitle="Comparison of user roles"
            >
              <BarGraph data={roleDistribution} />
            </ChartBox>

          </div>

          <ChartBox
            icon={TrendingUp}
            title="User registration growth"
            subtitle="New users over time"
          >
            <AreaGraph
              data={arr(u.monthlyGrowth).map(
                (item) => ({
                  label: item.label,
                  value: item.value,
                })
              )}
            />
          </ChartBox>

        </div>
      )}

      {/* =====================================================
          EVENTS
      ===================================================== */}

      {section === "events" && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <Metric
              label="Total events"
              value={fmt(e.total || data?.totalEvents)}
              icon={CalendarDays}
            />

            <Metric
              label="Draft"
              value={fmt(e.draft)}
              icon={FileBadge2}
            />

            <Metric
              label="Published"
              value={fmt(e.published)}
              icon={CheckCircle2}
              tone="emerald"
            />

            <Metric
              label="Upcoming"
              value={fmt(e.upcoming || data?.upcoming)}
              icon={TrendingUp}
              tone="cyan"
            />

            <Metric
              label="Ongoing"
              value={fmt(e.ongoing)}
              icon={Activity}
            />

            <Metric
              label="Completed"
              value={fmt(e.completed || data?.completed)}
              icon={Award}
              tone="violet"
            />

            <Metric
              label="Cancelled"
              value={fmt(e.cancelled)}
              icon={XCircle}
              tone="rose"
            />

            <Metric
              label="This month"
              value={fmt(e.thisMonth)}
              icon={CalendarDays}
              tone="amber"
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={BarChart3}
              title="Event lifecycle histogram"
              subtitle="Distribution of events by status"
            >
              <Histogram data={eventStatus} />
            </ChartBox>

            <ChartBox
              icon={PieIcon}
              title="Event status pie chart"
              subtitle="Lifecycle percentage"
            >
              <PieGraph data={eventStatus} />
            </ChartBox>

          </div>

          <ChartBox
            icon={TrendingUp}
            title="Event growth line graph"
            subtitle={`Growth: ${pct(e.growthPercent)}`}
          >
            <LineGraph data={monthlyEvents} />
          </ChartBox>

          {isAdmin && (
            <Section
              icon={ShieldCheck}
              title="Highest-performing organizers"
              subtitle="Registration volume and success rate"
            >
              <Table
                columns={[
                  {
                    key: "name",
                    label: "Organizer",
                  },
                  {
                    key: "events",
                    label: "Events",
                    render: (x) =>
                      fmt(x.events),
                  },
                  {
                    key: "registrations",
                    label: "Registrations",
                    render: (x) =>
                      fmt(x.registrations),
                  },
                  {
                    key: "successRate",
                    label: "Success",
                    render: (x) =>
                      pct(x.successRate),
                  },
                ]}
                rows={
                  e.highestPerformingOrganizers
                }
              />
            </Section>
          )}

        </div>
      )}

      {/* =====================================================
          REGISTRATIONS
      ===================================================== */}

      {section === "registrations" && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <Metric
              label="Total registrations"
              value={fmt(
                r.total || data?.registrations
              )}
              icon={Users}
            />

            <Metric
              label="Confirmed"
              value={fmt(r.confirmed)}
              icon={CheckCircle2}
              tone="emerald"
            />

            <Metric
              label="Pending"
              value={fmt(r.pending)}
              icon={Activity}
              tone="amber"
            />

            <Metric
              label="Cancelled"
              value={fmt(r.cancelled)}
              icon={XCircle}
              tone="rose"
            />

            <Metric
              label="Growth"
              value={pct(r.growthPercent)}
              icon={TrendingUp}
            />

            <Metric
              label="Conversion"
              value={pct(r.conversionRate)}
              icon={Zap}
              tone="violet"
            />

            <Metric
              label="Avg/event"
              value={num(
                r.averagePerEvent
              ).toFixed(1)}
              icon={BarChart3}
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={TrendingUp}
              title="Registration trend"
              subtitle={`Peak month: ${
                r.peakMonth?.label || "—"
              }`}
            >
              <LineGraph
                data={monthlyRegistrations}
              />
            </ChartBox>

            <ChartBox
              icon={PieIcon}
              title="Registration status"
              subtitle="Confirmed / pending / cancelled"
            >
              <PieGraph
                data={registrationStatus}
              />
            </ChartBox>

          </div>

          <ChartBox
            icon={BarChart3}
            title="Registration histogram"
            subtitle="Monthly registration frequency"
          >
            <Histogram
              data={monthlyRegistrations}
            />
          </ChartBox>

        </div>
      )}

      {/* =====================================================
          ATTENDANCE
      ===================================================== */}

      {section === "attendance" && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <Metric
              label="Total attendance"
              value={fmt(
                a.total || data?.attendance
              )}
              icon={CheckCircle2}
              tone="emerald"
            />

            <Metric
              label="Present"
              value={fmt(a.present)}
              icon={UserCheck}
            />

            <Metric
              label="Absent"
              value={fmt(a.absent)}
              icon={XCircle}
              tone="rose"
            />

            <Metric
              label="Attendance"
              value={pct(
                a.percentage ||
                  data?.attendanceRate
              )}
              icon={TrendingUp}
              tone="cyan"
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={PieIcon}
              title="Attendance pie chart"
              subtitle="Present versus absent"
            >
              <PieGraph
                data={[
                  {
                    label: "Present",
                    value: a.present,
                  },
                  {
                    label: "Absent",
                    value: a.absent,
                  },
                ]}
              />
            </ChartBox>

            <ChartBox
              icon={BarChart3}
              title="Attendance bar graph"
              subtitle="Event-wise attendance"
            >
              <BarGraph
                data={arr(
                  a.byEvent ||
                    a.highestEvents
                ).map((item) => ({
                  label: item.title,
                  value: item.present,
                }))}
              />
            </ChartBox>

          </div>

          <ChartBox
            icon={TrendingUp}
            title="Attendance trend"
            subtitle="Attendance movement over time"
          >
            <LineGraph
              data={attendanceTrend}
            />
          </ChartBox>

          <Section
            icon={BarChart3}
            title="Highest attendance events"
            subtitle="Event-wise attendance"
          >
            <Table
              columns={[
                {
                  key: "title",
                  label: "Event",
                },
                {
                  key: "present",
                  label: "Present",
                  render: (x) =>
                    fmt(x.present),
                },
              ]}
              rows={
                a.highestEvents ||
                a.byEvent
              }
            />
          </Section>

        </div>
      )}

      {/* =====================================================
          CERTIFICATES
      ===================================================== */}

      {section === "certificates" && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <Metric
              label="Certificates issued"
              value={fmt(
                c.issued ||
                  data?.certificates
              )}
              icon={Award}
              tone="violet"
            />

            <Metric
              label="Certificates pending"
              value={fmt(c.pending)}
              icon={Activity}
              tone="amber"
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={TrendingUp}
              title="Certificate generation line"
              subtitle="Certificates generated by month"
            >
              <LineGraph
                data={c.generationTrend}
              />
            </ChartBox>

            <ChartBox
              icon={BarChart3}
              title="Certificates by event"
              subtitle="Event-wise certificate generation"
            >
              <BarGraph
                data={arr(c.byEvent).map(
                  (item) => ({
                    label: item.title,
                    value: item.count,
                  })
                )}
              />
            </ChartBox>

          </div>

        </div>
      )}

      {/* =====================================================
          ACHIEVEMENTS
      ===================================================== */}

      {section === "achievements" && isAdmin && (
        <div className="space-y-6">

          <Metric
            label="Total achievements"
            value={fmt(ach.total)}
            icon={Award}
            tone="violet"
          />

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={PieIcon}
              title="Achievement categories"
              subtitle="Category distribution"
            >
              <PieGraph
                data={arr(
                  ach.byCategory
                ).map((item) => ({
                  label: item.category,
                  value: item.count,
                }))}
              />
            </ChartBox>

            <ChartBox
              icon={BarChart3}
              title="Achievement category histogram"
              subtitle="Number of achievements by category"
            >
              <Histogram
                data={arr(
                  ach.byCategory
                ).map((item) => ({
                  label: item.category,
                  value: item.count,
                }))}
              />
            </ChartBox>

          </div>

          <ChartBox
            icon={TrendingUp}
            title="Achievement growth"
            subtitle="Monthly achievement unlocks"
          >
            <AreaGraph
              data={ach.growth}
            />
          </ChartBox>

          <Section
            icon={Users}
            title="Top achievers"
            subtitle="Users with the most achievements"
          >
            <Table
              columns={[
                {
                  key: "name",
                  label: "User",
                },
                {
                  key: "count",
                  label: "Achievements",
                  render: (x) =>
                    fmt(x.count),
                },
              ]}
              rows={ach.topAchievers}
            />
          </Section>

        </div>
      )}

      {/* =====================================================
          FINANCE
      ===================================================== */}

      {section === "finance" && isAdmin && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <Metric
              label="Revenue"
              value={moneyFmt(
                f.totalRevenue
              )}
              icon={CircleDollarSign}
              tone="emerald"
            />

            <Metric
              label="Expenses"
              value={moneyFmt(
                f.totalExpenses
              )}
              icon={CircleDollarSign}
              tone="rose"
            />

            <Metric
              label="Net balance"
              value={moneyFmt(
                f.netBalance
              )}
              icon={TrendingUp}
              tone="cyan"
            />

            <Metric
              label="Transactions"
              value={fmt(
                f.transactionCount
              )}
              icon={Activity}
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={TrendingUp}
              title="Revenue area graph"
              subtitle="Revenue movement over time"
            >
              <AreaGraph
                data={financeTrend}
              />
            </ChartBox>

            <ChartBox
              icon={BarChart3}
              title="Revenue histogram"
              subtitle="Monthly revenue distribution"
            >
              <Histogram
                data={financeTrend}
              />
            </ChartBox>

          </div>

          <ChartBox
            icon={PieIcon}
            title="Financial composition"
            subtitle="Revenue versus expenses"
          >
            <PieGraph
              data={[
                {
                  label: "Revenue",
                  value: f.totalRevenue,
                },
                {
                  label: "Expenses",
                  value: f.totalExpenses,
                },
              ]}
            />
          </ChartBox>

          <Section
            icon={CircleDollarSign}
            title="Revenue by event"
            subtitle="Highest revenue events"
          >
            <Table
              columns={[
                {
                  key: "title",
                  label: "Event",
                },
                {
                  key: "total",
                  label: "Revenue",
                  render: (x) =>
                    moneyFmt(x.total),
                },
              ]}
              rows={f.revenueByEvent}
            />
          </Section>

        </div>
      )}

      {/* =====================================================
          COMMUNITY
      ===================================================== */}

      {section === "community" && isAdmin && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <Metric
              label="Social posts"
              value={fmt(s.totalPosts)}
              icon={Heart}
            />

            <Metric
              label="Posts this month"
              value={fmt(s.postsThisMonth)}
              icon={CalendarDays}
              tone="cyan"
            />

            <Metric
              label="Likes"
              value={fmt(s.likes)}
              icon={Heart}
              tone="rose"
            />

            <Metric
              label="Comments"
              value={fmt(s.comments)}
              icon={Activity}
              tone="violet"
            />

            <Metric
              label="Engagement rate"
              value={pct(
                s.engagementRate
              )}
              icon={TrendingUp}
              tone="emerald"
            />

            <Metric
              label="Announcements"
              value={fmt(
                s.announcements
              )}
              icon={Zap}
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={BarChart3}
              title="Community engagement histogram"
              subtitle="Posts by engagement level"
            >
              <Histogram
                data={arr(
                  s.mostEngagedPosts
                ).map((item) => ({
                  label:
                    item.body?.slice(
                      0,
                      15
                    ) || "Post",
                  value:
                    num(item.likes) +
                    num(item.comments),
                }))}
              />
            </ChartBox>

            <ChartBox
              icon={PieIcon}
              title="Community engagement"
              subtitle="Likes versus comments"
            >
              <PieGraph
                data={[
                  {
                    label: "Likes",
                    value: s.likes,
                  },
                  {
                    label: "Comments",
                    value: s.comments,
                  },
                ]}
              />
            </ChartBox>

          </div>

          <Section
            icon={Heart}
            title="Most engaged posts"
            subtitle="Likes + comments"
          >
            <Table
              columns={[
                {
                  key: "body",
                  label: "Post",
                },
                {
                  key: "likes",
                  label: "Likes",
                  render: (x) =>
                    fmt(x.likes),
                },
                {
                  key: "comments",
                  label: "Comments",
                  render: (x) =>
                    fmt(x.comments),
                },
                {
                  key: "engagement",
                  label: "Engagement",
                  render: (x) =>
                    fmt(x.engagement),
                },
              ]}
              rows={
                s.mostEngagedPosts
              }
            />
          </Section>

        </div>
      )}

      {/* =====================================================
          ORGANIZERS
      ===================================================== */}

      {section === "organizers" && isAdmin && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <Metric
              label="Organizers"
              value={fmt(o.total)}
              icon={Users}
            />

            <Metric
              label="Active organizers"
              value={fmt(o.active)}
              icon={Activity}
              tone="emerald"
            />

            <Metric
              label="Events / organizer"
              value={num(
                o.eventsPerOrganizer
              ).toFixed(1)}
              icon={CalendarDays}
              tone="cyan"
            />

            <Metric
              label="Registrations / organizer"
              value={num(
                o.registrationsPerOrganizer
              ).toFixed(1)}
              icon={UserCheck}
              tone="violet"
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={BarChart3}
              title="Organizer performance"
              subtitle="Events versus registrations"
            >
              <BarGraph
                data={arr(o.top).map(
                  (item) => ({
                    label: item.name,
                    events: item.events,
                    registrations:
                      item.registrations,
                  })
                )}
                bars={[
                  {
                    dataKey: "events",
                    name: "Events",
                  },
                  {
                    dataKey:
                      "registrations",
                    name: "Registrations",
                  },
                ]}
              />
            </ChartBox>

            <ChartBox
              icon={ShieldCheck}
              title="Organizer success polygon"
              subtitle="Performance radar"
            >
              <PolygonGraph
                data={arr(o.top)
                  .slice(0, 8)
                  .map((item) => ({
                    label: item.name,
                    value: item.successRate,
                  }))}
              />
            </ChartBox>

          </div>

          <Section
            icon={ShieldCheck}
            title="Top organizers"
            subtitle="Events, registrations and performance"
          >
            <Table
              columns={[
                {
                  key: "name",
                  label: "Organizer",
                },
                {
                  key: "events",
                  label: "Events",
                  render: (x) =>
                    fmt(x.events),
                },
                {
                  key: "registrations",
                  label: "Registrations",
                  render: (x) =>
                    fmt(x.registrations),
                },
                {
                  key: "successRate",
                  label: "Success",
                  render: (x) =>
                    pct(x.successRate),
                },
              ]}
              rows={o.top}
            />
          </Section>

        </div>
      )}

      {/* =====================================================
          PLATFORM HEALTH
      ===================================================== */}

      {section === "health" && isAdmin && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <Metric
              label="API requests"
              value={fmt(h.apiRequests)}
              icon={Activity}
            />

            <Metric
              label="Failed requests"
              value={fmt(
                h.failedRequests
              )}
              icon={XCircle}
              tone="rose"
            />

            <Metric
              label="Error rate"
              value={pct(h.errorRate)}
              icon={TrendingUp}
              tone="amber"
            />

            <Metric
              label="Active sessions"
              value={fmt(
                h.activeSessions
              )}
              icon={Users}
              tone="cyan"
            />

            <Metric
              label="AI requests"
              value={fmt(h.aiRequests)}
              icon={Zap}
              tone="violet"
            />

            <Metric
              label="AI failures"
              value={fmt(h.aiFailures)}
              icon={XCircle}
              tone="rose"
            />

            <Metric
              label="Vision requests"
              value={fmt(
                h.visionRequests
              )}
              icon={BarChart3}
            />

            <Metric
              label="Vision failures"
              value={fmt(
                h.visionFailures
              )}
              icon={XCircle}
              tone="rose"
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartBox
              icon={BarChart3}
              title="Platform request histogram"
              subtitle="Request volume"
            >
              <Histogram
                data={[
                  {
                    label: "API",
                    value:
                      h.apiRequests,
                  },
                  {
                    label: "AI",
                    value:
                      h.aiRequests,
                  },
                  {
                    label: "Vision",
                    value:
                      h.visionRequests,
                  },
                ]}
              />
            </ChartBox>

            <ChartBox
              icon={PieIcon}
              title="Platform request distribution"
              subtitle="API / AI / Vision"
            >
              <PieGraph
                data={[
                  {
                    label: "API",
                    value:
                      h.apiRequests,
                  },
                  {
                    label: "AI",
                    value:
                      h.aiRequests,
                  },
                  {
                    label: "Vision",
                    value:
                      h.visionRequests,
                  },
                ]}
              />
            </ChartBox>

          </div>

          <ChartBox
            icon={Activity}
            title="Platform reliability"
            subtitle="Successful versus failed operations"
          >
            <BarGraph
              data={[
                {
                  label: "API",
                  successful:
                    Math.max(
                      0,
                      num(h.apiRequests) -
                        num(
                          h.failedRequests
                        )
                    ),
                  failed:
                    h.failedRequests,
                },
                {
                  label: "AI",
                  successful:
                    Math.max(
                      0,
                      num(h.aiRequests) -
                        num(h.aiFailures)
                    ),
                  failed:
                    h.aiFailures,
                },
                {
                  label: "Vision",
                  successful:
                    Math.max(
                      0,
                      num(
                        h.visionRequests
                      ) -
                        num(
                          h.visionFailures
                        )
                    ),
                  failed:
                    h.visionFailures,
                },
              ]}
              bars={[
                {
                  dataKey: "successful",
                  name: "Successful",
                },
                {
                  dataKey: "failed",
                  name: "Failed",
                },
              ]}
            />
          </ChartBox>

        </div>
      )}

    </div>
  );
};

export default AnalyticsPage;