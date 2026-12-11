import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../component/api";
import AppLayout from "../../component/AppLayout";
import { getCurrentUser, isAdminRole } from "../../component/auth";
import {
  EmptyState,
  LoadingSpinner,
  NotificationBanner,
  PriorityBadge,
  StatusBadge,
  formatDate,
} from "../../component/UI";

function TasksUser() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [notification, setNotification] = useState(null);

  const currentUser = getCurrentUser();
  const admin = isAdminRole(currentUser);

  const loadMyTasks = async () => {
    try {
      setLoading(true);
      const res = await API.get("/api/tasks/my-tasks");
      setTasks(res.data?.tasks || []);
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to load your assigned tasks.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyTasks();
  }, []);

  const handleStatusUpdate = async (taskId, nextStatus) => {
    try {
      setUpdatingId(taskId);
      setNotification(null);
      const res = await API.patch(`/api/tasks/${taskId}/status`, {
        status: nextStatus,
      });

      const updated = res.data?.task;
      if (updated) {
        setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
        if (selectedTask?._id === updated._id) {
          setSelectedTask(updated);
        }
      }
      setNotification({
        type: "success",
        message: `Task marked as "${nextStatus}".`,
      });
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to update task status.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const summary = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === "Pending").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    return { total, pending, inProgress, completed };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesStatus = statusFilter === "All" || t.status === statusFilter;
      const matchesQuery =
        !query ||
        t.title?.toLowerCase().includes(query) ||
        t.taskId?.toLowerCase().includes(query) ||
        t.project?.title?.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [tasks, statusFilter, searchTerm]);

  return (
    <AppLayout
      title="My Assigned Tasks"
      subtitle={`Tasks assigned to ${currentUser?.name || currentUser?.email || "you"}`}
      actions={
        <div className="flex items-center gap-2">
          {admin && (
            <Link
              to="/team-dashboard"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              ← Team Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={loadMyTasks}
            className="rounded-lg bg-[#0B2239] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#14375A]"
          >
            Refresh Tasks
          </button>
        </div>
      }
    >
      <NotificationBanner
        notification={notification}
        onClose={() => setNotification(null)}
      />

      {loading ? (
        <LoadingSpinner label="Loading your assigned tasks..." />
      ) : (
        <div className="space-y-6">
          {/* Employee Summary Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-[#0B2239] bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500 uppercase">Assigned to Me</p>
              <p className="mt-2 text-3xl font-bold text-[#0F2942]">{summary.total}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500 uppercase">Pending</p>
              <p className="mt-2 text-3xl font-bold text-amber-600">{summary.pending}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500 uppercase">In Progress</p>
              <p className="mt-2 text-3xl font-bold text-blue-600">{summary.inProgress}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-600 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500 uppercase">Completed</p>
              <p className="mt-2 text-3xl font-bold text-emerald-600">{summary.completed}</p>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#0F2942]">
                  Assigned Deliverables ({filteredTasks.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Update task status to keep your team and administrator informed.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by task ID, title, or project..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none sm:w-64"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <EmptyState
                title="No assigned tasks found"
                description={
                  tasks.length === 0
                    ? "You currently have no tasks assigned to your account."
                    : "No tasks match your current filter."
                }
              />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3.5">Task ID</th>
                      <th className="px-4 py-3.5">Task Title & Description</th>
                      <th className="px-4 py-3.5">Project</th>
                      <th className="px-4 py-3.5">Priority</th>
                      <th className="px-4 py-3.5">Assigned Date</th>
                      <th className="px-4 py-3.5">Due Date</th>
                      <th className="px-4 py-3.5">Current Status</th>
                      <th className="px-4 py-3.5 text-right">Update Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTasks.map((task) => {
                      const isUpdating = updatingId === task._id;
                      const isCancelled = task.status === "Cancelled";
                      return (
                        <tr key={task._id} className="hover:bg-slate-50/70">
                          <td className="whitespace-nowrap px-4 py-4 font-mono text-xs font-bold text-[#0F2942]">
                            {task.taskId}
                          </td>
                          <td className="max-w-xs px-4 py-4">
                            <p className="font-semibold text-slate-900">{task.title}</p>
                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                              {task.description || "No description provided."}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-700">
                            {task.project?.title || "Workspace Project"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4">
                            <PriorityBadge priority={task.priority} />
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                            {formatDate(task.startDate || task.createdAt)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-700">
                            {formatDate(task.dueDate)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4">
                            <StatusBadge status={task.status} />
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedTask(task)}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Details
                              </button>

                              {!isCancelled && task.status !== "In Progress" && (
                                <button
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() => handleStatusUpdate(task._id, "In Progress")}
                                  className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                                >
                                  Mark In Progress
                                </button>
                              )}

                              {!isCancelled && task.status !== "Completed" && (
                                <button
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() => handleStatusUpdate(task._id, "Completed")}
                                  className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                >
                                  Mark Completed
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-blue-700">
                  {selectedTask.taskId}
                </span>
                <h3 className="mt-1 text-lg font-bold text-[#0F2942]">{selectedTask.title}</h3>
              </div>
              <StatusBadge status={selectedTask.status} />
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Description</p>
                <p className="mt-1 text-slate-700">
                  {selectedTask.description || "No detailed description provided."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                <div>
                  <span className="text-slate-500">Project Name</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {selectedTask.project?.title || "Workspace Project"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Department</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {selectedTask.department}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Priority</span>
                  <div className="mt-0.5">
                    <PriorityBadge priority={selectedTask.priority} />
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Assigned By</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {selectedTask.createdBy?.name || "Administrator"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Assigned Date</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {formatDate(selectedTask.startDate || selectedTask.createdAt)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Due Date</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {formatDate(selectedTask.dueDate)}
                  </p>
                </div>
              </div>

              {selectedTask.status !== "Cancelled" && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <span className="text-xs font-semibold text-slate-600">
                    Update Task Status:
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={updatingId === selectedTask._id}
                      onClick={() => handleStatusUpdate(selectedTask._id, "Pending")}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Pending
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === selectedTask._id}
                      onClick={() => handleStatusUpdate(selectedTask._id, "In Progress")}
                      className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                    >
                      In Progress
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === selectedTask._id}
                      onClick={() => handleStatusUpdate(selectedTask._id, "Completed")}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Completed
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                className="rounded-xl bg-[#0B2239] px-5 py-2 text-xs font-semibold text-white hover:bg-[#14375A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

export default TasksUser;
