"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  Users, 
  Plus, 
  Trash2, 
  Edit3, 
  X, 
  CheckCircle, 
  AlertCircle, 
  IndianRupee, 
  Calendar, 
  Phone,
  Briefcase,
  UserCheck,
  UserX,
  CreditCard
} from "lucide-react";

export default function StaffManagement() {
  const { database, currentUser, currentSociety, createStaff, updateStaff, deleteStaff, createExpense } = useDB();
  const router = useRouter();

  // Dialog / Edit states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  
  // Fields states
  const [name, setName] = useState("");
  const [role, setRole] = useState<"Cleaning" | "Electrician" | "Plumbing" | "Security" | "Water Supply" | "Other">("Cleaning");
  const [mobile, setMobile] = useState("");
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().slice(0, 10));
  const [salary, setSalary] = useState(10000);
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");

  // Notifications
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      router.push("/login");
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role !== "admin" || !currentSociety) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        Loading...
      </div>
    );
  }

  const societyId = currentSociety.id;

  // Filter staff by society
  const staffList = (database.staff || []).filter(s => s.societyId === societyId);
  const activeStaff = staffList.filter(s => s.status === "Active");

  // Stats
  const totalActiveStaff = activeStaff.length;
  const monthlySalaryOutgoing = activeStaff.reduce((sum, s) => sum + s.salary, 0);

  // Check how many salaries were paid this month (e.g. current year & month)
  const currentMonthYear = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });
  const paidThisMonth = (database.expenses || [])
    .filter(e => e.societyId === societyId && e.category === "Salary" && e.title.includes(currentMonthYear))
    .reduce((sum, e) => sum + e.amount, 0);

  // Trigger add staff
  const triggerAddStaff = () => {
    setEditingStaffId(null);
    setName("");
    setRole("Cleaning");
    setMobile("");
    setJoiningDate(new Date().toISOString().slice(0, 10));
    setSalary(10000);
    setStatus("Active");
    setIsFormOpen(true);
  };

  // Trigger edit staff
  const triggerEditStaff = (staff: any) => {
    setEditingStaffId(staff.id);
    setName(staff.name);
    setRole(staff.role);
    setMobile(staff.mobile);
    setJoiningDate(staff.joiningDate);
    setSalary(staff.salary);
    setStatus(staff.status);
    setIsFormOpen(true);
  };

  // Form Submit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !mobile.trim()) {
      alert("Name and Mobile Number are required!");
      return;
    }

    if (editingStaffId) {
      updateStaff(editingStaffId, { name, role, mobile, joiningDate, salary, status });
      showToast("success", `Staff member '${name}' updated successfully.`);
    } else {
      createStaff({
        societyId,
        name,
        role,
        mobile,
        joiningDate,
        salary,
        status
      });
      showToast("success", `Staff member '${name}' registered successfully.`);
    }

    setIsFormOpen(false);
  };

  // Handle Salary Payout Simulation
  const handleSalaryPayout = (staff: any) => {
    const currentMonth = new Date().toLocaleString("en-IN", { month: "long", year: "numeric" });
    const expenseTitle = `Salary Payout - ${staff.name} (${staff.role}) - ${currentMonth}`;

    // Check if already paid this month
    const isAlreadyPaid = (database.expenses || []).some(
      e => e.societyId === societyId && e.category === "Salary" && e.title === expenseTitle
    );

    if (isAlreadyPaid) {
      showToast("error", `Salary for ${staff.name} has already been paid for ${currentMonth}.`);
      return;
    }

    // Create expense entry
    createExpense({
      societyId,
      title: expenseTitle,
      category: "Salary",
      amount: staff.salary,
      expenseDate: new Date().toISOString().slice(0, 10),
      paidTo: staff.name
    });

    showToast("success", `Salary payout of ₹${staff.salary.toLocaleString()} processed for ${staff.name}.`);
  };

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans">
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col relative">
        <div className="gradient-blob w-96 h-96 bg-indigo-500/5 top-[10%] right-[10%]" />

        {/* Header */}
        <header className="sticky top-0 z-20 glass-panel border-b border-slate-200/50 dark:border-slate-800/50 px-8 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Staff & Salary Management</h2>
            <p className="text-xs font-semibold text-slate-400">Manage service staff and track monthly payroll</p>
          </div>
          <button
            onClick={triggerAddStaff}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Staff Member
          </button>
        </header>

        {/* Inner Content */}
        <div className="flex-1 p-8 space-y-8 relative z-10 max-w-6xl w-full mx-auto">
          
          {/* Toast Notification */}
          {toastMessage && (
            <div className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2 shadow-md animate-fade-in ${
              toastMessage.type === "success"
                ? "bg-emerald-50 border-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-950/30 dark:text-emerald-400"
                : "bg-rose-50 border-rose-100 text-rose-600 dark:bg-rose-950/20 dark:border-rose-950/30 dark:text-rose-400"
            }`}>
              {toastMessage.type === "success" ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span>{toastMessage.text}</span>
            </div>
          )}

          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Active Staff</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">{totalActiveStaff}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Monthly Payroll</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">₹{monthlySalaryOutgoing.toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <IndianRupee className="w-6 h-6" />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Paid This Month</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">₹{paidThisMonth.toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CreditCard className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Staff List Table */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Service Staff Directory</h3>
            
            {staffList.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs font-medium">
                No staff members registered for this society yet. Click "Add Staff Member" above to create one.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Staff Member</th>
                      <th className="py-3 px-4">Role Category</th>
                      <th className="py-3 px-4">Contact Phone</th>
                      <th className="py-3 px-4">Joining Date</th>
                      <th className="py-3 px-4 text-right">Monthly Salary</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs font-semibold">
                    {staffList.map((staff) => (
                      <tr key={staff.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                        <td className="py-4 px-4 text-slate-900 dark:text-white font-bold">{staff.name}</td>
                        <td className="py-4 px-4">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100/10">
                            <Briefcase className="w-3 h-3" />
                            {staff.role}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-500 font-medium">
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {staff.mobile}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-400 font-medium">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {new Date(staff.joiningDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric"
                            })}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right text-slate-900 dark:text-white font-bold">
                          ₹{staff.salary.toLocaleString()}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            staff.status === "Active"
                              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                          }`}>
                            {staff.status === "Active" ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                            {staff.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right space-x-2">
                          {staff.status === "Active" && (
                            <button
                              onClick={() => handleSalaryPayout(staff)}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1.5 rounded-xl border border-emerald-100/10 hover:bg-emerald-100/40 transition-colors cursor-pointer"
                              title="Pay monthly salary"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              Pay Salary
                            </button>
                          )}
                          <button
                            onClick={() => triggerEditStaff(staff)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-2.5 py-1.5 rounded-xl border border-indigo-100/10 hover:bg-indigo-100/40 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to remove ${staff.name}?`)) {
                                deleteStaff(staff.id);
                                showToast("success", `Staff member '${staff.name}' removed.`);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 px-2.5 py-1.5 rounded-xl border border-rose-100/10 hover:bg-rose-100/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      </main>

      {/* Add / Edit Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md glass-panel rounded-3xl shadow-2xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden flex flex-col">
            
            <div className="p-6 border-b border-slate-200/40 dark:border-slate-800/40 bg-slate-100/50 dark:bg-slate-900/30 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 dark:text-white">
                {editingStaffId ? "Edit Staff Details" : "Register Service Staff"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-200/50 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Role Category</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white dark:bg-slate-900"
                  >
                    <option value="Cleaning">Cleaning / Safai wala</option>
                    <option value="Electrician">Electrician</option>
                    <option value="Plumbing">Plumber</option>
                    <option value="Security">Security Guard</option>
                    <option value="Water Supply">Water Supply / Delivery</option>
                    <option value="Other">Other Helper</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="9876543210"
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Monthly Salary (INR)</label>
                  <input
                    type="number"
                    required
                    value={salary}
                    onChange={(e) => setSalary(parseInt(e.target.value))}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Joining Date</label>
                  <input
                    type="date"
                    required
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Employment Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white dark:bg-slate-900"
                >
                  <option value="Active">Active / Employed</option>
                  <option value="Inactive">Inactive / Suspended</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-200/20 dark:border-slate-800/20">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white shadow-lg shadow-indigo-600/10 transition-colors cursor-pointer"
                >
                  {editingStaffId ? "Save Details" : "Add Staff"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
