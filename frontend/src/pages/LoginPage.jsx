import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";

import { LoginForm } from "../components/auth";
import logo from "../assets/logo.png";

const LoginPage = () => {
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    navigate("/home");
  };

  return (
    <div
      className="
        relative
        min-h-screen
        w-full
        overflow-hidden

        bg-slate-100
        text-slate-900

        transition-colors
        duration-500

        dark:bg-slate-950
        dark:text-white
      "
    >
      {/* =====================================================
          AMBIENT BACKGROUND
      ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          -left-40
          -top-40
          h-[520px]
          w-[520px]
          rounded-full

          bg-blue-400/20

          blur-[120px]

          dark:bg-blue-600/20
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -bottom-40
          -right-40
          h-[520px]
          w-[520px]
          rounded-full

          bg-cyan-300/25

          blur-[120px]

          dark:bg-cyan-500/15
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2

          h-[420px]
          w-[420px]

          -translate-x-1/2
          -translate-y-1/2

          rounded-full

          bg-blue-300/10

          blur-[120px]

          dark:bg-blue-500/10
        "
      />

      {/* =====================================================
          DECORATIVE LIGHTS
      ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          left-[12%]
          top-[25%]

          h-2
          w-2

          rounded-full

          bg-blue-500

          shadow-[0_0_20px_rgba(59,130,246,0.8)]

          dark:bg-cyan-300
          dark:shadow-[0_0_20px_rgba(103,232,249,0.8)]

          animate-pulse
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          bottom-[25%]
          right-[12%]

          h-2
          w-2

          rounded-full

          bg-cyan-500

          shadow-[0_0_20px_rgba(6,182,212,0.7)]

          dark:bg-cyan-300
          dark:shadow-[0_0_20px_rgba(103,232,249,0.8)]

          animate-pulse
        "
      />

      {/* =====================================================
          MAIN
      ====================================================== */}

      <main
        className="
          relative
          z-10

          flex
          min-h-screen
          w-full
          items-center
          justify-center

          px-5
          py-10

          sm:px-8
          sm:py-12

          lg:px-12
          lg:py-16
        "
      >
        <div
          className="
            grid
            w-full
            max-w-[1180px]

            items-center

            gap-12

            lg:grid-cols-[1.1fr_0.9fr]
            lg:gap-20
          "
        >
          {/* =================================================
              LEFT SIDE
          ================================================== */}

          <section
            className="
              hidden
              lg:block
            "
          >
            <div
              className="
                animate-[fadeInUp_0.7s_ease-out]
              "
            >
              {/* =================================================
                  BRAND
              ================================================== */}

              <div
                className="
                  mb-8
                  flex
                  items-center
                  gap-4
                "
              >
                <div
                  className="
                    relative
                    flex
                    h-14
                    w-14
                    shrink-0
                    items-center
                    justify-center
                    overflow-hidden
                  rounded-full

                    border
                    border-blue-200

                    bg-white/80

                    shadow-xl
                    shadow-blue-900/10

                    backdrop-blur-xl

                    dark:border-white/15
                    dark:bg-white/10
                    dark:shadow-blue-950/40
                  "
                >
                  <img
                    src={logo}
                    alt="NEXORA"
                    className="
                      h-full
                      w-full
                      object-cover
                    "
                  />

                  <div
                    className="
                      pointer-events-none
                      absolute
                      inset-0

                      bg-gradient-to-br
                      from-white/50
                      via-transparent
                      to-transparent

                      dark:from-white/20
                    "
                  />
                </div>

                <div>
                  <h1
                    className="
                      text-2xl
                      font-black
                      tracking-tight

                      text-slate-900

                      dark:text-white
                    "
                  >
                    NEX
                    <span
                      className="
                        text-blue-600

                        dark:text-cyan-300
                      "
                    >
                      ORA
                    </span>
                  </h1>

                  <p
                    className="
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.25em]

                      text-blue-600

                      dark:text-cyan-300
                    "
                  >
                    College Events
                  </p>
                </div>
              </div>

              {/* =================================================
                  BADGE
              ================================================== */}

              <div
                className="
                  mb-6
                  inline-flex
                  items-center
                  gap-2

                  rounded-full

                  border
                  border-blue-200

                  bg-blue-50

                  px-3.5
                  py-2

                  text-[10px]
                  font-black
                  uppercase
                  tracking-[0.16em]

                  text-blue-700

                  shadow-sm

                  backdrop-blur-xl

                  dark:border-cyan-400/20
                  dark:bg-cyan-400/10
                  dark:text-cyan-200
                "
              >
                <Sparkles size={13} />

                Smart Campus Platform
              </div>

              {/* =================================================
                  HEADING
              ================================================== */}

              <h2
                className="
                  max-w-2xl

                  text-5xl
                  font-black
                  leading-[1.02]
                  tracking-[-0.04em]

                  text-slate-950

                  xl:text-6xl

                  dark:text-white
                "
              >
                Where your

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
                  campus connects.
                </span>
              </h2>

              {/* =================================================
                  DESCRIPTION
              ================================================== */}

              <p
                className="
                  mt-6
                  max-w-xl

                  text-base
                  leading-7

                  text-slate-600

                  dark:text-slate-300
                "
              >
                Discover campus events, register,
                participate, compete, earn achievements
                and stay connected with everything
                happening around you.
              </p>

              {/* =================================================
                  FEATURES
              ================================================== */}

              <div
                className="
                  mt-9
                  grid
                  max-w-xl
                  grid-cols-2
                  gap-3

                  xl:grid-cols-4
                "
              >
                <Feature
                  icon={CalendarDays}
                  title="Events"
                  text="Discover"
                />

                <Feature
                  icon={Users}
                  title="Community"
                  text="Connect"
                />

                <Feature
                  icon={Trophy}
                  title="Leaderboard"
                  text="Compete"
                />

                <Feature
                  icon={Award}
                  title="Achievements"
                  text="Earn"
                />
              </div>

              {/* =================================================
                  STATUS
              ================================================== */}

              <div
                className="
                  mt-8
                  flex
                  items-center
                  gap-2

                  text-xs
                  font-semibold

                  text-slate-600

                  dark:text-slate-300
                "
              >
                <span
                  className="
                    flex
                    h-6
                    w-6
                    items-center
                    justify-center
                    rounded-full

                    bg-emerald-100
                    text-emerald-600

                    dark:bg-emerald-400/10
                    dark:text-emerald-300
                  "
                >
                  <CheckCircle2 size={14} />
                </span>

                NEXORA platform online
              </div>
            </div>
          </section>

          {/* =================================================
              RIGHT SIDE — LOGIN
          ================================================== */}

          <section
            className="
              w-full
              max-w-[450px]

              justify-self-center

              lg:justify-self-end

              animate-[fadeInUp_0.8s_ease-out]
            "
          >
            {/* =================================================
                MOBILE BRAND
            ================================================== */}

            <div
              className="
                mb-8
                flex
                flex-col
                items-center
                text-center

                lg:hidden
              "
            >
              <div
                className="
                  relative
                  mb-4
                  flex
                  h-16
                  w-16
                  items-center
                  justify-center
                  overflow-hidden
                  rounded-2xl

                  border
                  border-blue-200

                  bg-white/80

                  shadow-xl
                  shadow-blue-900/10

                  dark:border-white/15
                  dark:bg-white/10
                  dark:shadow-black/30
                "
              >
                <img
                  src={logo}
                  alt="NEXORA"
                  className="
                    h-full
                    w-full
                    object-cover
                  "
                />

                <div
                  className="
                    pointer-events-none
                    absolute
                    inset-0

                    bg-gradient-to-br
                    from-white/50
                    via-transparent
                    to-transparent

                    dark:from-white/20
                  "
                />
              </div>

              <h1
                className="
                  text-3xl
                  font-black
                  tracking-tight

                  text-slate-950

                  dark:text-white
                "
              >
                NEX
                <span
                  className="
                    text-blue-600

                    dark:text-cyan-300
                  "
                >
                  ORA
                </span>
              </h1>

              <p
                className="
                  mt-1
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.25em]

                  text-blue-600

                  dark:text-cyan-300
                "
              >
                Where Campus Connects
              </p>
            </div>

            {/* =================================================
                LOGIN HEADER
            ================================================== */}

            <div
              className="
                mb-8
                animate-[fadeInUp_0.9s_ease-out]
              "
            >
              <div
                className="
                  mb-5
                  inline-flex
                  items-center
                  gap-2

                  text-xs
                  font-bold

                  text-blue-600

                  dark:text-cyan-300
                "
              >
                <span
                  className="
                    h-2
                    w-2
                    rounded-full

                    bg-blue-500

                    shadow-[0_0_12px_rgba(59,130,246,0.6)]

                    dark:bg-cyan-300
                    dark:shadow-[0_0_12px_rgba(103,232,249,0.8)]

                    animate-pulse
                  "
                />

                Welcome back
              </div>

              <h2
                className="
                  text-4xl
                  font-black
                  tracking-tight

                  text-slate-950

                  dark:text-white
                "
              >
                Sign in
              </h2>

              <p
                className="
                  mt-3
                  text-sm
                  leading-6

                  text-slate-600

                  dark:text-slate-300
                "
              >
                Sign in to continue your campus
                journey with NEXORA.
              </p>
            </div>

            {/* =================================================
                LOGIN FORM
            ================================================== */}

            <div
              className="
                relative

                rounded-3xl

                border
                border-blue-200/70

                bg-white/75

                p-6

                shadow-2xl
                shadow-blue-900/10

                backdrop-blur-2xl

                transition-all
                duration-300

                hover:border-blue-300
                hover:shadow-blue-900/15

                sm:p-8

                dark:border-cyan-400/15
                dark:bg-slate-900/75
                dark:shadow-black/40

                dark:hover:border-cyan-400/25
                dark:hover:bg-slate-900/85
              "
            >
              {/* TOP ACCENT */}

              <div
                className="
                  pointer-events-none
                  absolute
                  left-8
                  right-8
                  top-0
                  h-px

                  bg-gradient-to-r
                  from-transparent
                  via-blue-500/70
                  to-transparent

                  dark:via-cyan-400/80
                "
              />

              {/* GLOW */}

              <div
                className="
                  pointer-events-none
                  absolute
                  -right-20
                  -top-20

                  h-40
                  w-40

                  rounded-full

                  bg-blue-400/10

                  blur-3xl

                  dark:bg-cyan-400/10
                "
              />

              <div className="relative z-10">
                <LoginForm
                  onSuccess={handleLoginSuccess}
                />
              </div>
            </div>

            {/* =================================================
                SECURITY
            ================================================== */}

            <div
              className="
                mt-5
                flex
                items-center
                justify-center
                gap-2

                text-[11px]
                font-medium

                text-slate-600

                dark:text-slate-300
              "
            >
              <CheckCircle2
                size={13}
                className="
                  text-emerald-500

                  dark:text-emerald-400
                "
              />

              Secure and protected campus account

              <ArrowRight
                size={12}
                className="
                  text-slate-400

                  dark:text-slate-500
                "
              />
            </div>
          </section>
        </div>
      </main>

      {/* =====================================================
          BOTTOM BRAND
      ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          bottom-5
          left-1/2
          z-20

          hidden
          -translate-x-1/2

          text-[9px]
          font-bold
          uppercase
          tracking-[0.3em]

          text-slate-500

          lg:block

          dark:text-slate-400
        "
      >
        NEXORA · Where Campus Connects
      </div>

      {/* =====================================================
          ANIMATION
      ====================================================== */}

      <style>
        {`
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(18px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </div>
  );
};

/* =============================================================
   FEATURE CARD
============================================================= */

const Feature = ({
  icon: Icon,
  title,
  text,
}) => {
  return (
    <div
      className="
        group
        rounded-2xl

        border
        border-slate-200

        bg-white/60

        p-3

        shadow-sm

        backdrop-blur-xl

        transition-all
        duration-300

        hover:-translate-y-1
        hover:border-blue-300
        hover:bg-white/80
        hover:shadow-lg
        hover:shadow-blue-500/10

        dark:border-white/10
        dark:bg-white/[0.04]
        dark:hover:border-cyan-400/20
        dark:hover:bg-white/[0.07]
        dark:hover:shadow-cyan-500/5
      "
    >
      <div
        className="
          mb-2
          flex
          h-8
          w-8
          items-center
          justify-center
          rounded-lg

          bg-blue-100

          text-blue-600

          transition-all
          duration-300

          group-hover:scale-110
          group-hover:rotate-3

          dark:bg-cyan-400/10
          dark:text-cyan-300
        "
      >
        <Icon size={15} />
      </div>

      <p
        className="
          text-xs
          font-black

          text-slate-900

          dark:text-white
        "
      >
        {title}
      </p>

      <p
        className="
          mt-0.5
          text-[10px]

          text-slate-600

          dark:text-slate-300
        "
      >
        {text}
      </p>
    </div>
  );
};

export default LoginPage;