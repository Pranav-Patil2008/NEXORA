import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context";

const RoleRoute = ({ allowedRoles = [] }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="nx-page grid min-h-[60vh] place-items-center p-8">
        <div
          className="nx-card flex items-center gap-4 px-6 py-5"
          role="status"
          aria-live="polite"
        >
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
          <span className="text-sm font-bold text-slate-600">
            Checking your access…
          </span>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    const fallback =
      user.role === "admin"
        ? "/admindashboard"
        : user.role === "organizer"
          ? "/organizerdashboard"
          : "/home";
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
};

export default RoleRoute;
