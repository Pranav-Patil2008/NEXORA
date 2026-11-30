import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Home,
  CalendarDays,
  Image,
  Trophy,
  Award,
  Bell,
  Mail,
  FileBadge,
  Bot,
  QrCode,
  Megaphone,
  User,
  Settings,
  ServerCog,
  LogOut,
  X,
  ChevronRight,
  Workflow,
  UsersRound,
  WalletCards,
} from "lucide-react";

import { useAuth } from "../../context";

/* =========================================================
   CONFIG
========================================================= */

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ||
  "http://localhost:8011";

/* =========================================================
   SIDEBAR
========================================================= */

const Sidebar = ({ toggleSidebar }) => {
  const { logout, user } = useAuth();

  const location = useLocation();

  const role = user?.role?.toLowerCase();

  const isAdmin = role === "admin";
  const isOrganizer = role === "organizer";
  const isParticipant = role === "participant";

  /* =========================================================
     ACTIVE ROUTE
  ========================================================== */

  const isActive = (path) => {
    if (!path) return false;

    if (path === "/home") {
      return location.pathname === "/home";
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  /* =========================================================
     CLOSE MOBILE SIDEBAR
  ========================================================== */

  const handleNavigation = () => {
    /*
      Layout owns the mobile drawer.

      Calling toggleSidebar after navigation is safe because
      Layout closes it automatically on desktop as well.
    */

    if (typeof window !== "undefined") {
      if (window.innerWidth < 1024) {
        toggleSidebar?.();
      }
    }
  };

  /* =========================================================
     LOGOUT
  ========================================================== */

  const handleLogout = async () => {
    try {
      await logout?.();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      if (
        typeof window !== "undefined" &&
        window.innerWidth < 1024
      ) {
        toggleSidebar?.();
      }
    }
  };

  /* =========================================================
     NAVIGATION ITEM
  ========================================================== */

  const navClass = (path) => {
    const active = isActive(path);

    return `
      group
      relative
      mx-2
      my-1
      flex
      min-h-[48px]
      items-center
      gap-3
      rounded-xl
      px-3
      py-2.5
      text-sm
      font-semibold
      transition-all
      duration-200

      ${
        active
          ? `
            bg-violet-50
            text-violet-700
            shadow-sm
            ring-1
            ring-violet-200/70

            dark:bg-white/[0.09]
            dark:text-white
            dark:ring-white/10
          `
          : `
            text-slate-600

            hover:bg-slate-100
            hover:text-slate-950

            dark:text-slate-300
            dark:hover:bg-white/[0.06]
            dark:hover:text-white
          `
      }
    `;
  };

  /* =========================================================
     ICON
  ========================================================== */

  const renderIcon = (Icon, active) => (
    <span
      className={`
        flex
        h-9
        w-9
        shrink-0
        items-center
        justify-center
        rounded-lg
        transition-all
        duration-200

        ${
          active
            ? `
              bg-violet-100
              text-violet-600

              dark:bg-cyan-400/10
              dark:text-cyan-300
            `
            : `
              bg-slate-100
              text-slate-500

              group-hover:bg-violet-100
              group-hover:text-violet-600

              dark:bg-white/5
              dark:text-slate-400

              dark:group-hover:bg-white/10
              dark:group-hover:text-cyan-300
            `
        }
      `}
    >
      <Icon
        size={18}
        strokeWidth={2}
      />
    </span>
  );

  /* =========================================================
     ROLE LABEL
  ========================================================== */

  const roleLabel = user?.role
    ? user.role.charAt(0).toUpperCase() +
      user.role.slice(1)
    : "Member";

  /* =========================================================
     USER INFO
  ========================================================== */

  const userName =
    user?.firstName ||
    user?.name ||
    "User";

  const userInitial =
    user?.firstName?.charAt(0)?.toUpperCase() ||
    user?.name?.charAt(0)?.toUpperCase() ||
    "U";

  const profileImage = user?.photo
    ? user.photo.startsWith("http")
      ? user.photo
      : `${API_BASE_URL}${user.photo}`
    : null;

  /* =========================================================
     REUSABLE NAV ITEM
  ========================================================== */

  const NavItem = ({
    to,
    icon: Icon,
    children,
    badge,
  }) => {
    const active = isActive(to);

    return (
      <Link
        to={to}
        onClick={handleNavigation}
        className={navClass(to)}
      >
        {renderIcon(Icon, active)}

        <span className="min-w-0 flex-1 truncate">
          {children}
        </span>

        {badge && (
          <span
            className={`
              shrink-0
              rounded-full
              px-1.5
              py-0.5

              text-[8px]
              font-black
              uppercase
              tracking-wider

              ${badge.className}
            `}
          >
            {badge.label}
          </span>
        )}
      </Link>
    );
  };

  /* =========================================================
     SECTION LABEL
  ========================================================== */

  const SectionLabel = ({ children }) => (
    <div className="mb-2 mt-4 px-4 first:mt-0">
      <p
        className="
          text-[10px]
          font-black
          uppercase
          tracking-[0.2em]

          text-slate-400

          dark:text-slate-500
        "
      >
        {children}
      </p>
    </div>
  );

  /* =========================================================
     RENDER
  ========================================================== */

  return (
    <aside
      aria-label="Main navigation"
      className={`
        flex
        h-full
        w-full
        min-w-0
        flex-col

        bg-white
        text-slate-900

        dark:bg-slate-950
        dark:text-white

        lg:min-h-full
      `}
    >
      {/* =====================================================
          MOBILE SIDEBAR HEADER

          The outer drawer is controlled by Layout.
          This only provides a close button.
      ====================================================== */}

      <div
        className="
          flex
          h-[60px]
          shrink-0
          items-center
          justify-between

          border-b
          border-slate-200

          px-4

          dark:border-white/10

          lg:hidden
        "
      >
        <div className="flex items-center gap-2">
          <div
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              overflow-hidden
              rounded-lg
              bg-white
              shadow-sm

              dark:bg-slate-900
            "
          >
            <img
              src="/src/assets/logo.png"
              alt="NEXORA"
              className="
                h-full
                w-full
                object-contain
              "
            />
          </div>

          <div>
            <p
              className="
                text-sm
                font-black
                tracking-tight

                text-slate-900

                dark:text-white
              "
            >
              NEXORA
            </p>

            <p
              className="
                text-[8px]
                font-bold
                uppercase
                tracking-[0.18em]

                text-slate-400
              "
            >
              Campus Connect
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Close navigation"
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-lg

            border
            border-slate-200

            text-slate-500

            transition

            hover:bg-slate-100
            hover:text-slate-900

            dark:border-white/10
            dark:text-slate-400
            dark:hover:bg-white/5
            dark:hover:text-white
          "
        >
          <X size={18} />
        </button>
      </div>

      {/* =====================================================
          USER PROFILE
      ====================================================== */}

      {user && (
        <div className="shrink-0 px-3 pb-2 pt-3">
          <Link
            to="/profile"
            onClick={handleNavigation}
            className="
              group
              flex
              items-center
              gap-3

              rounded-2xl

              border
              border-slate-200

              bg-slate-50

              p-3

              transition-all
              duration-200

              hover:border-blue-200
              hover:bg-blue-50

              dark:border-white/10
              dark:bg-white/[0.05]

              dark:hover:border-cyan-400/20
              dark:hover:bg-white/[0.08]
            "
          >
            {/* Avatar */}

            {profileImage ? (
              <img
                src={profileImage}
                alt={`${userName} profile`}
                className="
                  h-10
                  w-10
                  shrink-0

                  rounded-xl

                  border
                  border-slate-200

                  object-cover

                  dark:border-white/20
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
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center

                  rounded-xl

                  bg-gradient-to-br
                  from-blue-600
                  via-blue-500
                  to-violet-600

                  text-sm
                  font-black
                  text-white

                  shadow-lg
                  shadow-blue-500/20
                "
              >
                {userInitial}
              </div>
            )}

            {/* User information */}

            <div className="min-w-0 flex-1">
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
                  font-medium
                  capitalize

                  text-slate-500

                  dark:text-slate-400
                "
              >
                {roleLabel}
              </p>
            </div>

            <ChevronRight
              size={16}
              className="
                shrink-0

                text-slate-400

                transition

                group-hover:translate-x-0.5
                group-hover:text-blue-600

                dark:text-slate-500
                dark:group-hover:text-cyan-300
              "
            />
          </Link>
        </div>
      )}

      {/* =====================================================
          NAVIGATION

          IMPORTANT:
          QuestHUD removed from here.
          Layout owns the global QuestHUD.
      ====================================================== */}

      <div
        className="
          min-h-0
          flex-1

          overflow-y-auto
          overflow-x-hidden

          overscroll-contain

          py-3

          scrollbar-thin
          scrollbar-track-transparent
          scrollbar-thumb-slate-300

          dark:scrollbar-thumb-slate-700
        "
      >
        {/* ===================================================
            MAIN
        ==================================================== */}

        <SectionLabel>
          Main
        </SectionLabel>

        {/* AI */}

        {[
          "admin",
          "organizer",
          "participant",
        ].includes(role) && (
          <NavItem
            to="/smart"
            icon={Bot}
            badge={{
              label: "AI",
              className:
                "border border-violet-200 bg-violet-50 text-violet-600 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300",
            }}
          >
            Smart Hub AI Assistant
          </NavItem>
        )}

        {/* Quest Hub — participant experience only.
            Admin and organizer manage operations; they do not see
            participant gamification surfaces. */}

        {isParticipant && (
          <NavItem
            to="/quest"
            icon={Trophy}
            badge={{
              label: "XP",
              className:
                "bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300",
            }}
          >
            Quest Hub
          </NavItem>
        )}

        {/* =================================================
            ADMIN
        ================================================== */}

        {isAdmin && (
          <>
            <SectionLabel>
              Administration
            </SectionLabel>

            <NavItem
              to="/admindashboard"
              icon={LayoutDashboard}
            >
              Admin Dashboard
            </NavItem>



            <NavItem
              to="/admin/achievements"
              icon={Award}
              badge={{
                label: "MANAGE",
                className:
                  "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
              }}
            >
              Achievement Operations
            </NavItem>

            <NavItem
              to="/events"
              icon={CalendarDays}
            >
              Events
            </NavItem>

            <NavItem
              to="/announcements"
              icon={Megaphone}
            >
              Announcements
            </NavItem>

            <NavItem
              to="/invitations"
              icon={Mail}
            >
              Invitations
            </NavItem>

            <NavItem
              to="/gallery"
              icon={Image}
            >
              Gallery
            </NavItem>

            <NavItem
              to="/analytics"
              icon={LayoutDashboard}
            >
              Analytics
            </NavItem>

            <NavItem
              to="/notifications"
              icon={Bell}
            >
              Notifications
            </NavItem>
          </>
        )}

        {/* =================================================
            ORGANIZER
        ================================================== */}

        {isOrganizer && (
          <>
            <SectionLabel>
              Organizer
            </SectionLabel>

            <NavItem
              to="/organizerdashboard"
              icon={LayoutDashboard}
            >
              Organizer Dashboard
            </NavItem>

            <NavItem
              to="/events"
              icon={CalendarDays}
            >
              Events
            </NavItem>

            <NavItem
              to="/attendance"
              icon={QrCode}
            >
              QR Attendance
            </NavItem>

            <NavItem
              to="/announcements"
              icon={Megaphone}
            >
              Announcements
            </NavItem>

            <NavItem
              to="/invitations"
              icon={Mail}
            >
              Invitations
            </NavItem>

            <NavItem
              to="/gallery"
              icon={Image}
            >
              Gallery
            </NavItem>

            <NavItem
              to="/notifications"
              icon={Bell}
            >
              Notifications
            </NavItem>
          </>
        )}



        {/* =================================================
            PARTICIPANT
        ================================================== */}

        {isParticipant && (
          <>
            <SectionLabel>
              Campus
            </SectionLabel>

            <NavItem
              to="/home"
              icon={Home}
            >
              Home
            </NavItem>

            <NavItem
              to="/events"
              icon={CalendarDays}
            >
              Events
            </NavItem>

            <NavItem
              to="/leaderboard"
              icon={Trophy}
            >
              Leaderboard
            </NavItem>

            <NavItem
              to="/achievements"
              icon={Award}
            >
              Achievements
            </NavItem>

            <NavItem
              to="/notifications"
              icon={Bell}
            >
              Notifications
            </NavItem>

            <NavItem
              to="/gallery"
              icon={Image}
            >
              Gallery
            </NavItem>

            <NavItem
              to="/certificates"
              icon={FileBadge}
            >
              Certificates
            </NavItem>


            <NavItem
              to="/announcements"
              icon={Megaphone}
            >
              Announcements
            </NavItem>
          </>
        )}

        {/* =================================================
            ACCOUNT
        ================================================== */}

        <SectionLabel>
          Account
        </SectionLabel>

        <NavItem
          to="/profile"
          icon={User}
        >
          Profile
        </NavItem>

        <NavItem
          to="/settings"
          icon={Settings}
        >
          Settings
        </NavItem>

        {isAdmin && (
          <NavItem
            to="/system-settings"
            icon={ServerCog}
          >
            System Settings
          </NavItem>
        )}
      </div>

      {/* =====================================================
          LOGOUT
      ====================================================== */}

      <div
        className="
          shrink-0

          border-t
          border-slate-200

          bg-slate-50

          p-3

          dark:border-white/10
          dark:bg-white/[0.02]
        "
      >
        <button
          type="button"
          onClick={handleLogout}
          className="
            group
            flex
            w-full
            items-center
            gap-3

            rounded-xl

            border
            border-rose-200

            bg-rose-50

            px-3
            py-2.5

            text-sm
            font-semibold
            text-rose-600

            transition-all
            duration-200

            hover:border-rose-300
            hover:bg-rose-100
            hover:text-rose-700

            focus:outline-none
            focus:ring-2
            focus:ring-rose-500/30

            dark:border-rose-400/10
            dark:bg-rose-500/5
            dark:text-rose-200

            dark:hover:border-rose-400/20
            dark:hover:bg-rose-500/10
            dark:hover:text-white
          "
        >
          <span
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center

              rounded-lg

              bg-rose-100
              text-rose-500

              transition

              group-hover:bg-rose-200

              dark:bg-rose-500/10
              dark:text-rose-300

              dark:group-hover:bg-rose-500/20
            "
          >
            <LogOut size={18} />
          </span>

          <span className="flex-1 text-left">
            Sign out
          </span>

          <ChevronRight
            size={16}
            className="
              text-rose-400/60

              transition

              group-hover:translate-x-0.5
              group-hover:text-rose-500

              dark:text-rose-300/50
              dark:group-hover:text-rose-200
            "
          />
        </button>
      </div>

      {/* =====================================================
          BOTTOM ACCENT
      ====================================================== */}

      <div
        className="
          h-1
          shrink-0

          bg-gradient-to-r
          from-blue-500
          via-cyan-400
          to-violet-500

          opacity-80
        "
      />
    </aside>
  );
};

export default Sidebar;