"use client";

import { useEffect, useState } from "react";
import { getUsers, updateUserStatus, inviteUser, deleteUser } from "../services/userService";
import { UserItem } from "../types";
import { LuPlus, LuSearch, LuLoader } from "react-icons/lu";
import { 
  FiX, 
  FiEye, 
  FiSlash, 
  FiCheckCircle, 
  FiKey, 
  FiTrash2, 
  FiUsers, 
  FiUserCheck, 
  FiUserX, 
  FiAward,
  FiSend
} from "react-icons/fi";

export default function UsersView() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [planFilter, setPlanFilter] = useState("All");

  // Invitation Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePlan, setInvitePlan] = useState<UserItem["plan"]>("Free");
  const [inviteRole, setInviteRole] = useState<"User" | "Admin">("User");
  const [sendingInvite, setSendingInvite] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers(search, statusFilter, planFilter);
      setUsers(data.users);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      loadUsers();
    }, 250);
    return () => clearTimeout(delayDebounce);
  }, [search, statusFilter, planFilter]);

  const toggleStatus = async (user: UserItem) => {
    const nextStatus = user.status === "Active" ? "Suspended" : "Active";
    if (confirm(`Are you sure you want to change the status of ${user.name} to ${nextStatus}?`)) {
      try {
        await updateUserStatus(user.id, nextStatus);
        loadUsers();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(id);
        loadUsers();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;

    setSendingInvite(true);
    try {
      await inviteUser(inviteName, inviteEmail, invitePlan);
      setInviteName("");
      setInviteEmail("");
      setIsModalOpen(false);
      loadUsers();
    } catch (err) {
      console.error(err);
    } finally {
      setSendingInvite(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-950">User Management</h2>
          <p className="text-xs font-semibold text-zinc-400 mt-1">Monitor and manage platform users</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)] self-start sm:self-auto"
        >
          <LuPlus size={16} />
          <span>Invite User</span>
        </button>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Users */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="p-3.5 rounded-xl bg-purple-50 text-purple-600 shrink-0">
            <FiUsers size={20} />
          </div>
          <div>
            <h4 className="text-lg font-black text-zinc-950 tracking-tight">31,360</h4>
            <p className="text-[10px] font-bold text-zinc-400 mt-0.5">Total Users</p>
          </div>
        </div>

        {/* Card 2: Active */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="p-3.5 rounded-xl bg-[#edfbf4] text-[#38c186] shrink-0">
            <FiUserCheck size={20} />
          </div>
          <div>
            <h4 className="text-lg font-black text-zinc-950 tracking-tight">28,940</h4>
            <p className="text-[10px] font-bold text-zinc-400 mt-0.5">Active</p>
          </div>
        </div>

        {/* Card 3: Suspended */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="p-3.5 rounded-xl bg-red-50 text-red-500 shrink-0">
            <FiUserX size={20} />
          </div>
          <div>
            <h4 className="text-lg font-black text-zinc-950 tracking-tight">420</h4>
            <p className="text-[10px] font-bold text-zinc-400 mt-0.5">Suspended</p>
          </div>
        </div>

        {/* Card 4: Premium */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="p-3.5 rounded-xl bg-[#fcf8ed] text-[#c5a85a] shrink-0">
            <FiAward size={20} />
          </div>
          <div>
            <h4 className="text-lg font-black text-zinc-950 tracking-tight">12,620</h4>
            <p className="text-[10px] font-bold text-zinc-400 mt-0.5">Premium</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col xl:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-zinc-200/50 shadow-sm">
        {/* Search */}
        <div className="relative w-full xl:w-80">
          <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2 text-sm bg-zinc-100/70 border border-transparent rounded-2xl focus:outline-none focus:border-[#e0b343] focus:bg-white transition-all font-semibold placeholder-zinc-400 text-zinc-800"
          />
        </div>

        {/* Filter Pill Segments */}
        <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto xl:justify-end">
          {/* Status Filter */}
          <div className="flex items-center bg-zinc-50 border border-zinc-100 rounded-xl p-1 shrink-0">
            {["All", "Active", "Suspended"].map((item) => (
              <button
                key={item}
                onClick={() => setStatusFilter(item)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  statusFilter === item
                    ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Plan Filter */}
          <div className="flex items-center bg-zinc-50 border border-zinc-100 rounded-xl p-1 shrink-0">
            {["All", "Premium", "Standard", "Basic", "Free"].map((item) => (
              <button
                key={item}
                onClick={() => setPlanFilter(item)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  planFilter === item
                    ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 bg-zinc-50 rounded-2xl border border-zinc-200/50" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-zinc-100 text-zinc-400 text-xs font-bold">
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Email</th>
                  <th className="px-6 py-4 font-semibold">Joined</th>
                  <th className="px-6 py-4 font-semibold">Plan</th>
                  <th className="px-6 py-4 font-semibold">Watch Time</th>
                  <th className="px-6 py-4 font-semibold">Purchases</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Last Login</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150/40">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-zinc-50/20 transition-colors group">
                    {/* User Profile */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#b89535] text-zinc-950 flex items-center justify-center font-black text-xs shrink-0 font-sans shadow-inner select-none">
                          {user.name.split(" ").map((n) => n[0]).join("").toUpperCase()}
                        </div>
                        <span className="text-sm font-bold text-zinc-900">{user.name}</span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-6 py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-400">
                      {user.email}
                    </td>

                    {/* Joined */}
                    <td className="px-6 py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-400">
                      {user.joinedAt}
                    </td>

                    {/* Plan Badge */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                          user.plan === "Premium" || user.plan === "Enterprise"
                            ? "bg-[#fcf8ed] text-[#c5a85a] border-[#c5a85a]/20"
                            : user.plan === "Standard"
                              ? "bg-amber-50/50 text-[#c5a85a] border-[#c5a85a]/20"
                              : user.plan === "Basic"
                                ? "bg-zinc-100 text-zinc-500 border-zinc-200/50"
                                : "bg-zinc-50 text-zinc-400 border-zinc-100"
                        }`}
                      >
                        {user.plan}
                      </span>
                    </td>

                    {/* Watch Time */}
                    <td className="px-6 py-3.5 whitespace-nowrap text-sm font-bold text-[#c5a85a]">
                      {user.watchTime}
                    </td>

                    {/* Purchases */}
                    <td className="px-6 py-3.5 whitespace-nowrap text-sm font-bold text-zinc-800">
                      {user.purchases}
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                          user.status === "Active"
                            ? "bg-[#edfbf4] text-[#38c186]"
                            : "bg-red-50 text-red-500 border border-red-100/50"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            user.status === "Active" ? "bg-[#38c186]" : "bg-red-500"
                          }`}
                        />
                        <span>{user.status}</span>
                      </span>
                    </td>

                    {/* Last Login */}
                    <td className="px-6 py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-400">
                      {user.lastLogin}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-3.5 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => alert(`Viewing details for ${user.name}...`)}
                          className="p-1.5 text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition-all"
                          title="Preview"
                        >
                          <FiEye size={15} />
                        </button>
                        
                        <button
                          onClick={() => toggleStatus(user)}
                          className={`p-1.5 rounded-lg transition-all ${
                            user.status === "Active"
                              ? "text-red-400 hover:text-red-600 hover:bg-red-50"
                              : "text-green-500 hover:text-green-700 hover:bg-green-50"
                          }`}
                          title={user.status === "Active" ? "Suspend User" : "Activate User"}
                        >
                          {user.status === "Active" ? (
                            <FiSlash size={15} />
                          ) : (
                            <FiCheckCircle size={15} />
                          )}
                        </button>

                        <button
                          onClick={() => alert(`Resetting credentials for ${user.name}...`)}
                          className="p-1.5 text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition-all"
                          title="Credentials"
                        >
                          <FiKey size={15} />
                        </button>

                        <button
                          onClick={() => handleDelete(user.id)}
                          className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          title="Delete User"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dark Theme Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-left">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-base font-bold text-white">Invite New User</h3>
            
            <form onSubmit={handleInviteSubmit} className="mt-5 space-y-5">
              {/* Full Name */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Full Name</label>
                <input
                  type="text"
                  placeholder="Jane Smith"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600"
                  required
                />
              </div>

              {/* Email Address */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Email Address</label>
                <input
                  type="email"
                  placeholder="jane@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600"
                  required
                />
              </div>

              {/* Subscription Plan */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Subscription Plan</label>
                <select
                  value={invitePlan}
                  onChange={(e) => setInvitePlan(e.target.value as UserItem["plan"])}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-zinc-400 bg-zinc-900"
                >
                  <option value="Free">Free</option>
                  <option value="Basic">Basic</option>
                  <option value="Standard">Standard</option>
                  <option value="Premium">Premium</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </div>

              {/* Role */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as "User" | "Admin")}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-zinc-400 bg-zinc-900"
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="flex items-center pt-2">
                <button
                  type="submit"
                  disabled={sendingInvite}
                  className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)]"
                >
                  {sendingInvite ? (
                    <>
                      <LuLoader size={14} className="animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <FiSend size={13} />
                      <span>Send Invitation</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all ml-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
