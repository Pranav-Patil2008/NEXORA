import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Sparkles,
} from "lucide-react";

import logo from "../../assets/logo.png";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const navigate = useNavigate();
  const location = useLocation();

  /* =========================================================
     LANDING PAGE SECTION NAVIGATION
  ========================================================= */

  const handleSectionNavigation = (section) => {
    if (location.pathname === "/") {
      if (section === "home") {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });

        return;
      }

      const element = document.getElementById(section);

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }

      return;
    }

    navigate(`/#${section}`);
  };

  return (
    <footer
      id="footer"
      className="
        w-full
        overflow-hidden
        border-t
        border-slate-200
        bg-white
        text-slate-900
        transition-colors
        duration-300
        dark:border-white/10
        dark:bg-slate-950
        dark:text-white
      "
    >
      {/* ========================================================
          MAIN FOOTER
      ========================================================= */}

      <div
        className="
          mx-auto
          grid
          w-full
          max-w-[1600px]
          grid-cols-1
          gap-8
          px-4
          py-8
          sm:px-6
          md:grid-cols-2
          md:gap-10
          md:px-8
          lg:grid-cols-3
          lg:gap-12
          lg:px-10
          xl:px-12
        "
      >
        {/* ======================================================
            BRAND
        ======================================================= */}

        <div className="min-w-0">
          <Link
            to="/"
            className="
              group
              inline-flex
              max-w-full
              items-center
              gap-3
              rounded-xl
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500/30
              dark:focus:ring-cyan-300/30
            "
          >
            {/* Logo */}

            <div
              className="
                relative
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                overflow-hidden
                rounded-full
                border
                border-slate-200
                bg-slate-50
                shadow-sm
                transition-transform
                duration-300
                group-hover:scale-105
                dark:border-white/15
                dark:bg-white/10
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

              <span
                className="
                  pointer-events-none
                  absolute
                  inset-0
                  bg-gradient-to-br
                  from-white/30
                  via-transparent
                  to-transparent
                "
              />
            </div>

            {/* Brand */}

            <div className="min-w-0">
              <h3
                className="
                  text-lg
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
              </h3>

              <p
                className="
                  max-w-full
                  truncate
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-blue-600
                  dark:text-cyan-300
                  sm:tracking-[0.2em]
                "
              >
                Where Campus Connects
              </p>
            </div>
          </Link>

          <p
            className="
              mt-3
              max-w-md
              text-xs
              leading-5
              text-slate-500
              dark:text-slate-400
            "
          >
            A modern campus event platform for discovering,
            joining and managing college events.
          </p>

          {/* System Status */}

          <div
            className="
              mt-4
              inline-flex
              max-w-full
              items-center
              gap-2
              rounded-full
              border
              border-emerald-200
              bg-emerald-50
              px-3
              py-1.5
              text-[11px]
              font-bold
              text-emerald-700
              dark:border-emerald-400/20
              dark:bg-emerald-400/10
              dark:text-emerald-300
            "
          >
            <CheckCircle2
              size={13}
              className="shrink-0"
            />

            <span>System online</span>
          </div>
        </div>

        {/* ======================================================
            EXPLORE
        ======================================================= */}

        <div className="min-w-0">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles
              size={15}
              className="
                shrink-0
                text-blue-600
                dark:text-cyan-300
              "
            />

            <h3
              className="
                text-[11px]
                font-black
                uppercase
                tracking-[0.16em]
                text-slate-700
                dark:text-slate-300
                sm:tracking-[0.18em]
              "
            >
              Explore
            </h3>
          </div>

          <nav
            aria-label="Footer navigation"
            className="
              grid
              grid-cols-2
              gap-x-5
              gap-y-3
              text-xs
              sm:grid-cols-1
              sm:gap-3
            "
          >
            <button
              type="button"
              onClick={() => handleSectionNavigation("home")}
              className="
                w-fit
                text-left
                font-medium
                text-slate-600
                transition-colors
                duration-200
                hover:text-blue-600
                dark:text-slate-300
                dark:hover:text-cyan-300
              "
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => handleSectionNavigation("features")}
              className="
                w-fit
                text-left
                font-medium
                text-slate-600
                transition-colors
                duration-200
                hover:text-blue-600
                dark:text-slate-300
                dark:hover:text-cyan-300
              "
            >
              Features
            </button>

            <button
              type="button"
              onClick={() =>
                handleSectionNavigation("how-it-works")
              }
              className="
                w-fit
                text-left
                font-medium
                text-slate-600
                transition-colors
                duration-200
                hover:text-blue-600
                dark:text-slate-300
                dark:hover:text-cyan-300
              "
            >
              How It Works
            </button>

            <button
              type="button"
              onClick={() =>
                handleSectionNavigation("why-nexora")
              }
              className="
                w-fit
                text-left
                font-medium
                text-slate-600
                transition-colors
                duration-200
                hover:text-blue-600
                dark:text-slate-300
                dark:hover:text-cyan-300
              "
            >
              Why NEXORA
            </button>
          </nav>
        </div>

        {/* ======================================================
            CAMPUS & CONTACT
        ======================================================= */}

        {/* ======================================================
    CAMPUS & CONTACT
======================================================= */}

