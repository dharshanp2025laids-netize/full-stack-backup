import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../component/api";
import AppLayout from "../component/AppLayout";
import {
  ConfirmModal,
  EmptyState,
  LoadingSpinner,
  NotificationBanner,
  StatusBadge,
} from "../component/UI";

function Team() {
  const [team, setTeam] = useState(null);
  const [project, setProject] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  // Create team form state
  const [teamName, setTeamName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedNewMembers, setSelectedNewMembers] = useState([]);

  // Edit team info state
  const [editingInfo, setEditingInfo] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // Add multiple employees to existing team
  const [employeesToAdd, setEmployeesToAdd] = useState([]);

  // Confirm dialogs
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [showDeleteTeamModal, setShowDeleteTeamModal] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [teamRes, userRes, projRes] = await Promise.all([
        API.get("/api/teams"),
        API.get("/api/users/getusers"),
        API.get("/api/projects"),
      ]);

      const teamsList = teamRes.data?.teams || [];
      const currentTeam = teamsList[0] || null;
      const allUsers = userRes.data?.data || userRes.data?.users || [];
      const currentProject = (projRes.data?.projects || [])[0] || null;

      setTeam(currentTeam);
      setUsers(allUsers);
      setProject(currentProject);

      if (currentTeam) {
        setEditName(currentTeam.teamName || "");
        setEditDesc(currentTeam.description || "");
      }
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to load team data.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const currentMemberIds = new Set(
    (team?.members || []).map((m) => (typeof m === "string" ? m : m._id))
  );

  // Eligible employees not yet in the single team (exclude Admins or include non-admins first; allow selecting any non-member employee)
  const availableEmployees = users.filter(
    (u) => !currentMemberIds.has(u._id)
  );

  const toggleCreateMember = (userId) => {
    setSelectedNewMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const toggleAddEmployee = (userId) => {
    setEmployeesToAdd((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setNotification(null);

    if (!teamName.trim()) {
      setNotification({ type: "error", message: "Team Name is required." });
      return;
    }

    try {
      setSaving(true);
      await API.post("/api/teams", {
        teamName: teamName.trim(),
        description: description.trim(),
        members: selectedNewMembers,
      });

      setTeamName("");
      setDescription("");
      setSelectedNewMembers([]);
      setNotification({
        type: "success",
        message: "Team created successfully!",
      });
      await loadData();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to create team.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateTeamInfo = async (e) => {
    e.preventDefault();
    if (!team) return;
    if (!editName.trim()) {
      setNotification({ type: "error", message: "Team Name cannot be empty." });
      return;
    }

    try {
      setSaving(true);
      await API.put(`/api/teams/${team._id}`, {
        teamName: editName.trim(),
        description: editDesc.trim(),
      });
      setEditingInfo(false);
      setNotification({
        type: "success",
        message: "Team details updated successfully.",
      });
      await loadData();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to update team.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddMembers = async (e) => {
    e.preventDefault();
    if (!team) return;

    if (employeesToAdd.length === 0) {
      setNotification({
        type: "error",
        message: "Select at least one employee to add to the team.",
      });
      return;
    }

    const existingIds = (team.members || []).map((m) =>
      typeof m === "string" ? m : m._id
    );
    const mergedUnique = [...new Set([...existingIds, ...employeesToAdd])];

    try {
      setSaving(true);
      await API.put(`/api/teams/${team._id}`, {
        members: mergedUnique,
      });
      setEmployeesToAdd([]);
      setNotification({
        type: "success",
        message: "Employees added to the team successfully.",
      });
      await loadData();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to add employees.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!team || !memberToRemove) return;
    try {
      setSaving(true);
      await API.delete(`/api/teams/${team._id}/members/${memberToRemove._id}`);
      setMemberToRemove(null);
      setNotification({
        type: "success",
        message: `${memberToRemove.name} removed from the team.`,
      });
      await loadData();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to remove member.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAssignProjectToTeam = async () => {
    if (!project || !team) return;
    try {
      setSaving(true);
      await API.patch(`/api/projects/${project._id}/assign`, {
        teamId: team._id,
      });
      setNotification({
        type: "success",
        message: `Project "${project.title}" assigned to "${team.teamName}" successfully.`,
      });
      await loadData();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to assign project.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTeam = async () => {
    if (!team) return;
    try {
      setSaving(true);
      await API.delete(`/api/teams/${team._id}`);
      setShowDeleteTeamModal(false);
      setTeam(null);
      setNotification({
        type: "success",
        message: "Team deleted successfully.",
      });
      await loadData();
    } catch (error) {
      setShowDeleteTeamModal(false);
      setNotification({
        type: "error",
        message: error.response?.data?.message || "Failed to delete team.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout
      title="Team Management"
      subtitle="Single-team roster management, employee onboarding, and project alignment"
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/team-dashboard"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            ← Team Dashboard
          </Link>
          <Link
            to="/tasks"
            className="rounded-lg bg-[#0B2239] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#14375A]"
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
        <LoadingSpinner label="Loading team management workspace..." />
      ) : !team ? (
        /* CREATE SINGLE TEAM */
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 border-b border-slate-100 pb-4">
            <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              Single Team Mode
            </span>
            <h2 className="mt-2 text-xl font-bold text-[#0F2942]">Create Organization Team</h2>
            <p className="mt-1 text-sm text-slate-500">
              Only one team exists in this workspace. Add multiple employees to collaborate on the
              single project.
            </p>
          </div>

          <form onSubmit={handleCreateTeam} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Team Name *
              </label>
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g., Core Operations Team"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Team Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe team responsibilities and operational scope..."
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Add Employees to Team ({selectedNewMembers.length} selected)
              </label>
              {users.length === 0 ? (
                <p className="text-sm text-slate-500">No registered employees available yet.</p>
              ) : (
                <div className="grid max-h-64 grid-cols-1 gap-2.5 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2">
                  {users.map((u) => {
                    const checked = selectedNewMembers.includes(u._id);
                    return (
                      <label
                        key={u._id}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition ${
                          checked
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCreateMember(u._id)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-800">{u.name}</p>
                            <p className="truncate text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                        <span className="ml-2 shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          {u.role}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#0B2239] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14375A] disabled:opacity-60"
              >
                {saving ? "Creating Team..." : "Create Team"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* SINGLE TEAM MANAGEMENT VIEW */
        <div className="space-y-6">
          {/* Team Overview Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    Workspace Team (1 of 1)
                  </span>
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {team.members?.length || 0} Members
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-bold text-[#0F2942]">{team.teamName}</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {team.description || "No team description provided."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setEditingInfo((prev) => !prev)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {editingInfo ? "Cancel Edit" : "Edit Team"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteTeamModal(true)}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Delete Team
                </button>
              </div>
            </div>

            {editingInfo && (
              <form
                onSubmit={handleUpdateTeamInfo}
                className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2"
              >
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Team Name *
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Description
                  </label>
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 md:col-span-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-[#0B2239] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14375A]"
                  >
                    {saving ? "Saving..." : "Save Team Details"}
                  </button>
                </div>
              </form>
            )}

            {/* Project Assignment Status */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
              <div>
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Assigned Project
                </p>
                {project && String(project.team?._id || project.team) === String(team._id) ? (
                  <div className="mt-1 flex flex-wrap items-center gap-2.5">
                    <p className="text-base font-bold text-[#0F2942]">{project.title}</p>
                    <StatusBadge status={project.status} />
                  </div>
                ) : project ? (
                  <p className="mt-1 text-sm text-slate-600">
                    Project <span className="font-semibold">{project.title}</span> exists and is
                    not yet assigned to this team.
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-slate-600">
                    No project created yet.{" "}
                    <Link to="/project" className="font-semibold text-blue-700 hover:underline">
                      Create the single project →
                    </Link>
                  </p>
                )}
              </div>

              {project && String(project.team?._id || project.team) !== String(team._id) ? (
                <button
                  type="button"
                  onClick={handleAssignProjectToTeam}
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  Assign Project to Team
                </button>
              ) : (
                project && (
                  <Link
                    to="/project"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    View Project →
                  </Link>
                )
              )}
            </div>
          </div>

          {/* Grid: Add Members + Current Members */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Add Employees */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <h3 className="text-base font-bold text-[#0F2942]">Add Employees to Team</h3>
              <p className="mt-1 text-xs text-slate-500">
                Select one or more employees below. Duplicate members are automatically prevented.
              </p>

              {availableEmployees.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
                  All registered users are already members of this team.
                </div>
              ) : (
                <form onSubmit={handleAddMembers} className="mt-4 space-y-4">
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {availableEmployees.map((u) => {
                      const checked = employeesToAdd.includes(u._id);
                      return (
                        <label
                          key={u._id}
                          className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition ${
                            checked
                              ? "border-blue-500 bg-blue-50"
                              : "border-slate-200 bg-white hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAddEmployee(u._id)}
                              className="h-4 w-4 rounded border-slate-300 text-blue-600"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-800">{u.name}</p>
                              <p className="truncate text-xs text-slate-500">{u.email}</p>
                            </div>
                          </div>
                          <span className="ml-2 shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            {u.role}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    disabled={saving || employeesToAdd.length === 0}
                    className="w-full rounded-xl bg-[#0B2239] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14375A] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving
                      ? "Adding..."
                      : `Add Selected (${employeesToAdd.length})`}
                  </button>
                </form>
              )}
            </div>

            {/* Current Team Members Table */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#0F2942]">Team Members</h3>
                  <p className="text-xs text-slate-500">
                    Employees currently assigned to {team.teamName}
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {team.members?.length || 0} Total
                </span>
              </div>

              {!team.members || team.members.length === 0 ? (
                <EmptyState
                  title="No team members yet"
                  description="Select employees from the panel on the left to add them to your team."
                />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                      <tr>
                        <th className="px-4 py-3">Employee Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {team.members.map((member) => (
                        <tr key={member._id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {member.name}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{member.email}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                              {member.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setMemberToRemove(member)}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(memberToRemove)}
        title="Remove Team Member"
        message={`Remove ${memberToRemove?.name || "this employee"} from ${team?.teamName}?`}
        confirmLabel="Remove Member"
        loading={saving}
        onConfirm={handleRemoveMember}
        onCancel={() => setMemberToRemove(null)}
      />

      <ConfirmModal
        open={showDeleteTeamModal}
        title="Delete Team"
        message="Are you sure you want to delete this team? If a project is assigned to it, unassign the project first."
        confirmLabel="Delete Team"
        loading={saving}
        onConfirm={handleDeleteTeam}
        onCancel={() => setShowDeleteTeamModal(false)}
      />
    </AppLayout>
  );
}

export default Team;
