import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../component/api";
import AppLayout from "../../component/AppLayout";
import {
  ConfirmModal,
  EmptyState,
  LoadingSpinner,
  NotificationBanner,
  PriorityBadge,
  StatusBadge,
  formatDate,
  toDateInputValue,
} from "../../component/UI";

const DEPARTMENTS = [
  "Operations",
  "Engineering",
  "IT",
  "HR",
  "Finance",
  "Marketing",
  "Sales",
  "Support",
  "Administration",
  "Housekeeping",
  "Reception",
  "Kitchen",
  "Maintenance",
  "Security",
];

const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const STATUSES = ["Pending", "In Progress", "Completed", "Cancelled"];

const createInitialForm = () => ({
  title: "",
  description: "",
  department: "",
  assignedTo: "",
  priority: "Medium",
  startDate: new Date().toISOString().split("T")[0],
  dueDate: "",
  status: "Pending",
});

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [project, setProject] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);

  const [showCreateForm, setShowCreateForm] = useState(true);
  const [form, setForm] = useState(createInitialForm);

  // Filters & search
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Modals
  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState(createInitialForm);
  const [viewingTask, setViewingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const teamMembers = useMemo(() => team?.members || [], [team]);

  const loadWorkspaceData = async () => {
    try {
      setLoading(true);
      const [tasksRes, projectsRes, teamsRes] = await Promise.all([
        API.get("/api/tasks"),
        API.get("/api/projects"),
        API.get("/api/teams"),
      ]);

      setTasks(tasksRes.data?.tasks || []);
      setProject((projectsRes.data?.projects || [])[0] || null);
      setTeam((teamsRes.data?.teams || [])[0] || null);
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to load tasks workspace.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspaceData();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEditChange = (e) => {
    setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validateTaskForm = (data) => {
    if (!project) return "Please create the single project before creating tasks.";
    if (!team || teamMembers.length === 0) {
      return "Please create your team and add at least one employee before assigning tasks.";
    }
    if (!data.title.trim()) return "Task Title is required.";
    if (!data.department) return "Please select a department.";
    if (!data.assignedTo) return "Please select an assigned employee from team members.";
    if (!data.dueDate) return "Due Date is required.";
    if (data.startDate && new Date(data.dueDate) < new Date(data.startDate)) {
      return "Due Date cannot be earlier than Start Date.";
    }
    return null;
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setNotification(null);

    const validationError = validateTaskForm(form);
    if (validationError) {
      setNotification({ type: "error", message: validationError });
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("/api/tasks", {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        project: project._id,
      });

      if (res.data?.task) {
        setTasks((prev) => [res.data.task, ...prev]);
      }
      setForm(createInitialForm());
      setNotification({
        type: "success",
        message: `Task "${res.data?.task?.taskId || ""}" created and assigned successfully!`,
      });
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Task creation failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setEditForm({
      title: task.title || "",
      description: task.description || "",
      department: task.department || "",
      assignedTo: task.assignedTo?._id || task.assignedTo || "",
      priority: task.priority || "Medium",
      startDate: toDateInputValue(task.startDate || task.createdAt),
      dueDate: toDateInputValue(task.dueDate),
      status: task.status || "Pending",
    });
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    if (!editingTask) return;

    const validationError = validateTaskForm(editForm);
    if (validationError) {
      setNotification({ type: "error", message: validationError });
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.put(`/api/tasks/${editingTask._id}`, {
        ...editForm,
        title: editForm.title.trim(),
        description: editForm.description.trim(),
      });

      const updated = res.data?.task;
      if (updated) {
        setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      }
      setEditingTask(null);
      setNotification({
        type: "success",
        message: `Task "${updated?.taskId || editingTask.taskId}" updated successfully.`,
      });
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to update task.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      setSubmitting(true);
      await API.delete(`/api/tasks/${taskToDelete._id}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskToDelete._id));
      setNotification({
        type: "success",
        message: `Task "${taskToDelete.taskId}" deleted successfully.`,
      });
      setTaskToDelete(null);
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to delete task.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusUpdate = async (taskId, status) => {
    try {
      const res = await API.patch(`/api/tasks/${taskId}/status`, { status });
      const updated = res.data?.task;
      if (updated) {
        setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      }
      setNotification({
        type: "success",
        message: `Task status updated to "${status}".`,
      });
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Status update failed.",
      });
    }
  };

  const filteredTasks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesStatus = statusFilter === "All" || task.status === statusFilter;
      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;
      const matchesQuery =
        !query ||
        task.title?.toLowerCase().includes(query) ||
        task.taskId?.toLowerCase().includes(query) ||
        task.assignedTo?.name?.toLowerCase().includes(query) ||
        task.assignedTo?.email?.toLowerCase().includes(query);

      return matchesStatus && matchesPriority && matchesQuery;
    });
  }, [tasks, searchTerm, statusFilter, priorityFilter]);

  const progressStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const pending = tasks.filter((t) => t.status === "Pending").length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pending, percent };
  }, [tasks]);

  return (
    <AppLayout
      title="Task Management"
      subtitle={
        project
          ? `Managing tasks for ${project.title}`
          : "Create, assign, filter, and monitor employee tasks"
      }
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/project"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            ← Project Page
          </Link>
          <Link
            to="/tasks-user"
            className="rounded-lg bg-[#0B2239] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#14375A]"
          >
            TasksUser View →
          </Link>
        </div>
      }
    >
      <NotificationBanner
        notification={notification}
        onClose={() => setNotification(null)}
      />

      {loading ? (
        <LoadingSpinner label="Loading tasks and team roster..." />
      ) : (
        <div className="space-y-6">
          {/* Prerequisites Check */}
          {(!project || !team || teamMembers.length === 0) && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
              <p className="font-bold">Setup Required Before Assigning Tasks</p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
                {!project && (
                  <li>
                    No project exists yet.{" "}
                    <Link to="/project" className="font-semibold underline">
                      Create the single project →
                    </Link>
                  </li>
                )}
                {(!team || teamMembers.length === 0) && (
                  <li>
                    {!team
                      ? "No team exists yet."
                      : "Your team currently has no employees."}{" "}
                    <Link to="/team" className="font-semibold underline">
                      Configure Team & Add Employees →
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Task Progress Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#0F2942]">
                  Project Task Progress {project ? `— ${project.title}` : ""}
                </h2>
                <p className="text-xs text-slate-500">
                  {progressStats.completed} Completed • {progressStats.inProgress} In Progress •{" "}
                  {progressStats.pending} Pending ({progressStats.total} Total)
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#0F2942]">
                  {progressStats.percent}% Complete
                </span>
                <button
                  type="button"
                  onClick={() => setShowCreateForm((prev) => !prev)}
                  className="rounded-xl bg-[#0B2239] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#14375A]"
                >
                  {showCreateForm ? "Hide Create Form" : "+ New Task"}
                </button>
              </div>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${progressStats.percent}%` }}
              />
            </div>
          </div>

          {/* Create Task Form */}
          {showCreateForm && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 border-b border-slate-100 pb-3">
                <h3 className="text-lg font-bold text-[#0F2942]">Create New Task</h3>
                <p className="text-xs text-slate-500">
                  Assign tasks directly to members of{" "}
                  <span className="font-semibold text-slate-700">
                    {team?.teamName || "your team"}
                  </span>
                  .
                </p>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
                      Task Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      placeholder="e.g., Implement employee onboarding checklist"
                      value={form.title}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
                      Department *
                    </label>
                    <select
                      name="department"
                      value={form.department}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    >
                      <option value="">Select Department</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
                    Task Description
                  </label>
                  <textarea
                    name="description"
                    rows={2}
                    placeholder="Add clear instructions and acceptance criteria..."
                    value={form.description}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <div className="lg:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
                      Assign Employee (Team Members) *
                    </label>
                    <select
                      name="assignedTo"
                      value={form.assignedTo}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    >
                      <option value="">
                        {teamMembers.length > 0
                          ? "Select Team Member"
                          : "No team members available"}
                      </option>
                      {teamMembers.map((member) => (
                        <option key={member._id} value={member._id}>
                          {member.name} ({member.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
                      Priority
                    </label>
                    <select
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={form.startDate}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
                      Due Date *
                    </label>
                    <input
                      type="date"
                      name="dueDate"
                      value={form.dueDate}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
                      Task Status
                    </label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting || !project || teamMembers.length === 0}
                      className="rounded-xl bg-[#0B2239] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14375A] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? "Creating Task..." : "Create & Assign Task"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Search & Filter Bar + Task Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h3 className="text-lg font-bold text-[#0F2942]">
                  All Project Tasks ({filteredTasks.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Search by task name or employee, filter by status and priority
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search task name, ID, or employee..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none sm:w-64"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  <option value="All">All Priorities</option>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <EmptyState
                title="No tasks match your view"
                description={
                  tasks.length === 0
                    ? "Create your first task using the form above."
                    : "Try adjusting your search or filter criteria."
                }
              />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3.5">Task ID</th>
                      <th className="px-4 py-3.5">Task Name</th>
                      <th className="px-4 py-3.5">Assigned Employee</th>
                      <th className="px-4 py-3.5">Project</th>
                      <th className="px-4 py-3.5">Priority</th>
                      <th className="px-4 py-3.5">Due Date</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTasks.map((task) => (
                      <tr key={task._id} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-bold text-[#0F2942]">
                          {task.taskId}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-slate-900">{task.title}</p>
                          <p className="text-xs text-slate-500">{task.department}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-800">
                            {task.assignedTo?.name || "Unassigned"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {task.assignedTo?.email || ""}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {task.project?.title || project?.title || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                          {formatDate(task.dueDate)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <div className="flex flex-col gap-1">
                            <StatusBadge status={task.status} />
                            <select
                              aria-label={`Change status for ${task.taskId}`}
                              value={task.status}
                              onChange={(e) =>
                                handleQuickStatusUpdate(task._id, e.target.value)
                              }
                              className="mt-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                            >
                              {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingTask(task)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(task)}
                              className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setTaskToDelete(task)}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-[#0F2942]">
                Edit Task — {editingTask.taskId}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleUpdateTask} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={editForm.title}
                    onChange={handleEditChange}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department *
                  </label>
                  <select
                    name="department"
                    value={editForm.department}
                    onChange={handleEditChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={editForm.description}
                  onChange={handleEditChange}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Assigned Employee *
                  </label>
                  <select
                    name="assignedTo"
                    value={editForm.assignedTo}
                    onChange={handleEditChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    <option value="">Select Team Member</option>
                    {teamMembers.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name} ({m.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={editForm.priority}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={editForm.startDate}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    name="dueDate"
                    value={editForm.dueDate}
                    onChange={handleEditChange}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    name="status"
                    value={editForm.status}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#0B2239] px-5 py-2 text-sm font-semibold text-white hover:bg-[#14375A] disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Task Details Modal */}
      {viewingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-blue-700">
                  {viewingTask.taskId}
                </span>
                <h3 className="mt-1 text-lg font-bold text-[#0F2942]">{viewingTask.title}</h3>
              </div>
              <StatusBadge status={viewingTask.status} />
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <p className="text-slate-600">
                {viewingTask.description || "No detailed description provided."}
              </p>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                <div>
                  <span className="text-slate-500">Assigned Employee</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {viewingTask.assignedTo?.name || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Department</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {viewingTask.department}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Project</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {viewingTask.project?.title || project?.title || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Priority</span>
                  <div className="mt-0.5">
                    <PriorityBadge priority={viewingTask.priority} />
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Start Date</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {formatDate(viewingTask.startDate || viewingTask.createdAt)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Due Date</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {formatDate(viewingTask.dueDate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingTask(null)}
                className="rounded-xl bg-[#0B2239] px-5 py-2 text-xs font-semibold text-white hover:bg-[#14375A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Are you sure you want to delete task ${taskToDelete?.taskId} (${taskToDelete?.title})?`}
        confirmLabel="Delete Task"
        loading={submitting}
        onConfirm={handleDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />
    </AppLayout>
  );
}

export default Tasks;