<div
  className="
    min-w-0
    md:col-span-2
    lg:col-span-1
  "
>
  <div className="mb-4 flex items-center gap-2">
    <MapPin
      size={15}
      className="
        shrink-0
        text-blue-600
        dark:text-cyan-300
      "
    />

    <h3
      className="
        text-[11px]
        font-black
        uppercase
        tracking-[0.14em]
        text-slate-700
        dark:text-slate-300
      "
    >
      Campus & Contact
    </h3>
  </div>

  {/* ====================================================
      MOBILE VIEW — COMPACT
      Visible below md
  ===================================================== */}

  <div
    className="
      block
      text-xs
      leading-5
      text-slate-500
      dark:text-slate-400
      md:hidden
    "
  >
    <p>
      Government Polytechnic, Jalgaon.
      <span className="mx-1.5 text-slate-300 dark:text-slate-600">
        ·
      </span>

      Email:
      <a
        href="mailto:contact@nexora.com"
        className="
          ml-1
          break-all
          font-medium
          transition-colors
          hover:text-blue-600
          dark:hover:text-cyan-300
        "
      >
        contact@nexora.com
      </a>
    </p>

    <p className="mt-1">
      Department of Information Technology.
      <span className="mx-1.5 text-slate-300 dark:text-slate-600">
        ·
      </span>

      Phone:
      <a
        href="tel:+919876543210"
        className="
          ml-1
          whitespace-nowrap
          font-medium
          transition-colors
          hover:text-blue-600
          dark:hover:text-cyan-300
        "
      >
        +91 98765 43210
      </a>
    </p>

    {/* NEXORA CARD — MOBILE */}

    <div
      className="
        mt-5
        w-full
        rounded-xl
        border
        border-slate-200
        bg-slate-50
        p-3
        dark:border-white/10
        dark:bg-white/[0.04]
      "
    >
      <p
        className="
          text-[10px]
          font-bold
          uppercase
          tracking-[0.16em]
          text-slate-500
          dark:text-slate-500
        "
      >
        NEXORA
      </p>

      <p
        className="
          mt-1
          text-xs
          font-semibold
          text-slate-800
          dark:text-slate-200
        "
      >
        Where Campus Connects.
      </p>
    </div>
  </div>

  {/* ====================================================
      DESKTOP / TABLET VIEW
      Visible from md and above
  ===================================================== */}

  <div
    className="
      hidden
      md:block
    "
  >
    <p
      className="
        text-xs
        leading-5
        text-slate-500
        dark:text-slate-400
      "
    >
      Government Polytechnic, Jalgaon
      <br />
      Department of Information Technology
    </p>

    {/* Contact */}

    <div className="mt-4 space-y-3">
      {/* Email */}

      <div
        className="
          flex
          items-center
          gap-2
          text-xs
        "
      >
        <span
          className="
            shrink-0
            font-semibold
            text-slate-600
            dark:text-slate-300
          "
        >
          Email:
        </span>

        <a
          href="mailto:contact@nexora.com"
          className="
            min-w-0
            break-all
            text-slate-500
            transition-colors
            duration-200
            hover:text-blue-600
            dark:text-slate-400
            dark:hover:text-cyan-300
          "
        >
          contact@nexora.com
        </a>
      </div>

      {/* Phone */}

      <div
        className="
          flex
          items-center
          gap-2
          text-xs
        "
      >
        <span
          className="
            shrink-0
            font-semibold
            text-slate-600
            dark:text-slate-300
          "
        >
          Phone:
        </span>

        <a
          href="tel:+919876543210"
          className="
            text-slate-500
            transition-colors
            duration-200
            hover:text-blue-600
            dark:text-slate-400
            dark:hover:text-cyan-300
          "
        >
          +91 98765 43210
        </a>
      </div>
    </div>

    {/* NEXORA CARD — DESKTOP */}

    <div
      className="
        mt-5
        w-full
        rounded-xl
        border
        border-slate-200
        bg-slate-50
        p-3
        dark:border-white/10
        dark:bg-white/[0.04]
      "
    >
      <p
        className="
          text-[10px]
          font-bold
          uppercase
          tracking-[0.16em]
          text-slate-500
          dark:text-slate-500
        "
      >
        NEXORA
      </p>

      <p
        className="
          mt-1
          text-xs
          font-semibold
          text-slate-800
          dark:text-slate-200
        "
      >
        Where Campus Connects.
      </p>
    </div>
  </div>
