import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../component/api";
import AppLayout from "../../component/AppLayout";
import {
  LoadingSpinner,
  NotificationBanner,
  StatusBadge,
  formatDate,
} from "../../component/UI";

function TeamDashboard() {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTeams: 0,
    totalEmployees: 0,
    teamMembersCount: 0,
    totalTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0,
    cancelledTasks: 0,
  });
  const [project, setProject] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await API.get("/api/tasks/stats");
      if (res.data?.success) {
        setStats(res.data.stats);
        setProject(res.data.project);
        setTeam(res.data.team);
      }
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to load dashboard metrics.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const completionRate =
    stats.totalTasks > 0
      ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
      : 0;

  const statCards = [
    {
      label: "Total Projects",
      value: stats.totalProjects,
      sub: stats.totalProjects === 1 ? "Single active project" : "No project created yet",
      accent: "border-l-4 border-l-blue-600",
      badgeBg: "bg-blue-50 text-blue-700",
    },
    {
      label: "Total Teams",
      value: stats.totalTeams,
      sub: stats.totalTeams === 1 ? "Single workspace team" : "No team created yet",
      accent: "border-l-4 border-l-indigo-600",
      badgeBg: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Total Employees",
      value: stats.totalEmployees,
      sub: `${stats.teamMembersCount} assigned to team`,
      accent: "border-l-4 border-l-slate-700",
      badgeBg: "bg-slate-100 text-slate-700",
    },
    {
      label: "Total Tasks",
      value: stats.totalTasks,
      sub: `${completionRate}% completion rate`,
      accent: "border-l-4 border-l-[#0B2239]",
      badgeBg: "bg-slate-100 text-[#0B2239]",
    },
    {
      label: "Pending Tasks",
      value: stats.pendingTasks,
      sub: "Awaiting start",
      accent: "border-l-4 border-l-amber-500",
      badgeBg: "bg-amber-50 text-amber-700",
    },
    {
      label: "In Progress Tasks",
      value: stats.inProgressTasks,
      sub: "Currently active",
      accent: "border-l-4 border-l-sky-500",
      badgeBg: "bg-sky-50 text-sky-700",
    },
    {
      label: "Completed Tasks",
      value: stats.completedTasks,
      sub: "Delivered & closed",
      accent: "border-l-4 border-l-emerald-600",
      badgeBg: "bg-emerald-50 text-emerald-700",
    },
  ];

  const navigationCards = [
    {
      title: "Project Management",
      description:
        "Create, configure, and track the single company project, timeline, and team assignment.",
      path: "/project",
      cta: project ? "Manage Project" : "Create Project",
      tag: project ? project.status : "Setup Step 1",
    },
    {
      title: "Team Management",
      description:
        "Manage your organization's single team, add or remove employees, and link the project.",
      path: "/team",
      cta: team ? "Manage Team" : "Create Team",
      tag: team ? `${team.members?.length || 0} Members` : "Setup Step 2",
    },
    {
      title: "Task Management",
      description:
        "Create project tasks, assign them to team members, filter priorities, and monitor progress.",
      path: "/tasks",
      cta: "Open Task Board",
      tag: `${stats.totalTasks} Tasks`,
    },
    {
      title: "My Tasks",
      description:
        "View tasks personally assigned to you and update your work progress status.",
      path: "/tasks-user",
      cta: "View My Tasks",
      tag: "Employee View",
    },
  ];

  return (
    <AppLayout
      title="Team Dashboard"
      subtitle="Executive overview of project status, team capacity, and task execution"
      actions={
        <button
          type="button"
          onClick={loadDashboard}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Refresh Metrics
        </button>
      }
    >
      <NotificationBanner
        notification={notification}
        onClose={() => setNotification(null)}
      />

      {loading ? (
        < LoadingSpinner label="Loading live dashboard metrics..." />
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner + Workflow Progress */}
          <div className="rounded-2xl bg-gradient-to-r from-[#0B2239] to-[#1A4470] p-6 text-white shadow-md sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
                  Workspace Command Center
                </span>
                <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                  Employee Project & Task Overview
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-200">
                  Follow the operational flow: configure your single Project, build your Team,
                  assign Tasks to employees, and monitor live execution.
                </p>
              </div>

              <div className="min-w-[240px] rounded-xl bg-white/10 p-4 backdrop-blur-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-blue-100">
                  <span>Overall Task Completion</span>
                  <span>{completionRate}%</span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-200">
                  {stats.completedTasks} of {stats.totalTasks} tasks completed
                </p>
              </div>
            </div>

            {/* Workflow Breadcrumb */}
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/15 pt-5 text-xs font-semibold">
              <span className="rounded-lg bg-white/15 px-3 py-1.5 text-white">
                1. Team Dashboard
              </span>
              <span className="text-blue-200">→</span>
              <Link
                to="/project"
                className="rounded-lg bg-white/10 px-3 py-1.5 text-blue-100 transition hover:bg-white/20"
              >
                2. Project ({stats.totalProjects}/1)
              </Link>
              <span className="text-blue-200">→</span>
              <Link
                to="/team"
                className="rounded-lg bg-white/10 px-3 py-1.5 text-blue-100 transition hover:bg-white/20"
              >
                3. Team ({stats.totalTeams}/1)
              </Link>
              <span className="text-blue-200">→</span>
              <Link
                to="/tasks"
                className="rounded-lg bg-white/10 px-3 py-1.5 text-blue-100 transition hover:bg-white/20"
              >
                4. Tasks ({stats.totalTasks})
              </Link>
              <span className="text-blue-200">→</span>
              <Link
                to="/tasks-user"
                className="rounded-lg bg-white/10 px-3 py-1.5 text-blue-100 transition hover:bg-white/20"
              >
                5. Task User View
              </Link>
            </div>
          </div>

          {/* KPI Metric Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((card) => (
              <div
                key={card.label}
                className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-xs ${card.accent}`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    {card.label}
                  </p>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${card.badgeBg}`}
                  >
                    Live
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold text-[#0F2942]">{card.value}</p>
                <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
              </div>
            ))}
          </div>

          {/* Active Project & Team Summary */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0F2942]">Active Workspace Project</h3>
                <Link
                  to="/project"
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Open Project →
                </Link>
              </div>
              {project ? (
                <div className="mt-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-lg font-bold text-slate-900">{project.title}</p>
                    <StatusBadge status={project.status} />
                  </div>
                  <p className="text-sm text-slate-600">{project.description}</p>
                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                    <div>
                      <span className="text-slate-500">Assigned Team:</span>
                      <p className="mt-0.5 font-semibold text-slate-800">
                        {project.team?.teamName || "Not Assigned"}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">End / Due Date:</span>
                      <p className="mt-0.5 font-semibold text-slate-800">
                        {formatDate(project.endDate || project.dueDate)}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                  No project created yet.{" "}
                  <Link to="/project" className="font-semibold text-blue-700 hover:underline">
                    Create your single project →
                  </Link>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0F2942]">Workspace Team Roster</h3>
                <Link to="/team" className="text-xs font-semibold text-blue-700 hover:underline">
                  Manage Team →
                </Link>
              </div>
              {team ? (
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-bold text-slate-900">{team.teamName}</p>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      {team.members?.length || 0} Members
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {team.description || "Primary execution team"}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(team.members || []).slice(0, 6).map((m) => (
                      <span
                        key={m._id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        {m.name}
                      </span>
                    ))}
                    {(team.members || []).length === 0 && (
                      <span className="text-xs text-slate-500">No members added yet.</span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                  No team created yet.{" "}
                  <Link to="/team" className="font-semibold text-blue-700 hover:underline">
                    Create your single team →
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Cards */}
          <div>
            <h3 className="mb-4 text-lg font-bold text-[#0F2942]">Quick Navigation</h3>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {navigationCards.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {item.tag}
                      </span>
                      <span className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600">
                        →
                      </span>
                    </div>
                    <h4 className="mt-4 text-lg font-bold text-[#0F2942]">{item.title}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 text-sm font-semibold text-[#1E4B7A] group-hover:text-blue-700">
                    {item.cta} →
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

export default TeamDashboard;
