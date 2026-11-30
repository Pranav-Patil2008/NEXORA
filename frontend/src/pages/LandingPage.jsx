import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  LayoutDashboard,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import logo from "../assets/logo.png";
const AnimatedStat = ({ value }) => {
  const [displayValue, setDisplayValue] = useState("0");

  useEffect(() => {
    const numericValue = parseInt(value.replace(/\D/g, ""), 10);
    const suffix = value.replace(/[0-9]/g, "");

    if (Number.isNaN(numericValue)) {
      setDisplayValue(value);
      return;
    }

    let current = 0;
    const duration = 2800; // slower animation: 2.8 seconds
    const stepTime = 50;
    const steps = Math.ceil(duration / stepTime);
    const increment = numericValue / steps;

    const timer = setInterval(() => {
      current += increment;

      if (current >= numericValue) {
        current = numericValue;
        clearInterval(timer);
      }

      setDisplayValue(`${Math.floor(current)}${suffix}`);
    }, stepTime);

    return () => clearInterval(timer);
  }, [value]);

  return <>{displayValue}</>;
};
const features = [
  {
    icon: CalendarDays,
    title: "Event Management",
    text: "Create, schedule and manage every campus event from one centralized workspace.",
  },
  {
    icon: Users,
    title: "Easy Registration",
    text: "Give students a fast, frictionless way to discover and register for activities.",
  },
  {
    icon: Megaphone,
    title: "Smart Announcements",
    text: "Keep students, organizers and administrators aligned with timely updates.",
  },
  {
    icon: Trophy,
    title: "Achievements",
    text: "Track participation, rankings and accomplishments across campus activities.",
  },
  {
    icon: Award,
    title: "Digital Certificates",
    text: "Generate, manage and access participation certificates without paperwork.",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    text: "Turn event participation and attendance data into actionable insights.",
  },
];

const steps = [
  {
    number: "01",
    icon: LayoutDashboard,
    title: "Discover",
    text: "Explore upcoming events, workshops, competitions and campus activities.",
  },
  {
    number: "02",
    icon: ClipboardCheck,
    title: "Participate",
    text: "Register quickly, receive updates and become part of the campus community.",
  },
  {
    number: "03",
    icon: Award,
    title: "Achieve",
    text: "Build your campus journey with participation, recognition and certificates.",
  },
];

const benefits = [
  "One connected platform for the entire campus",
  "Real-time event and announcement updates",
  "Transparent participation and achievement tracking",
  "Secure role-based platform management",
];

const stats = [
  {
    value: "24+",
    label: "Campus Events",
  },
  {
    value: "128+",
    label: "Active Participants",
  },
  {
    value: "42+",
    label: "Achievements",
  },
];

