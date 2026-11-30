import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { RealtimeAnnouncements } from "../announcements";
import { QuestHUD } from "../gamification";
/* =========================================================
   APP SHELL CONFIG
========================================================= */

const HEADER_HEIGHT = 73;
const DESKTOP_BREAKPOINT = 1024;

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  /* =========================================================
     SIDEBAR
  ========================================================= */

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((previous) => !previous);
  }, []);

  /* =========================================================
     HEADER SCROLL EFFECT
  ========================================================= */

  useEffect(() => {
    let frameId = null;

    const handleScroll = () => {
      if (frameId !== null) return;

      frameId = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        frameId = null;
      });
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  /* =========================================================
     RESPONSIVE SIDEBAR
  ========================================================= */

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= DESKTOP_BREAKPOINT) {
        setSidebarOpen(false);
      }
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  /* =========================================================
     MOBILE BODY SCROLL LOCK
  ========================================================= */

  useEffect(() => {
    const isMobile = window.innerWidth < DESKTOP_BREAKPOINT;

    if (!sidebarOpen || !isMobile) {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";

      return undefined;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [sidebarOpen]);

  /* =========================================================
     ESCAPE KEY
  ========================================================= */

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeSidebar();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen, closeSidebar]);

  /* =========================================================
     APP SHELL
  ========================================================= */

  return (
    <div
      className="
        min-h-screen
        w-full
        bg-slate-50
        text-slate-900
        antialiased

        transition-colors
        duration-300

        dark:bg-slate-950
        dark:text-slate-100
      "
    >
      {/* =====================================================
          ACCESSIBILITY
      ====================================================== */}

      <a href="#main-content" className="nx-skip-link">
        Skip to content
      </a>

      {/* =====================================================
          FIXED APPLICATION HEADER
      ====================================================== */}

      <header
        className={`
          fixed
          inset-x-0
          top-0
          z-[100]
          h-[73px]

          border-b
          border-slate-200/70
          bg-white/85
          backdrop-blur-2xl

          transition-all
          duration-300

          dark:border-white/10
          dark:bg-slate-950/85

          ${
            scrolled
              ? `
                shadow-[0_12px_40px_rgba(15,23,42,0.08)]
                dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)]
              `
              : ""
          }
        `}
      >
        <Header toggleSidebar={toggleSidebar} />
      </header>

      {/* =====================================================
          APPLICATION BODY
      ====================================================== */}

      <div className="min-h-screen pt-[73px]">
        {/* ===================================================
            MOBILE ANNOUNCEMENTS
        ==================================================== */}

        <div
          className="
            relative
            z-40
            block
            lg:hidden
          "
        >
          <RealtimeAnnouncements />
        </div>

        {/* ===================================================
            DESKTOP APP GRID
        ==================================================== */}

        <div
          className="
            grid
            min-h-[calc(100vh-73px)]

            lg:grid-cols-[290px_minmax(0,1fr)]
          "
        >
          {/* =================================================
              DESKTOP SIDEBAR
          ================================================== */}

          <aside
            aria-label="Application navigation"
            className="
              relative
              hidden
              lg:block

              border-r
              border-slate-200/70

              dark:border-white/10
            "
          >
            <div
              className="
                sticky
                top-[73px]

                h-[calc(100vh-73px)]

                overflow-y-auto
                overflow-x-hidden

                overscroll-contain

                scrollbar-thin
              "
            >
              <Sidebar toggleSidebar={toggleSidebar} />
            </div>
          </aside>

          {/* =================================================
              MAIN APPLICATION COLUMN
          ================================================== */}

          <div
            className="
              flex
              min-w-0
              min-h-[calc(100vh-73px)]
              flex-col

              overflow-x-hidden
            "
          >
            {/* ===============================================
                DESKTOP ANNOUNCEMENTS
            ================================================ */}

            <div
              className="
                relative
                z-30
                hidden
                lg:block
              "
            >
              <RealtimeAnnouncements />
            </div>

            {/* ===============================================
                CONTENT CONTAINER
            ================================================ */}

            <div
              className="
                flex
                min-w-0
                flex-1
                flex-col
              "
            >


              {/* =============================================
                  MAIN CONTENT
              ============================================== */}

              <main
                id="main-content"
                role="main"
                tabIndex="-1"
                className="
                  min-w-0
                  flex-1
                  overflow-x-hidden

                  focus:outline-none
                "
              >
                <div
                  className="
                    mx-auto
                    w-full
                    max-w-[1700px]

                    px-4
                    py-5

                    sm:px-6
                    sm:py-6

                    md:px-8
                    md:py-8

                    lg:px-10
                    lg:py-8

                    xl:px-12

                    2xl:px-14
                  "
                >
                  {children ?? <Outlet />}
                </div>
              </main>
            </div>

            {/* ===============================================
                FOOTER
            ============================================== */}

            <Footer />
          </div>
        </div>
      </div>

      {/* =====================================================
          MOBILE SIDEBAR
      ====================================================== */}

      <div
        className={`
          fixed
          inset-0
          z-[200]

          lg:hidden

          ${
            sidebarOpen
              ? "pointer-events-auto"
              : "pointer-events-none"
          }
        `}
        aria-hidden={!sidebarOpen}
      >
        {/* ===============================================
            BACKDROP
        ============================================== */}

        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeSidebar}
          className={`
            absolute
            inset-0
            h-full
            w-full

            bg-slate-950/45
            backdrop-blur-[2px]

            transition-opacity
            duration-300

            ${
              sidebarOpen
                ? "opacity-100"
                : "opacity-0"
            }
          `}
        />

        {/* ===============================================
            DRAWER
        ============================================== */}

        <div
          className={`
            absolute
            inset-y-0
            left-0

            w-[min(88vw,320px)]

            overflow-y-auto

            bg-white
            shadow-2xl

            transition-transform
            duration-300
            ease-out

            dark:bg-slate-950

            ${
              sidebarOpen
                ? "translate-x-0"
                : "-translate-x-full"
            }
          `}
        >
          <Sidebar toggleSidebar={toggleSidebar} />
        </div>
      </div>
    </div>
  );
};

export default Layout;