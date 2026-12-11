import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./component/ProtectedRoute";
import { getCurrentUser, isAdminRole } from "./component/auth";
import Login from "./pages/login";
import Register from "./pages/register";
import Team from "./pages/team";
import TeamDashboard from "./pages/TeamManagement/teamdashboard";
import Project from "./pages/TeamManagement/project";
import Tasks from "./pages/TeamManagement/tasks";
import TasksUser from "./pages/TeamManagement/tasksuser";

function RoleFallbackRedirect() {
  const user = getCurrentUser();
  if (!user) return <Navigate to="/" replace />;
  return <Navigate to={isAdminRole(user) ? "/team-dashboard" : "/tasks-user"} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/register" element={<Register />} />

        {/* Admin Protected Routes */}
        <Route
          path="/team-dashboard"
          element={
            <ProtectedRoute requireAdmin>
              <TeamDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/project"
          element={
            <ProtectedRoute requireAdmin>
              <Project />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team"
          element={
            <ProtectedRoute requireAdmin>
              <Team />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute requireAdmin>
              <Tasks />
            </ProtectedRoute>
          }
        />

        {/* Authenticated User (Employee + Admin) Task Page */}
        <Route
          path="/tasks-user"
          element={
            <ProtectedRoute>
              <TasksUser />
            </ProtectedRoute>
          }
        />

        {/* Helpful Aliases */}
        <Route path="/teamdashboard" element={<Navigate to="/team-dashboard" replace />} />
        <Route path="/team-projects" element={<Navigate to="/project" replace />} />
        <Route path="/team-users" element={<Navigate to="/team" replace />} />
        <Route path="/team-tasks" element={<Navigate to="/tasks" replace />} />
        <Route path="/tasksuser" element={<Navigate to="/tasks-user" replace />} />
        <Route path="/admin/*" element={<Navigate to="/team-dashboard" replace />} />

        {/* Catch-all */}
        <Route path="*" element={<RoleFallbackRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