const LandingPage = () => {
  return (
    <div
      className="
        relative
        min-h-screen
        overflow-x-hidden
        bg-slate-50
        text-slate-950
        transition-colors
        duration-300
        dark:bg-[#050b14]
        dark:text-white
      "
    >
      {/* =====================================================
          BACKGROUND SYSTEM
      ====================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="
            absolute
            -left-56
            -top-56
            h-[650px]
            w-[650px]
            rounded-full
            bg-blue-200/35
            blur-[140px]
            dark:bg-blue-600/[0.07]
          "
        />

        <div
          className="
            absolute
            -right-56
            top-[18%]
            h-[650px]
            w-[650px]
            rounded-full
            bg-cyan-100/40
            blur-[150px]
            dark:bg-cyan-500/[0.06]
          "
        />

        <div
          className="
            absolute
            bottom-[-280px]
            left-[25%]
            h-[600px]
            w-[600px]
            rounded-full
            bg-violet-100/35
            blur-[150px]
            dark:bg-violet-500/[0.04]
          "
        />

        <div
          className="
            absolute
            inset-0
            opacity-[0.3]
            dark:opacity-[0.06]
          "
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(148,163,184,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.10) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* =====================================================
          MAIN LANDING CONTENT
      ====================================================== */}

      <main className="relative z-10">
        {/* =================================================
            HERO
        ================================================== */}

        <section
          id="home"
          className="
    relative
    flex
    min-h-[calc(101vh-76px)]
    items-center
    px-5
    py-14
    sm:px-8
    sm:py-16
    lg:px-10
    lg:py-16
  "
        >
          <div
            className="
      mx-auto
      grid
      w-full
      max-w-[1380px]
      items-center
      gap-14
      lg:grid-cols-[0.92fr_1.08fr]
      lg:gap-18
    "
          >
            {/* HERO CONTENT */}

            <div className="max-w-2xl w-full">
  <div
    className="
      mb-6
      inline-flex
      items-center
      gap-2
      rounded-full
      border
      border-blue-200
      bg-white
      px-3.5
      py-2
      text-[10px]
      font-black
      uppercase
      tracking-[0.16em]
      text-blue-700
      shadow-sm
      dark:border-cyan-400/20
      dark:bg-cyan-400/[0.07]
      dark:text-cyan-200
    "
  >
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-50 dark:bg-cyan-400" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600 dark:bg-cyan-300" />
    </span>
    Smart Campus Platform
  </div>

  <h1
    className="
      max-w-4xl
      text-[2.4rem]
      font-black
      leading-[1.02]
      tracking-tight
      text-slate-950
      sm:text-[3.4rem]
      md:text-[4rem]
      lg:text-[4.9rem]
      dark:text-white
    "
  >
    Campus events,
    <span
      className="
        mt-2
        block
        bg-gradient-to-r
        from-blue-600
        via-sky-500
        to-cyan-500
        bg-clip-text
        text-transparent
        tracking-[0.03em]
        drop-shadow-sm
      "
    >
      reimagined.
    </span>
  </h1>

  <p
    className="
      mt-6
      max-w-2xl
      text-base
      font-medium
      leading-7
      text-slate-600
      sm:text-lg
      sm:leading-8
      dark:text-slate-300
    "
  >
    NEXORA brings events, registrations, announcements,
    achievements, certificates and student engagement together in
    one intelligent campus platform.
  </p>

  {/* CTA */}

  <div
    className="
      mt-8
      flex
      flex-col
      gap-3
      sm:flex-row
      sm:flex-wrap
      sm:items-center
    "
  >
    <Link
      to="/login"
      className="
        group
        inline-flex
        w-full
        sm:w-auto
        items-center
        justify-center
        gap-2
        rounded-xl
        border
        border-slate-200
        bg-white
        px-6
        py-3.5
        text-sm
        font-black
        text-slate-700
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:border-slate-300
        hover:bg-slate-50
        dark:border-white/10
        dark:bg-white/[0.04]
        dark:text-white
        dark:hover:bg-white/[0.08]
      "
    >
      Login
      <ChevronRight size={16} />
    </Link>

    <Link
      to="/register"
      className="
        group
        inline-flex
        w-full
        sm:w-auto
        items-center
        justify-center
        gap-2
        rounded-xl
        bg-blue-600
        px-6
        py-3.5
        text-sm
        font-black
        text-white
        shadow-xl
        shadow-blue-600/20
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:bg-blue-700
        hover:shadow-blue-600/30
      "
    >
      Register
      <ArrowRight
        size={17}
        className="transition-transform group-hover:translate-x-1"
      />
    </Link>
  </div>

  {/* TRUST */}

  <div
    className="
      mt-8
      flex
      flex-wrap
      gap-x-5
      gap-y-3
    "
  >
    <TrustItem text="Easy registration" />
    <TrustItem text="Live updates" />
    <TrustItem text="Smart analytics" />
  </div>

  {/* MINI STATS */}

  {/* =====================================================
    MINI STATS
====================================================== */}

<div
  className="
    mt-10
    grid
    w-full
    max-w-lg
    grid-cols-3
    border-y
    border-slate-200
    py-5
    dark:border-white/10
  "
>
  {stats.map((stat, index) => (
    <div
      key={stat.label}
      className={`
        group
        relative
        px-2
        sm:px-4
        first:pl-0
        ${
          index > 0
            ? "border-l border-slate-200 dark:border-white/10"
            : ""
        }
      `}
    >
      {/* Animated glow */}
      <div
        className="
          pointer-events-none
          absolute
          inset-y-2
          left-1/2
          w-12
          -translate-x-1/2
          rounded-full
          bg-blue-500/10
          opacity-0
          blur-xl
          transition-all
          duration-500
          group-hover:opacity-100
          dark:bg-cyan-400/10
        "
      />

      <div className="relative">
       <p
  className="
    text-lg
    font-black
    tracking-tight
    text-slate-950
    transition-transform
    duration-300
    group-hover:-translate-y-0.5
    sm:text-2xl
    dark:text-white
  "
>
  <AnimatedStat value={stat.value} />
</p>

        <p
          className="
            mt-1
            whitespace-nowrap
            text-[8px]
            font-bold
            uppercase
            tracking-[0.08em]
            text-slate-400
            sm:text-[10px]
            sm:tracking-[0.12em]
          "
        >
          {stat.label}
        </p>
      </div>
    </div>
  ))}
</div>
</div>
            {/* PRODUCT PREVIEW */}

            <div className="relative mx-auto w-full max-w-[760px] px-4 sm:px-0">
  <div
    aria-hidden="true"
    className="
      absolute
      inset-0
      rounded-full
      bg-gradient-to-r
      from-violet-500/20
      via-blue-500/20
      to-cyan-500/20
      blur-[120px]
    "
  />

  <div
    className="
      relative
      overflow-hidden
      rounded-[24px]
      sm:rounded-[28px]
      border
      border-slate-200
      bg-white
      shadow-[0_35px_100px_-30px_rgba(15,23,42,0.22)]
      dark:border-white/10
      dark:bg-[#0b1422]
      dark:shadow-black/40
    "
  >
    {/* Browser Header */}

    <div
      className="
        flex
        items-center
        gap-2
        border-b
        border-slate-200
        px-3
        py-3
        sm:px-5
        sm:py-3.5
        dark:border-white/10
      "
    >
      <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />

      <div
        className="
          ml-2
          sm:ml-3
          flex
          h-7
          flex-1
          items-center
          rounded-lg
          bg-slate-100
          px-3
          dark:bg-white/[0.05]
        "
      >
        <span className="truncate text-[9px] font-medium text-slate-400">
          app.nexora.edu/dashboard
        </span>
      </div>
    </div>

    {/* Dashboard */}

    <div className="grid min-h-[420px] lg:min-h-[440px] grid-cols-1 lg:grid-cols-[160px_1fr]">
      {/* Sidebar */}

      <div
        className="
          hidden
          lg:block
          border-r
          border-slate-200
          bg-slate-50/80
          p-4
          dark:border-white/10
          dark:bg-white/[0.02]
        "
      >
        <div className="mb-7 flex items-center gap-2">
          <div className="h-7 w-7 overflow-hidden rounded-3xl">
            <img
              src={logo}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>

          <span className="text-xs font-black">
            NEX
            <span className="text-violet-600 dark:text-cyan-300">
              ORA
            </span>
          </span>
        </div>

        <div className="space-y-1.5">
          <PreviewNavItem
            icon={LayoutDashboard}
            label="Overview"
            active
          />

          <PreviewNavItem icon={CalendarDays} label="Events" />
          <PreviewNavItem icon={Users} label="Participants" />
          <PreviewNavItem icon={Award} label="Certificates" />
          <PreviewNavItem icon={BarChart3} label="Analytics" />
        </div>
      </div>

      {/* Content */}

      <div className="min-w-0 p-4 sm:p-6 lg:p-7">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-600 dark:text-cyan-300">
              Campus overview
            </p>

            <h2 className="mt-1 text-base sm:text-lg lg:text-xl font-black tracking-tight">
              Good morning, Admin
            </h2>

            <p className="mt-1 text-[10px] sm:text-xs text-slate-400">
              Here's what's happening across your campus.
            </p>
          </div>

          <div className="hidden h-9 w-9 overflow-hidden rounded-full border border-slate-200 bg-white sm:block dark:border-white/10 dark:bg-white/5">
            <img
              src={logo}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Metrics */}

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <DashboardMetric
            icon={CalendarDays}
            label="Events"
            value="24"
            trend="+12%"
          />

          <DashboardMetric
            icon={Users}
            label="Participants"
            value="128"
            trend="+18%"
          />

          <DashboardMetric
            icon={Trophy}
            label="Achievements"
            value="42"
            trend="+8%"
          />
        </div>

        {/* Analytics */}

        <div className="mt-5 grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-3">
          <div
            className="
              rounded-2xl
              border
              border-slate-200
              bg-slate-50/70
              p-4
              dark:border-white/10
              dark:bg-white/[0.025]
            "
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                  Participation
                </p>

                <p className="mt-1 text-base font-black">
                  Event activity
                </p>
              </div>

              <Activity
                size={17}
                className="text-violet-500 dark:text-cyan-300"
              />
            </div>

            <div className="mt-5 flex h-24 items-end gap-1.5">
              {[35, 48, 42, 66, 54, 72, 61, 82, 76, 90, 72, 96].map(
                (height, index) => (
                  <div
                    key={index}
                    className="
                      flex-1
                      rounded-t-md
                      bg-gradient-to-t
                      from-violet-600
                      via-blue-500
                      to-cyan-400
                      opacity-90
                    "
                    style={{
                      height: `${height}%`,
                    }}
                  />
                ),
              )}
            </div>
          </div>

          <div
            className="
              rounded-2xl
              border
              border-slate-200
              bg-slate-50/70
              p-4
              dark:border-white/10
              dark:bg-white/[0.025]
            "
          >
            <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">
              Attendance
            </p>

            <div className="mt-3 flex flex-col sm:flex-row items-center gap-4">
              <div className="relative h-20 w-20 sm:h-16 sm:w-16 shrink-0">
                <div
                  className="
                    h-full
                    w-full
                    rounded-full
                    border-[7px]
                    border-slate-200
                    dark:border-white/10
                  "
                />

                <div
                  className="
                    absolute
                    inset-0
                    -rotate-45
                    rounded-full
                    border-[7px]
                    border-transparent
                    border-r-cyan-400
                    border-t-violet-600
                  "
                />

                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-black">86%</span>
                </div>
              </div>

              <div>
                <p className="text-sm font-black">Excellent</p>

                <p className="mt-1 text-[9px] leading-4 text-slate-400">
                  Participation is growing
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Events */}

        <div className="mt-5">
          <div className="mb-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="text-xs font-black">
              Upcoming events
            </p>

            <span className="text-[9px] font-bold text-violet-600 dark:text-cyan-300">
              View all
            </span>
          </div>

          <div className="space-y-2">
            <PreviewEvent
              icon={Trophy}
              title="Tech Innovation Challenge"
              subtitle="120 participants · Registration open"
              status="Open"
            />

            <PreviewEvent
              icon={CalendarDays}
              title="Annual Sports Fest"
              subtitle="Tomorrow · Main Ground"
              status="Upcoming"
            />
          </div>
        </div>
      </div>
    </div>
  </div>

  {/* Floating Registration */}

  <div
    className="
      absolute
      -bottom-5
      -left-4
      hidden
      lg:block
      rounded-2xl
      border
      border-slate-200
      bg-white
      p-3.5
      shadow-[0_20px_50px_-20px_rgba(15,23,42,0.25)]
      dark:border-white/10
      dark:bg-[#0b1422]
    "
  >
    <div className="flex items-center gap-3">
      <div
        className="
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          bg-emerald-50
          text-emerald-600
          dark:bg-emerald-400/10
          dark:text-emerald-300
        "
      >
        <CheckCircle2 size={19} />
      </div>

      <div>
        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
          Registration
        </p>

        <p className="mt-0.5 text-xs font-black">
          Successfully registered
        </p>
      </div>
    </div>
  </div>

  {/* Floating Performance */}

  <div
    className="
      absolute
      -right-4
      -top-5
      hidden
      lg:block
      rounded-2xl
      border
      border-slate-200
      bg-white
      px-4
      py-3
      shadow-[0_20px_50px_-20px_rgba(15,23,42,0.25)]
      dark:border-white/10
      dark:bg-[#0b1422]
    "
  >
    <div className="flex items-center gap-3">
      <div
        className="
          flex
          h-9
          w-9
          items-center
          justify-center
          rounded-xl
          bg-violet-50
          text-violet-600
          dark:bg-cyan-400/10
          dark:text-cyan-300
        "
      >
        <BarChart3 size={17} />
      </div>

      <div>
        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
          Engagement
        </p>

        <p className="text-sm font-black">
          +18.4%
        </p>
      </div>
    </div>
  </div>
</div>
          </div>
        </section>

        {/* TRUST BAR */}
        <section
          className="
    border-y
    border-slate-200
    bg-white/70
    dark:border-white/[0.07]
    dark:bg-white/[0.015]
  "
        >
          <div
            className="
      mx-auto
      flex
      max-w-[1380px]
      flex-wrap
      items-center
      justify-center
      gap-x-12
      gap-y-4
      px-5
      py-6
      sm:px-8
      lg:justify-between
      lg:px-10
    "
          >
            <TrustBrand icon={ShieldCheck} text="Secure by design" />

            <TrustBrand icon={Activity} text="Real-time insights" />

            <TrustBrand icon={Users} text="Built for campus communities" />

            <TrustBrand icon={Clock3} text="Simple & efficient" />
          </div>
        </section>

        {/* =================================================
            FEATURES
        ================================================== */}

        <section
          id="features"
          className="
            scroll-mt-20
            flex
            min-h-[92vh]
            items-center
            px-5
            py-20
            sm:px-8
            sm:py-24
            lg:px-10
            lg:py-24
          "
        >
          <div className="mx-auto w-full max-w-[1380px]">
            <SectionHeading
              label="Everything connected"
              title="Everything your campus needs."
              text="One intelligent platform that brings event discovery, participation, administration and achievement management together."
            />

            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <FeatureCard
                    key={feature.title}
                    icon={Icon}
                    title={feature.title}
                    text={feature.text}
                    index={index}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* =================================================
    HOW IT WORKS
================================================== */}

        <section
          id="how-it-works"
          className="
    scroll-mt-20
    flex
    min-h-[92vh]
    items-center
    border-y
    border-slate-200
    bg-white/60
    px-5
    py-20
    dark:border-white/[0.07]
    dark:bg-white/[0.015]
    sm:px-8
    sm:py-24
    lg:px-10
    lg:py-28
  "
        >
          <div className="mx-auto w-full max-w-[1320px]">
            <SectionHeading
              label="Simple journey"
              title="From discovery to achievement."
              text="NEXORA keeps every step clear, fast and connected."
            />

            <div className="relative mx-auto mt-16 grid max-w-[1180px] gap-14 md:grid-cols-3 md:gap-10">
              {/* CONNECTING LINE */}

              <div
                aria-hidden="true"
                className="
          absolute
          left-[16.66%]
          right-[16.66%]
          top-10
          hidden
          h-px
          bg-gradient-to-r
          from-blue-200
          via-cyan-300
          to-blue-200
          md:block
          dark:from-blue-500/20
          dark:via-cyan-400/30
          dark:to-blue-500/20
        "
              />

              {steps.map((step) => (
                <StepCard
                  key={step.number}
                  number={step.number}
                  icon={step.icon}
                  title={step.title}
                  text={step.text}
                />
              ))}
            </div>
          </div>
        </section>

        {/* =================================================
    WHY NEXORA + FINAL CTA
================================================== */}

        <section
          id="why-nexora"
          className="
    scroll-mt-20
    px-5
    py-20
    sm:px-8
    sm:py-24
    lg:px-10
    lg:py-28
  "
        >
          <div className="mx-auto w-full max-w-[1420px]">
            {/* =================================================
        WHY NEXORA
    ================================================== */}

            <div
              className="
        relative
        overflow-hidden
        rounded-[34px]
        border
        border-slate-200
        bg-white
        shadow-[0_30px_90px_-40px_rgba(15,23,42,0.22)]
        dark:border-white/10
        dark:bg-[#0b1422]
        dark:shadow-black/40
      "
            >
              {/* BACKGROUND GLOW */}

              <div
                aria-hidden="true"
                className="
          pointer-events-none
          absolute
          -right-32
          -top-32
          h-[420px]
          w-[420px]
          rounded-full
          bg-blue-200/30
          blur-[120px]
          dark:bg-blue-500/[0.08]
        "
              />

              <div
                aria-hidden="true"
                className="
          pointer-events-none
          absolute
          -bottom-32
          -left-32
          h-[380px]
          w-[380px]
          rounded-full
          bg-cyan-200/25
          blur-[120px]
          dark:bg-cyan-500/[0.06]
        "
              />

              <div
                className="
          relative
          grid
          items-center
          gap-14
          p-8
          sm:p-12
          lg:grid-cols-[1.05fr_0.95fr]
          lg:gap-20
          lg:p-16
          xl:p-[68px]
        "
              >
                {/* =================================================
            LEFT — WHY NEXORA CONTENT
        ================================================== */}

                <div>
                  <div
                    className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-blue-200
              bg-blue-50
              px-3
              py-1.5
              text-[9px]
              font-black
              uppercase
              tracking-[0.2em]
              text-blue-600
              dark:border-cyan-400/20
              dark:bg-cyan-400/[0.07]
              dark:text-cyan-300
            "
                  >
                    <Sparkles size={13} />
                    Why NEXORA
                  </div>

                  <h2
                    className="
              mt-5
              max-w-2xl
              text-4xl
              font-black
              leading-[1.02]
              tracking-[-0.05em]
              sm:text-5xl
              lg:text-[3.45rem]
            "
                  >
                    More than event
                    <span
                      className="
                block
                bg-gradient-to-r
                from-blue-600
                via-blue-500
                to-cyan-500
                bg-clip-text
                text-transparent
                dark:from-blue-400
                dark:via-cyan-300
                dark:to-cyan-200
              "
                    >
                      management.
                    </span>
                  </h2>

                  <p
                    className="
              mt-6
              max-w-xl
              text-sm
              leading-7
              text-slate-600
              sm:text-base
              sm:leading-8
              dark:text-slate-300
            "
                  >
                    NEXORA creates a connected digital ecosystem where students,
                    organizers and administrators can work together around
                    campus activities.
                  </p>

                  {/* BENEFITS */}

                  <div className="mt-9 grid gap-4 sm:grid-cols-2">
                    {benefits.map((benefit) => (
                      <div
                        key={benefit}
                        className="
                  flex
                  items-start
                  gap-3
                "
                      >
                        <span
                          className="
                    mt-0.5
                    flex
                    h-7
                    w-7
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-emerald-50
                    text-emerald-600
                    dark:bg-emerald-400/10
                    dark:text-emerald-300
                  "
                        >
                          <Check size={14} strokeWidth={3} />
                        </span>

                        <span
                          className="
                    text-sm
                    font-semibold
                    leading-6
                    text-slate-600
                    dark:text-slate-300
                  "
                        >
                          {benefit}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Link
                    to="/register"
                    className="
              group
              mt-9
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-slate-950
              px-6
              py-3.5
              text-sm
              font-black
              text-white
              shadow-lg
              shadow-slate-950/10
              transition
              duration-300
              hover:-translate-y-0.5
              hover:bg-blue-600
              hover:shadow-blue-600/20
              dark:bg-white
              dark:text-slate-950
              dark:hover:bg-cyan-300
            "
                  >
                    Start with NEXORA
                    <ArrowRight
                      size={16}
                      className="
                transition-transform
                duration-300
                group-hover:translate-x-1
              "
                    />
                  </Link>
                </div>

                {/* =================================================
            RIGHT — ROLE ECOSYSTEM
        ================================================== */}

                <div className="relative">
                  {/* CENTER CONNECTOR */}

                  <div
                    aria-hidden="true"
                    className="
              pointer-events-none
              absolute
              left-1/2
              top-1/2
              hidden
              h-32
              w-32
              -translate-x-1/2
              -translate-y-1/2
              rounded-full
              border
              border-blue-200
              bg-blue-50/40
              lg:block
              dark:border-cyan-400/10
              dark:bg-cyan-400/[0.03]
            "
                  />

                  <div className="relative grid grid-cols-2 gap-4 sm:gap-5">
                    <RoleCard
                      icon={UserRound}
                      title="Students"
                      text="Discover & participate"
                    />

                    <RoleCard
                      icon={CalendarDays}
                      title="Organizers"
                      text="Create & manage"
                      offset
                    />

                    <RoleCard
                      icon={BarChart3}
                      title="Administrators"
                      text="Control & analyze"
                    />

                    <RoleCard
                      icon={Award}
                      title="Achievements"
                      text="Recognize success"
                      offset
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* =================================================
        FINAL CTA — CONNECTED TO WHY NEXORA
    ================================================== */}

            <div
              className="
        relative
        mt-5
        overflow-hidden
        rounded-[28px]
        border
        border-blue-200
        bg-gradient-to-r
        from-blue-50
        via-white
        to-cyan-50
        shadow-[0_20px_60px_-35px_rgba(37,99,235,0.25)]
        dark:border-white/10
        dark:from-[#0b1422]
        dark:via-[#0a1320]
        dark:to-[#07111d]
        dark:shadow-black/30
      "
            >
              {/* CTA GLOW */}

              <div
                aria-hidden="true"
                className="
          pointer-events-none
          absolute
          -right-24
          top-1/2
          h-64
          w-64
          -translate-y-1/2
          rounded-full
          bg-cyan-300/20
          blur-[100px]
          dark:bg-cyan-400/[0.08]
        "
              />

              <div
                aria-hidden="true"
                className="
          pointer-events-none
          absolute
          -left-24
          top-1/2
          h-64
          w-64
          -translate-y-1/2
          rounded-full
          bg-blue-300/20
          blur-[100px]
          dark:bg-blue-500/[0.08]
        "
              />

              <div
                className="
          relative
          z-10
          flex
          min-h-[190px]
          w-full
          flex-col
          items-center
          justify-between
          gap-6
          px-7
          py-8
          sm:px-10
          lg:min-h-[200px]
          lg:flex-row
          lg:px-14
        "
              >
                {/* CTA TEXT */}

                <div className="max-w-3xl">
                  <div
                    className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-blue-200
              bg-white/80
              px-3
              py-1.5
              text-[9px]
              font-black
              uppercase
              tracking-[0.18em]
              text-blue-600
              dark:border-cyan-400/20
              dark:bg-white/[0.04]
              dark:text-cyan-300
            "
                  >
                    <Sparkles size={12} />
                    Start your campus journey
                  </div>

                  <h2
                    className="
              mt-3
              text-2xl
              font-black
              leading-tight
              tracking-[-0.04em]
              text-slate-950
              sm:text-3xl
              lg:text-[2.25rem]
              dark:text-white
            "
                  >
                    Ready to connect with{" "}
                    <span
                      className="
                bg-gradient-to-r
                from-blue-600
                to-cyan-500
                bg-clip-text
                text-transparent
                dark:from-blue-400
                dark:to-cyan-300
              "
                    >
                      your campus?
                    </span>
                  </h2>

                  <p
                    className="
              mt-2
              max-w-2xl
              text-sm
              leading-6
              text-slate-600
              dark:text-slate-400
            "
                  >
                    Discover events, participate, achieve and stay connected
                    with everything happening across your campus.
                  </p>
                </div>

                {/* CTA BUTTONS */}

                <div
                  className="
            flex
            shrink-0
            flex-wrap
            justify-center
            gap-3
            lg:justify-end
          "
                >
                  <Link
                    to="/register"
                    className="
              group
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-blue-600
              px-5
              py-3
              text-sm
              font-black
              text-white
              shadow-lg
              shadow-blue-600/20
              transition
              duration-300
              hover:-translate-y-0.5
              hover:bg-blue-700
            "
                  >
                    Create account
                    <ArrowRight
                      size={16}
                      className="
                transition-transform
                duration-300
                group-hover:translate-x-1
              "
                    />
                  </Link>

                  <Link
                    to="/login"
                    className="
              inline-flex
              items-center
              rounded-xl
              border
              border-slate-200
              bg-white
              px-5
              py-3
              text-sm
              font-black
              text-slate-700
              shadow-sm
              transition
              duration-300
              hover:-translate-y-0.5
              hover:border-slate-300
              hover:bg-slate-50
              dark:border-white/10
              dark:bg-white/5
              dark:text-white
              dark:hover:bg-white/10
            "
                  >
                    Sign in
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================
          GLOBAL LANDING STYLES
      ====================================================== */}

      <style>
        {`
          html {
            scroll-behavior: smooth;
          }

          @media (prefers-reduced-motion: reduce) {
            html {
              scroll-behavior: auto;
            }

            *,
            *::before,
            *::after {
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: 0.01ms !important;
            }
          }
        `}
      </style>
    </div>
  );
};

/* =============================================================
   TRUST ITEM
============================================================= */

const TrustItem = ({ text }) => {
  return (
    <span className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
      <CheckCircle2 size={14} className="text-emerald-500" />
      {text}
    </span>
  );
};

/* =============================================================
   TRUST BRAND
============================================================= */

const TrustBrand = ({ icon: Icon, text }) => {
  return (
    <div className="flex items-center gap-2.5">
      <Icon size={17} className="text-blue-600 dark:text-cyan-300" />

      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
        {text}
      </span>
    </div>
  );
};

/* =============================================================
   SECTION HEADING
============================================================= */

const SectionHeading = ({ label, title, text }) => {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div
        className="
          inline-flex
          items-center
          gap-2
          text-[10px]
          font-black
          uppercase
          tracking-[0.22em]
          text-blue-600
          dark:text-cyan-300
        "
      >
        <Sparkles size={13} />
        {label}
      </div>

      <h2
        className="
          mt-4
          text-4xl
          font-black
          tracking-[-0.04em]
          text-slate-950
          sm:text-5xl
          dark:text-white
        "
      >
        {title}
      </h2>

      <p
        className="
          mt-4
          text-base
          leading-7
          text-slate-600
          dark:text-slate-400
        "
      >
        {text}
      </p>
    </div>
  );
};

/* =============================================================
   FEATURE CARD
============================================================= */

const FeatureCard = ({ icon: Icon, title, text, index }) => {
  return (
    <article
      className="
        group
        relative
        min-h-[245px]
        overflow-hidden
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-7
        shadow-[0_8px_30px_rgb(15,23,42,0.04)]
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-blue-200
        hover:shadow-[0_20px_45px_-20px_rgba(37,99,235,0.20)]
        dark:border-white/[0.08]
        dark:bg-white/[0.025]
        dark:hover:border-cyan-400/20
        dark:hover:bg-white/[0.04]
      "
    >
      <div
        className="
          absolute
          right-0
          top-0
          h-28
          w-28
          translate-x-8
          -translate-y-8
          rounded-full
          bg-blue-500/[0.05]
          blur-2xl
          transition
          duration-300
          group-hover:bg-cyan-500/[0.08]
        "
      />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div
            className="
              flex
              h-13
              w-13
              items-center
              justify-center
              rounded-xl
              bg-blue-50
              text-blue-600
              transition
              duration-300
              group-hover:scale-105
              group-hover:bg-blue-600
              group-hover:text-white
              dark:bg-cyan-400/10
              dark:text-cyan-300
              dark:group-hover:bg-cyan-400
              dark:group-hover:text-slate-950
            "
          >
            <Icon size={22} />
          </div>

          <span className="text-[10px] font-black tracking-wider text-slate-300 dark:text-slate-700">
            0{index + 1}
          </span>
        </div>

        <h3 className="mt-6 text-lg font-black tracking-tight">{title}</h3>

        <p className="mt-2.5 text-sm leading-6 text-slate-500 dark:text-slate-400">
          {text}
        </p>

        <div className="mt-5 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-blue-600 opacity-0 transition duration-300 group-hover:opacity-100 dark:text-cyan-300">
          Explore
          <ChevronRight size={12} />
        </div>
      </div>
    </article>
  );
};

/* =============================================================
   STEP CARD
============================================================= */

const StepCard = ({ number, icon: Icon, title, text }) => {
  return (
    <div className="relative z-10 px-3 text-center">
      <div
        className="
          mx-auto
          flex
          h-[72px]
          w-[72px]
          items-center
          justify-center
          rounded-2xl
          border
          border-blue-200
          bg-white
          text-blue-600
          shadow-[0_12px_35px_-15px_rgba(37,99,235,0.25)]
          dark:border-cyan-400/20
          dark:bg-[#0b1422]
          dark:text-cyan-300
        "
      >
        <Icon size={25} />
      </div>

      <p className="mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-cyan-300">
        {number}
      </p>

      <h3 className="mt-2.5 text-xl font-black tracking-tight">{title}</h3>

      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
        {text}
      </p>
    </div>
  );
};

/* =============================================================
   ROLE CARD
============================================================= */

const RoleCard = ({ icon: Icon, title, text, offset = false }) => {
  return (
    <div
      className={`
        group
        relative
        overflow-hidden
        rounded-2xl
        border
        border-slate-200
        bg-slate-50
        p-6
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-blue-200
        hover:bg-white
        hover:shadow-[0_20px_45px_-25px_rgba(37,99,235,0.25)]
        dark:border-white/10
        dark:bg-white/[0.025]
        dark:hover:border-cyan-400/20
        dark:hover:bg-white/[0.045]
        ${offset ? "mt-8" : ""}
      `}
    >
      {/* CARD GLOW */}

      <div
        className="
          pointer-events-none
          absolute
          -right-8
          -top-8
          h-20
          w-20
          rounded-full
          bg-blue-500/[0.06]
          blur-2xl
          transition
          duration-300
          group-hover:bg-cyan-500/[0.10]
        "
      />

      <div
        className="
          relative
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-xl
          bg-blue-50
          text-blue-600
          transition
          duration-300
          group-hover:scale-105
          group-hover:bg-blue-600
          group-hover:text-white
          dark:bg-cyan-400/10
          dark:text-cyan-300
          dark:group-hover:bg-cyan-400
          dark:group-hover:text-slate-950
        "
      >
        <Icon size={20} />
      </div>

      <p className="relative mt-6 text-base font-black sm:text-lg">{title}</p>

      <p className="relative mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
        {text}
      </p>
    </div>
  );
};

/* =============================================================
   PREVIEW NAV ITEM
============================================================= */

const PreviewNavItem = ({ icon: Icon, label, active = false }) => {
  return (
    <div
      className={`
        flex
        items-center
        gap-2
        rounded-lg
        px-2.5
        py-2
        text-[9px]
        font-bold
        ${
          active
            ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
            : "text-slate-500 dark:text-slate-400"
        }
      `}
    >
      <Icon size={12} />
      {label}
    </div>
  );
};

/* =============================================================
   DASHBOARD METRIC
============================================================= */

const DashboardMetric = ({ icon: Icon, label, value, trend }) => {
  return (
    <div
      className="
        rounded-xl
        border
        border-slate-200
        bg-slate-50
        p-3
        dark:border-white/10
        dark:bg-white/[0.025]
      "
    >
      <div className="flex items-center justify-between gap-2">
        <div
          className="
            flex
            h-7
            w-7
            items-center
            justify-center
            rounded-lg
            bg-blue-50
            text-blue-600
            dark:bg-cyan-400/10
            dark:text-cyan-300
          "
        >
          <Icon size={13} />
        </div>

        <span className="text-[8px] font-black text-emerald-500">{trend}</span>
      </div>

      <p className="mt-3 text-[9px] font-bold text-slate-400">{label}</p>

      <p className="mt-0.5 text-lg font-black">{value}</p>
    </div>
  );
};

/* =============================================================
   PREVIEW EVENT
============================================================= */

const PreviewEvent = ({ icon: Icon, title, subtitle, status }) => {
  return (
    <div
      className="
        flex
        min-w-0
        items-center
        gap-3
        rounded-xl
        border
        border-slate-200
        bg-slate-50
        p-2.5
        dark:border-white/10
        dark:bg-white/[0.025]
      "
    >
      <div
        className="
          flex
          h-9
          w-9
          shrink-0
          items-center
          justify-center
          rounded-lg
          bg-blue-50
          text-blue-600
          dark:bg-cyan-400/10
          dark:text-cyan-300
        "
      >
        <Icon size={15} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-black">{title}</p>

        <p className="mt-0.5 truncate text-[8px] text-slate-400">{subtitle}</p>
      </div>

      <span
        className={`
          shrink-0
          rounded-full
          px-2
          py-1
          text-[7px]
          font-black
          ${
            status === "Open"
              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300"
              : "bg-blue-50 text-blue-600 dark:bg-blue-400/10 dark:text-blue-300"
          }
        `}
      >
        {status}
      </span>
    </div>
  );
};

export default LandingPage;
