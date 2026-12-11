import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../component/api";
import AppLayout from "../../component/AppLayout";
import {
  ConfirmModal,
  LoadingSpinner,
  NotificationBanner,
  PriorityBadge,
  StatusBadge,
  formatDate,
  toDateInputValue,
} from "../../component/UI";

const initialForm = {
  title: "",
  description: "",
  startDate: "",
  endDate: "",
  status: "Not Started",
  priority: "Medium",
  teamId: "",
};

function Project() {
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [singleTeam, setSingleTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [justCreated, setJustCreated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    try {
      setLoading(true);
      const [projRes, teamRes] = await Promise.all([
        API.get("/api/projects"),
        API.get("/api/teams"),
      ]);

      const projectsList = projRes.data?.projects || [];
      const teamsList = teamRes.data?.teams || [];
      const currentProject = projectsList[0] || null;
      const currentTeam = teamsList[0] || null;

      setProject(currentProject);
      setSingleTeam(currentTeam);

      if (currentProject) {
        setForm({
          title: currentProject.title || "",
          description: currentProject.description || "",
          startDate: toDateInputValue(currentProject.startDate),
          endDate: toDateInputValue(currentProject.endDate || currentProject.dueDate),
          status: currentProject.status || "Not Started",
          priority: currentProject.priority || "Medium",
          teamId: currentProject.team?._id || "",
        });
      } else {
        setForm({
          ...initialForm,
          teamId: currentTeam?._id || "",
        });
      }
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to load project details.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const  handleCreateProject = async (e) => {
    e.preventDefault();
    setNotification(null);

    if  (!form.title.trim() || !form.description.trim()) {
      setNotification({
        type: "error",
        message: "Project Name and Project Description are required.",
      });
      return;
    }

    if (form.startDate && form.endDate && new Date(form.endDate) < new Date(form.startDate)) {
      setNotification({
        type: "error",
        message: "Project End Date cannot be earlier than Start Date.",
      });
      return;
    }

    try {
      setSaving(true);
      const res = await API.post("/api/projects", {
        title: form.title.trim(),
        description: form.description.trim(),
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        status: form.status,
        priority: form.priority,
        teamId: form.teamId || null,
      });

      setProject(res.data.project);
      setJustCreated(true);
      setNotification({
        type: "success",
        message: "Project created successfully! You can now continue to Tasks or manage your Team.",
      });
      await loadData();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Project creation failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    if (!project) return;
    setNotification(null);

    if (!form.title.trim() || !form.description.trim()) {
      setNotification({
        type: "error",
        message: "Project Name and Description cannot be empty.",
      });
      return;
    }

    if (form.startDate && form.endDate && new Date(form.endDate) < new Date(form.startDate)) {
      setNotification({
        type: "error",
        message: "Project End Date cannot be earlier than Start Date.",
      });
      return;
    }

    try {
      setSaving(true);
      await API.put(`/api/projects/${project._id}`, {
        title: form.title.trim(),
        description: form.description.trim(),
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        status: form.status,
        priority: form.priority,
        team: form.teamId || null,
      });

      setIsEditing(false);
      setNotification({
        type: "success",
        message: "Project updated successfully.",
      });
      await loadData();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to update project.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAssignToSingleTeam = async () => {
    if (!project || !singleTeam) return;
    try {
      setSaving(true);
      await API.patch(`/api/projects/${project._id}/assign`, {
        teamId: singleTeam._id,
      });
      setNotification({
        type: "success",
        message: `Project assigned to team "${singleTeam.teamName}" successfully.`,
      });
      await loadData();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to assign project to team.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!project) return;
    try {
      setDeleting(true);
      await API.delete(`/api/projects/${project._id}`);
      setShowDeleteModal(false);
      setProject(null);
      setIsEditing(false);
      setJustCreated(false);
      setNotification({
        type: "success",
        message: "Project deleted successfully. You can now create a new workspace project.",
      });
      await loadData();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to delete project.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout
      title="Project Management"
      subtitle="Single-project workspace configuration, timeline, and team assignment"
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/team-dashboard"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            ← Team Dashboard
          </Link>
          <Link
            to="/tasks"
            className="rounded-lg bg-[#0B2239] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#14375A]"
          >
            Go to Tasks →
          </Link>
        </div>
      }
    >
      <NotificationBanner
        notification={notification}
        onClose={() => setNotification(null)}
      />

      {loading ? (
        <LoadingSpinner label="Loading workspace project..." />
      ) : !project ? (
        /* CREATE SINGLE PROJECT FORM */
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                Single Project Mode
              </span>
              <h2 className="mt-2 text-xl font-bold text-[#0F2942]">
                Create Organization Project
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Only one project exists in this workspace. All tasks and team deliverables belong
                to this project.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateProject} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Project Name *
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g., Enterprise Operations Modernization"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Project Description *
              </label>
              <textarea
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                placeholder="Describe project objectives, scope, and key milestones..."
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Project Start Date
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Project End Date
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Project Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Priority
                </label>
                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Assign to Team
                </label>
                <select
                  name="teamId"
                  value={form.teamId}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  <option value="">
                    {singleTeam ? "-- Select Team (Optional) --" : "No team created yet"}
                  </option>
                  {singleTeam && (
                    <option value={singleTeam._id}>{singleTeam.teamName}</option>
                  )}
                </select>
              </div>
            </div>

            {!singleTeam && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                Tip: You haven&apos;t created your single team yet. You can create the project
                now and assign it after creating your team in{" "}
                <Link to="/team" className="font-semibold underline">
                  Team Management
                </Link>
                .
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#0B2239] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14375A] disabled:opacity-60"
              >
                {saving ? "Creating Project..." : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* SINGLE PROJECT VIEW & EDIT */
        <div className="space-y-6">
          {justCreated && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50 px-6 py-4">
              <div>
                <h3 className="text-sm font-bold text-[#0F2942]">
                  Project Ready! Next Step: Manage Team & Create Tasks
                </h3>
                <p className="text-xs text-slate-600">
                  Continue directly to the Tasks board or set up your single Team first.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/team"
                  className="rounded-lg border border-blue-300 bg-white px-4 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                >
                  Manage Team
                </Link>
                <button
                  type="button"
                  onClick={() => navigate("/tasks")}
                  className="rounded-lg bg-[#0B2239] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14375A]"
                >
                  Continue to Tasks →
                </button>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    Active Workspace Project (1 of 1)
                  </span>
                  <StatusBadge status={project.status} />
                  <PriorityBadge priority={project.priority} />
                </div>
                <h2 className="mt-3 text-2xl font-bold text-[#0F2942]">{project.title}</h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                  {project.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditing((prev) => !prev)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {isEditing ? "Cancel Edit" : "Edit Project"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  Delete Project
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/tasks")}
                  className="rounded-xl bg-[#0B2239] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#14375A]"
                >
                  Continue to Tasks →
                </button>
              </div>
            </div>

            {isEditing ? (
              <form onSubmit={handleUpdateProject} className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Project Name *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Assigned Team
                    </label>
                    <select
                      name="teamId"
                      value={form.teamId}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    >
                      <option value="">Unassigned</option>
                      {singleTeam && (
                        <option value={singleTeam._id}>{singleTeam.teamName}</option>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Project Description *
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={form.startDate}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      End Date
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={form.endDate}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Status
                    </label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Priority
                    </label>
                    <select
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#0B2239] px-5 py-2 text-sm font-semibold text-white hover:bg-[#14375A] disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            ) : (
              /* Project Metadata Grid */
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Start Date</p>
                  <p className="mt-1.5 text-sm font-bold text-slate-900">
                    {formatDate(project.startDate)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase">End Date</p>
                  <p className="mt-1.5 text-sm font-bold text-slate-900">
                    {formatDate(project.endDate || project.dueDate)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Created By</p>
                  <p className="mt-1.5 text-sm font-bold text-slate-900">
                    {project.createdBy?.name || "Administrator"}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Assigned Team</p>
                  {project.team ? (
                    <div className="mt-1.5">
                      <p className="text-sm font-bold text-[#0F2942]">
                        {project.team.teamName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {project.team.members?.length || 0} team members
                      </p>
                    </div>
                  ) : singleTeam ? (
                    <button
                      type="button"
                      onClick={handleAssignToSingleTeam}
                      disabled={saving}
                      className="mt-2 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      Assign to {singleTeam.teamName}
                    </button>
                  ) : (
                    <Link
                      to="/team"
                      className="mt-1.5 inline-block text-xs font-semibold text-blue-700 hover:underline"
                    >
                      Create Team First →
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Assigned Team Members Preview */}
          {project.team && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#0F2942]">
                    Assigned Team: {project.team.teamName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Employees eligible for task assignment under this project
                  </p>
                </div>
                <Link
                  to="/team"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Manage Team Members
                </Link>
              </div>

              {project.team.members?.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {project.team.members.map((member) => (
                    <div
                      key={member._id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{member.name}</p>
                        <p className="text-xs text-slate-500">{member.email}</p>
                      </div>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        {member.role}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No employees added to this team yet.{" "}
                  <Link to="/team" className="font-semibold text-blue-700 hover:underline">
                    Add employees →
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={showDeleteModal}
        title="Delete Project"
        message="Are you sure you want to delete this project? All tasks linked to this project will also be removed. This action cannot be undone."
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={handleDeleteProject}
        onCancel={() => setShowDeleteModal(false)}
      />
    </AppLayout>
  );
}

export default Project;
