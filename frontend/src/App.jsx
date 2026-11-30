import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
} from "react-router-dom";

import { Layout, PublicLayout } from "./components/layout";
import { ProtectedRoute, RoleRoute } from "./components/auth";

import { lazy, Suspense } from "react";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const HomePage = lazy(() => import("./pages/HomePage"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage"));
const OrganizerDashboardPage = lazy(() => import("./pages/OrganizerDashboardPage"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const EventDetailPage = lazy(() => import("./pages/EventDetailPage"));
const CreateEventPage = lazy(() => import("./pages/CreateEventPage"));
const EditEventPage = lazy(() => import("./pages/EditEventPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const AnnouncementsPage = lazy(() => import("./pages/AnnouncementsPage"));
const CreateAnnouncementPage = lazy(() => import("./pages/CreateAnnouncementPage"));
const EditAnnouncementPage = lazy(() => import("./pages/EditAnnouncementPage"));
const LeaderboardPage = lazy(() => import("./pages/LeaderboardPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const SystemSettingsPage = lazy(() => import("./pages/SystemSettingsPage"));
const AchievementsPage = lazy(() => import("./pages/AchievementsPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const CertificatesPage = lazy(() => import("./pages/CertificatesPage"));
const VerifyCertificatePage = lazy(() => import("./pages/VerifyCertificatePage"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const CertificateViewPage = lazy(() => import("./pages/CertificateViewPage"));
const AttendancePage = lazy(() => import("./pages/AttendancePage"));
const InvitationsPage = lazy(() => import("./pages/InvitationsPage"));
const ExternalInvitationPage = lazy(() => import("./pages/ExternalInvitationPage"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const SmartHubPage = lazy(() => import("./pages/SmartHubPage"));
const AdminOperationsPage = lazy(() => import("./pages/AdminOperationsPage"));
const AdminAchievementsPage = lazy(() => import("./pages/AdminAchievementsPage"));
const TeamsPage = lazy(() => import("./pages/TeamsPage"));
const WalletPage = lazy(() => import("./pages/WalletPage"));
const GamificationPage = lazy(() => import("./pages/GamificationPage"));

/* =========================================================
   404 PAGE
========================================================= */

const PageNotFound = () => (
  <div className="nx-auth-shell">
    <div className="nx-auth-card text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-3xl">
        🧭
      </div>

      <p className="mt-5 text-xs font-black uppercase tracking-[.2em] text-indigo-600">
        404 · Lost on campus
      </p>

      <h1 className="mt-2 text-3xl font-black text-slate-900">
        Page not found
      </h1>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        The page you're looking for doesn't exist or has moved.
      </p>

      <Link
        to="/home"
        className="nx-btn-primary mt-6 w-full"
      >
        Back to NEXORA
      </Link>
    </div>
  </div>
);

/* =========================================================
   APP ROUTER
========================================================= */

const App = () => (
  <Router>
    <Suspense
      fallback={
        <div
          role="status"
          className="grid min-h-screen place-items-center bg-slate-50 text-sm font-semibold text-slate-600 dark:bg-slate-950 dark:text-slate-300"
        >
          Loading NEXORA…
        </div>
      }
    >
    <Routes>

      {/* =====================================================
          PUBLIC ROUTES
      ====================================================== */}

      <Route element={<PublicLayout />}>
        <Route
          path="/"
          element={<LandingPage />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password/:token"
          element={<ResetPasswordPage />}
        />

        <Route
          path="/certificates/verify/:certificateId"
          element={<VerifyCertificatePage />}
        />

        <Route
          path="/invitations/respond/:token"
          element={<ExternalInvitationPage />}
        />
      </Route>

      {/* =====================================================
          PROTECTED APPLICATION
      ====================================================== */}

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>

          {/* =================================================
              COMMON AUTHENTICATED ROUTES
          ================================================== */}

          <Route
            path="/home"
            element={<HomePage />}
          />

          <Route
            path="/profile"
            element={<ProfilePage />}
          />

          <Route
            path="/settings"
            element={<SettingsPage />}
          />

          <Route path="/smart" element={<SmartHubPage />} />
<Route
            path="/attendance"
            element={<AttendancePage />}
          />

          <Route
            path="/teams"
            element={<TeamsPage />}
          />

          <Route
            path="/wallet"
            element={<WalletPage />}
          />

          {/* =================================================
              EVENTS
          ================================================== */}

          <Route
            path="/events"
            element={<EventsPage />}
          />

          <Route
            path="/events/:eventId"
            element={<EventDetailPage />}
          />

          {/* =================================================
              ANNOUNCEMENTS
          ================================================== */}

          <Route
            path="/announcements"
            element={<AnnouncementsPage />}
          />

          {/* =================================================
              LEADERBOARD
          ================================================== */}

          <Route
            path="/leaderboard"
            element={<LeaderboardPage />}
          />

          <Route
            path="/leaderboard/:eventId"
            element={<LeaderboardPage />}
          />

          {/* =================================================
              ACHIEVEMENTS
          ================================================== */}

          <Route
            path="/achievements"
            element={<AchievementsPage />}
          />

          <Route
            element={
              <RoleRoute
                allowedRoles={["participant"]}
              />
            }
          >
            <Route
              path="/quest"
              element={<GamificationPage />}
            />
          </Route>

          {/* =================================================
              NOTIFICATIONS
          ================================================== */}

          <Route
            path="/notifications"
            element={<NotificationsPage />}
          />

          <Route
            path="/invitations"
            element={<InvitationsPage />}
          />

          <Route
            path="/gallery"
            element={<GalleryPage />}
          />

          {/* =================================================
              CERTIFICATES
          ================================================== */}

          <Route
            path="/certificates"
            element={<CertificatesPage />}
          />

          <Route
            path="/certificates/view/:certificateId"
            element={<CertificateViewPage />}
          />

          {/* =================================================
              ANALYTICS
          ================================================== */}

          <Route
            element={
              <RoleRoute
                allowedRoles={["admin", "organizer"]}
              />
            }
          >
            <Route
              path="/analytics"
              element={<AnalyticsPage />}
            />
          </Route>

          {/* =================================================
              ADMIN + ORGANIZER
          ================================================== */}

          <Route
            element={
              <RoleRoute
                allowedRoles={["admin", "organizer"]}
              />
            }
          >
            <Route
              path="/events/create"
              element={<CreateEventPage />}
            />

            <Route
              path="/events/:eventId/edit"
              element={<EditEventPage />}
            />

            <Route
              path="/announcements/create"
              element={<CreateAnnouncementPage />}
            />

            <Route
              path="/announcements/edit/:id"
              element={<EditAnnouncementPage />}
            />

            <Route
              path="/organizerdashboard"
              element={<OrganizerDashboardPage />}
            />

            <Route
              path="/operations"
              element={<AdminOperationsPage />}
            />
          </Route>

          {/* =================================================
              ADMIN ONLY
          ================================================== */}

          <Route
            element={
              <RoleRoute
                allowedRoles={["admin"]}
              />
            }
          >
            <Route
              path="/admin/achievements"
              element={<AdminAchievementsPage />}
            />

            <Route
              path="/admindashboard"
              element={<AdminDashboardPage />}
            />

            <Route
              path="/system-settings"
              element={<SystemSettingsPage />}
            />
          </Route>

        </Route>
      </Route>

      {/* =====================================================
          FALLBACK
      ====================================================== */}

      <Route
        path="*"
        element={<PageNotFound />}
      />

    </Routes>
    </Suspense>
  </Router>
);

export default App;