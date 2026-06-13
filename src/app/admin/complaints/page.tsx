"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  ShieldAlert, 
  CheckCircle, 
  AlertCircle, 
  Search,
  Filter,
  Calendar,
  Building,
  User,
  Wrench,
  X
} from "lucide-react";

export default function AdminComplaints() {
  const { database, currentUser, currentSociety, resolveComplaint } = useDB();
  const router = useRouter();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Open" | "Resolved">("All");
  const [categoryFilter, setCategoryFilter] = useState<"All" | "Plumbing" | "Electrical" | "Cleanliness" | "Security" | "Other">("All");

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  // Filter complaints
  const allComplaints = (database.complaints || [])
    .filter(c => c.societyId === societyId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const openComplaintsCount = allComplaints.filter(c => c.status === "Open").length;
  const resolvedComplaintsCount = allComplaints.filter(c => c.status === "Resolved").length;

  const filteredComplaints = allComplaints.filter(c => {
    const apt = database.apartments.find(a => a.id === c.apartmentId);
    const owner = database.users.find(u => u.id === c.residentId);
    
    const matchesSearch = 
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt?.apartmentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      owner?.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "All" ? true : c.status === statusFilter;
    const matchesCategory = categoryFilter === "All" ? true : c.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleResolve = (id: string, title: string) => {
    resolveComplaint(id);
    setToastMessage(`Complaint "${title}" resolved successfully.`);
    setTimeout(() => setToastMessage(null), 3000);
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
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Complaints Portal</h2>
            <p className="text-xs font-semibold text-slate-400">Resolve resident service complaints and tracking helpdesk</p>
          </div>
        </header>

        {/* Inner Content */}
        <div className="flex-1 p-8 space-y-8 relative z-10 max-w-6xl w-full mx-auto">
          
          {/* Toast Notification */}
          {toastMessage && (
            <div className="p-4 rounded-2xl border border-emerald-100 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-950/30 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 shadow-md animate-fade-in">
              <CheckCircle className="w-5 h-5" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Total Filed</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">{allComplaints.length}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Pending Open</span>
                <span className="text-2xl font-black text-rose-600 block">{openComplaintsCount}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Resolved</span>
                <span className="text-2xl font-black text-emerald-600 block">{resolvedComplaintsCount}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search description, owner, flat..."
                className="w-full glass-input pl-9 pr-4 py-2.5 rounded-xl focus:outline-none dark:text-white"
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/20 dark:border-slate-800/30">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="bg-transparent focus:outline-none dark:text-white dark:bg-slate-900 cursor-pointer font-bold"
                >
                  <option value="All">All Status</option>
                  <option value="Open">Open</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/20 dark:border-slate-800/30">
                <Wrench className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">Category:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as any)}
                  className="bg-transparent focus:outline-none dark:text-white dark:bg-slate-900 cursor-pointer font-bold"
                >
                  <option value="All">All Category</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Cleanliness">Cleanliness</option>
                  <option value="Security">Security</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Complaints Table */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Resident Complaints</h3>
            
            {filteredComplaints.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs font-medium">
                No matching complaints lodged.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-2.5 px-3">Flat / Resident</th>
                      <th className="py-2.5 px-3">Subject / Issue</th>
                      <th className="py-2.5 px-3">Details</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Filed Date</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs font-semibold">
                    {filteredComplaints.map((c) => {
                      const apt = database.apartments.find(a => a.id === c.apartmentId);
                      const owner = database.users.find(u => u.id === c.residentId);

                      return (
                        <tr key={c.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                          <td className="py-4 px-3 text-slate-900 dark:text-white font-bold">
                            <div>Flat {apt?.apartmentNumber || "N/A"}</div>
                            <div className="text-[10px] text-slate-400 font-medium">{owner?.name || "Unknown"}</div>
                          </td>
                          <td className="py-4 px-3 text-slate-900 dark:text-white font-extrabold max-w-xs truncate" title={c.title}>
                            {c.title}
                          </td>
                          <td className="py-4 px-3 text-slate-500 font-medium max-w-xs truncate" title={c.description}>
                            {c.description}
                          </td>
                          <td className="py-4 px-3">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                              {c.category}
                            </span>
                          </td>
                          <td className="py-4 px-3 text-slate-400 font-medium">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {new Date(c.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                              })}
                            </span>
                          </td>
                          <td className="py-4 px-3 text-center">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              c.status === "Open"
                                ? "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400"
                                : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${c.status === "Open" ? "bg-rose-500" : "bg-emerald-500"}`} />
                              {c.status}
                            </span>
                          </td>
                          <td className="py-4 px-3 text-right">
                            {c.status === "Open" ? (
                              <button
                                onClick={() => handleResolve(c.id, c.title)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-xl shadow-md shadow-indigo-600/10 transition-colors cursor-pointer"
                              >
                                Mark Resolved
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-bold">Closed</span>
                            )}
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
      </main>
    </div>
  );
}