</div>
      </div>

      {/* ========================================================
          COPYRIGHT & PROJECT CREDITS
      ========================================================= */}

      <div
  className="
    border-t
    border-slate-200/80
    px-5
    py-4
    dark:border-white/10
  "
>
  <div
    className="
      mx-auto
      flex
      max-w-[1600px]
      flex-col
      gap-4
      lg:flex-row
      lg:items-center
      lg:justify-between
    "
  >
    {/* =====================================================
        BRAND + COPYRIGHT
    ====================================================== */}
    <div className="text-center lg:text-left">
      <p
        className="
          text-[11px]
          font-medium
          leading-4
          text-slate-500
          dark:text-slate-400
        "
      >
        © {currentYear}{" "}
        <span className="font-bold text-slate-700 dark:text-slate-300">
          NEXORA
        </span>
      </p>

      <p
        className="
          mt-0.5
          text-[10px]
          text-slate-400
          dark:text-slate-500
        "
      >
        Built for smarter campus events.
      </p>
    </div>

    {/* =====================================================
        PROFESSIONAL CREDITS
    ====================================================== */}
    <div
      className="
        flex
        flex-wrap
        items-center
        justify-center
        gap-x-5
        gap-y-2
        text-center
        lg:justify-end
      "
    >
      {/* Developed By */}
      <div className="flex flex-col items-center lg:items-start">
        <span
          className="
            text-[9px]
            font-semibold
            uppercase
            tracking-[0.12em]
            text-slate-400
            dark:text-slate-500
          "
        >
          Developed by
        </span>

        <span
          className="
            mt-0.5
            text-[10px]
            font-semibold
            text-slate-600
            dark:text-slate-300
          "
        >
          Mr. Pranav I. Patil
        </span>
      </div>

      {/* Divider */}
      <span
        className="
          hidden
          h-7
          w-px
          bg-slate-200
          sm:block
          dark:bg-white/10
        "
      />

      {/* Guided By */}
      <div className="flex flex-col items-center lg:items-start">
        <span
          className="
            text-[9px]
            font-semibold
            uppercase
            tracking-[0.12em]
            text-slate-400
            dark:text-slate-500
          "
        >
          Guided by
        </span>

        <span
          className="
            mt-0.5
            text-[10px]
            font-semibold
            text-slate-600
            dark:text-slate-300
          "
        >
          Mr. Manoj A. Kumavat
        </span>
      </div>

      {/* Divider */}
      <span
        className="
          hidden
          h-7
          w-px
          bg-slate-200
          sm:block
          dark:bg-white/10
        "
      />

      {/* Mentored By */}
      <div className="flex flex-col items-center lg:items-start">
        <span
          className="
            text-[9px]
            font-semibold
            uppercase
            tracking-[0.12em]
            text-slate-400
            dark:text-slate-500
          "
        >
          Mentored by
        </span>

        <span
          className="
            mt-0.5
            text-[10px]
            font-semibold
            text-slate-600
            dark:text-slate-300
          "
        >
          Mrs. Smita A. Sarwade
        </span>
      </div>
    </div>

    {/* =====================================================
        EXPLORE EVENTS
    ====================================================== */}
    <Link
      to="/events"
      className="
        group
        mx-auto
        inline-flex
        shrink-0
        items-center
        gap-1.5
        rounded-lg
        border
        border-slate-200
        bg-slate-50
        px-3
        py-2
        text-[10px]
        font-semibold
        text-slate-600
        transition-all
        duration-200
        hover:border-blue-200
        hover:bg-blue-50
        hover:text-blue-600
        sm:text-[11px]
        lg:mx-0
        dark:border-white/10
        dark:bg-white/[0.03]
        dark:text-slate-400
        dark:hover:border-cyan-400/20
        dark:hover:bg-cyan-400/10
        dark:hover:text-cyan-300
      "
    >
      <span>Explore events</span>

      <ArrowUpRight
        size={13}
        strokeWidth={2}
        className="
          transition-transform
          duration-200
          group-hover:-translate-y-0.5
          group-hover:translate-x-0.5
        "
      />
    </Link>
  </div>
</div>
    </footer>
  );
};

export default Footer;