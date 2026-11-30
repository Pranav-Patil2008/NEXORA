import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "../../context";
import logo from "../../assets/logo.png";

/* =========================================================
   CONFIG
========================================================= */

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ||
  "http://localhost:8011";

const HEADER_HEIGHT = 73;

/* =========================================================
   HEADER
========================================================= */

const Header = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;

    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") return true;
    if (savedTheme === "light") return false;

    return window.matchMedia?.(
      "(prefers-color-scheme: dark)"
    ).matches ?? false;
  });

  const [publicNavOpen, setPublicNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  /* =========================================================
     PUBLIC LANDING NAVIGATION
  ========================================================== */

  const navItems = useMemo(
    () => [
      {
        label: "Home",
        section: "home",
      },
      {
        label: "Features",
        section: "features",
      },
      {
        label: "How It Works",
        section: "how-it-works",
      },
      {
        label: "Why NEXORA",
        section: "why-nexora",
      },
      {
        label: "Contact",
        section: "footer",
      },
    ],
    []
  );

  /* =========================================================
     THEME
  ========================================================== */

  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("dark", darkMode);

    localStorage.setItem(
      "theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  /* =========================================================
     CLOSE MENUS ON ROUTE CHANGE
  ========================================================== */

  useEffect(() => {
    setPublicNavOpen(false);
    setProfileOpen(false);
  }, [location.pathname, location.hash]);

  /* =========================================================
     CLOSE PROFILE DROPDOWN OUTSIDE
  ========================================================== */

  useEffect(() => {
    if (!profileOpen) return undefined;

    const handlePointerDown = (event) => {
      const target = event.target;

      if (
        target instanceof Element &&
        !target.closest("[data-profile-menu]")
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener(
      "pointerdown",
      handlePointerDown
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown
      );
    };
  }, [profileOpen]);

  /* =========================================================
     PUBLIC SECTION NAVIGATION
  ========================================================== */

  const handleSectionNavigation = (section) => {
    setPublicNavOpen(false);

    if (location.pathname !== "/") {
      navigate(`/#${section}`);
      return;
    }

    if (section === "home") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    const element = document.getElementById(section);

    if (!element) return;

    element.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  /* =========================================================
     HANDLE HASH NAVIGATION
  ========================================================== */

  useEffect(() => {
    if (
      location.pathname !== "/" ||
      !location.hash
    ) {
      return undefined;
    }

    const section = location.hash.substring(1);

    const timeout = window.setTimeout(() => {
      if (section === "home") {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });

        return;
      }

      const element =
        document.getElementById(section);

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 150);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [location.pathname, location.hash]);

  /* =========================================================
     LOGOUT
  ========================================================== */

  const handleLogout = async () => {
    setProfileOpen(false);
    setPublicNavOpen(false);

    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate("/");
    }
  };

  /* =========================================================
     USER HELPERS
  ========================================================== */

  const userInitial =
    user?.firstName?.[0]?.toUpperCase() ||
    user?.name?.[0]?.toUpperCase() ||
    "U";

  const userName =
    user?.firstName ||
    user?.name ||
    "User";

  const userRole =
    user?.role ||
    "Member";

  const profileImage = user?.photo
    ? user.photo.startsWith("http")
      ? user.photo
      : `${API_BASE_URL}${user.photo}`
    : null;

  /* =========================================================
     RENDER
  ========================================================== */

  return (
    <header
      className="
        fixed
        inset-x-0
        top-0
        z-[100]
        h-[73px]

        border-b
        border-slate-200/70

        bg-white/90
        backdrop-blur-2xl

        dark:border-white/10
        dark:bg-slate-950/90
      "
      style={{
        minHeight: `${HEADER_HEIGHT}px`,
      }}
    >
      <div
        className="
          mx-auto
          flex
          h-full
          w-full
          max-w-[1800px]
          items-center
          justify-between

          px-4

          sm:px-6
          lg:px-8
          xl:px-10
          2xl:px-12
        "
      >
        {/* ===================================================
            LEFT SIDE
        ==================================================== */}

        <div className="flex min-w-0 items-center gap-3">
          {/* ================================================
              APP SIDEBAR BUTTON
          ================================================= */}

          {user && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Open application navigation"
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl

                border
                border-slate-200

                bg-white
                text-slate-700

                shadow-sm

                transition-all
                duration-200

                hover:-translate-y-0.5
                hover:bg-slate-100

                active:translate-y-0

                dark:border-white/10
                dark:bg-slate-900
                dark:text-slate-200
                dark:hover:bg-slate-800

                lg:hidden
              "
            >
              <Menu size={20} />
            </button>
          )}

          {/* ================================================
              BRAND
          ================================================= */}

          <Link
            to={user ? "/home" : "/"}
            className="
              group
              flex
              min-w-0
              items-center
              gap-3
              rounded-xl
              outline-none
              focus-visible:ring-2
              focus-visible:ring-blue-500
              focus-visible:ring-offset-2
              dark:focus-visible:ring-offset-slate-950
            "
          >
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                overflow-hidden
                rounded-xl

                bg-white

                shadow-sm

                transition-transform
                duration-300

                group-hover:scale-105

                dark:bg-slate-900
              "
            >
              <img
                src={logo}
                alt="NEXORA"
                className="
                  h-full
                  w-full
                  object-contain
                "
              />
            </div>

            <div className="hidden min-w-0 sm:block">
              <h1
                className="
                  truncate
                  text-lg
                  font-black
                  leading-tight
                  tracking-tight

                  text-slate-900

                  dark:text-white
                "
              >
                NEX
                <span className="text-blue-600 dark:text-blue-400">
                  ORA
                </span>
              </h1>

              <p
                className="
                  truncate
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.2em]

                  text-slate-500

                  dark:text-slate-400
                "
              >
                Where Campus Connects
              </p>
            </div>
          </Link>
        </div>

        {/* ===================================================
            PUBLIC DESKTOP NAVIGATION
        ==================================================== */}

        {!user && (
          <nav
            aria-label="Main navigation"
            className="
              hidden
              items-center
              gap-1

              lg:flex
            "
          >
            {navItems.map((item) => (
              <button
                key={item.section}
                type="button"
                onClick={() =>
                  handleSectionNavigation(
                    item.section
                  )
                }
                className="
                  rounded-xl
                  px-4
                  py-2.5

                  text-sm
                  font-semibold

                  text-slate-600

                  transition-all
                  duration-200

                  hover:bg-slate-100
                  hover:text-blue-600

                  dark:text-slate-300
                  dark:hover:bg-white/5
                  dark:hover:text-white
                "
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}

        {/* ===================================================
            RIGHT SIDE
        ==================================================== */}

        <div className="flex items-center gap-2 sm:gap-3">
          {/* ================================================
              THEME
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              setDarkMode((previous) => !previous)
            }
            aria-label={
              darkMode
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl

              border
              border-slate-200

              bg-white
              text-slate-700

              shadow-sm

              transition-all
              duration-200

              hover:-translate-y-0.5
              hover:bg-slate-100

              dark:border-white/10
              dark:bg-slate-900
              dark:text-slate-200
              dark:hover:bg-slate-800
            "
          >
            {darkMode ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}
          </button>

          {/* ================================================
              AUTHENTICATED USER
          ================================================= */}

          {user && (
            <div
              className="relative"
              data-profile-menu
            >
              <button
                type="button"
                onClick={() =>
                  setProfileOpen(
                    (previous) => !previous
                  )
                }
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="
                  hidden
                  items-center
                  gap-2.5
                  rounded-xl
                  px-2
                  py-1.5

                  transition

                  hover:bg-slate-100

                  dark:hover:bg-white/5

                  md:flex
                "
              >
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={`${userName} profile`}
                    className="
                      h-9
                      w-9
                      rounded-xl
                      object-cover
                    "
                    onError={(event) => {
                      event.currentTarget.style.display =
                        "none";
                    }}
                  />
                ) : (
                  <div
                    className="
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-xl

                      bg-gradient-to-br
                      from-blue-600
                      to-violet-600

                      text-sm
                      font-black
                      text-white
                    "
                  >
                    {userInitial}
                  </div>
                )}

                <div className="hidden max-w-[130px] text-left xl:block">
                  <p
                    className="
                      truncate
                      text-sm
                      font-bold
                      text-slate-900

                      dark:text-white
                    "
                  >
                    {userName}
                  </p>

                  <p
                    className="
                      truncate
                      text-[11px]
                      capitalize
                      text-slate-500

                      dark:text-slate-400
                    "
                  >
                    {userRole}
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`
                    hidden
                    text-slate-400
                    transition-transform
                    xl:block

                    ${
                      profileOpen
                        ? "rotate-180"
                        : ""
                    }
                  `}
                />
              </button>

              {/* ==========================================
                  PROFILE DROPDOWN
              =========================================== */}

              {profileOpen && (
                <div
                  role="menu"
                  className="
                    absolute
                    right-0
                    top-[calc(100%+10px)]

                    w-60

                    overflow-hidden
                    rounded-2xl

                    border
                    border-slate-200

                    bg-white

                    p-2

                    shadow-xl
                    shadow-slate-900/10

                    dark:border-white/10
                    dark:bg-slate-900
                    dark:shadow-black/30
                  "
                >
                  <div
                    className="
                      mb-1
                      rounded-xl
                      bg-slate-50
                      px-3
                      py-3

                      dark:bg-slate-800/70
                    "
                  >
                    <p
                      className="
                        truncate
                        text-sm
                        font-bold
                        text-slate-900

                        dark:text-white
                      "
                    >
                      {userName}
                    </p>

                    <p
                      className="
                        mt-0.5
                        truncate
                        text-xs
                        capitalize
                        text-slate-500

                        dark:text-slate-400
                      "
                    >
                      {userRole}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    role="menuitem"
                    onClick={() =>
                      setProfileOpen(false)
                    }
                    className="
                      block
                      rounded-xl
                      px-3
                      py-2.5
                      text-sm
                      font-semibold

                      text-slate-700

                      hover:bg-slate-100

                      dark:text-slate-200
                      dark:hover:bg-white/5
                    "
                  >
                    View Profile
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="
                      flex
                      w-full
                      items-center
                      gap-2
                      rounded-xl
                      px-3
                      py-2.5
                      text-sm
                      font-semibold

                      text-red-600

                      hover:bg-red-50

                      dark:text-red-400
                      dark:hover:bg-red-500/10
                    "
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================================================
              DESKTOP LOGOUT
          ================================================= */}

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="
                hidden
                h-10
                items-center
                gap-2
                rounded-xl

                border
                border-red-200

                px-3

                text-sm
                font-semibold
                text-red-600

                transition

                hover:bg-red-50

                dark:border-red-500/20
                dark:text-red-400
                dark:hover:bg-red-500/10

                sm:flex
              "
            >
              <LogOut size={17} />

              <span className="hidden xl:inline">
                Logout
              </span>
            </button>
          )}

          {/* ================================================
              PUBLIC MOBILE MENU

              IMPORTANT:
              This is ONLY for landing-page navigation.
              Authenticated users use the sidebar instead.
          ================================================= */}

          {!user && (
            <button
              type="button"
              onClick={() =>
                setPublicNavOpen(
                  (previous) => !previous
                )
              }
              aria-label={
                publicNavOpen
                  ? "Close navigation"
                  : "Open navigation"
              }
              aria-expanded={publicNavOpen}
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl

                border
                border-slate-200

                bg-white
                text-slate-700

                transition

                hover:bg-slate-100

                dark:border-white/10
                dark:bg-slate-900
                dark:text-slate-200
                dark:hover:bg-slate-800

                lg:hidden
              "
            >
              {publicNavOpen ? (
                <X size={20} />
              ) : (
                <Menu size={20} />
              )}
            </button>
          )}
        </div>
      </div>

      {/* =====================================================
          PUBLIC MOBILE NAV
      ====================================================== */}

      {!user && publicNavOpen && (
        <div
          className="
            border-t
            border-slate-200

            bg-white/95
            backdrop-blur-xl

            dark:border-white/10
            dark:bg-slate-950/95

            lg:hidden
          "
        >
          <nav
            aria-label="Mobile navigation"
            className="
              mx-auto
              max-w-[1600px]
              space-y-1
              px-4
              py-4

              sm:px-6
            "
          >
            {navItems.map((item) => (
              <button
                key={item.section}
                type="button"
                onClick={() =>
                  handleSectionNavigation(
                    item.section
                  )
                }
                className="
                  block
                  w-full
                  rounded-xl

                  px-4
                  py-3

                  text-left
                  text-sm
                  font-semibold

                  text-slate-700

                  transition

                  hover:bg-slate-100
                  hover:text-blue-600

                  dark:text-slate-200
                  dark:hover:bg-white/5
                  dark:hover:text-white
                "
              >
                {item.label}
              </button>
            ))}

            <div
              className="
                mt-3
                grid
                grid-cols-2
                gap-2
                border-t
                border-slate-200
                pt-3

                dark:border-white/10
              "
            >
              <Link
                to="/login"
                onClick={() =>
                  setPublicNavOpen(false)
                }
                className="
                  rounded-xl
                  border
                  border-slate-200
                  px-4
                  py-3
                  text-center
                  text-sm
                  font-bold
                  text-slate-700

                  hover:bg-slate-100

                  dark:border-white/10
                  dark:text-slate-200
                  dark:hover:bg-white/5
                "
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={() =>
                  setPublicNavOpen(false)
                }
                className="
                  rounded-xl
                  bg-gradient-to-r
                  from-blue-600
                  to-violet-600

                  px-4
                  py-3

                  text-center
                  text-sm
                  font-bold
                  text-white

                  shadow-lg
                  shadow-blue-600/20

                  transition

                  hover:brightness-110
                "
              >
                Get Started
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;