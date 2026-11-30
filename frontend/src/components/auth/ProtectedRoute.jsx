import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context";

const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="nx-page grid min-h-screen place-items-center p-8">
        <div
          className="nx-card flex items-center gap-4 px-6 py-5"
          role="status"
          aria-live="polite"
        >
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
          <span className="text-sm font-bold text-slate-600">
            Loading NEXORA…
          </span>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  return <Outlet />;
};

export default ProtectedRoute;
