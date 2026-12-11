import { Navigate } from "react-router-dom";
import { getCurrentUser, isAdminRole } from "./auth";

function ProtectedRoute({ children, requireAdmin = false }) {
  const user = getCurrentUser();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (requireAdmin && !isAdminRole(user)) {
    return <Navigate to="/tasks-user" replace />;
  }

  return children;
}

export default ProtectedRoute;
