"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  ShieldAlert, 
  Plus, 
  CheckCircle, 
  AlertCircle, 
  X, 
  Calendar,
  Wrench,
  FileText
} from "lucide-react";

export default function OwnerComplaints() {
  const { database, currentUser, currentSociety, createComplaint } = useDB();
  const router = useRouter();

  // Dialog state
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Field states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"Plumbing" | "Electrical" | "Cleanliness" | "Security" | "Other">("Plumbing");
  const [description, setDescription] = useState("");

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "owner") {
      router.push("/login");
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role !== "owner" || !currentUser.apartmentId || !currentSociety) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        Loading...
      </div>
    );
  }

  // Filter complaints raised by this resident
  const residentComplaints = (database.complaints || [])
    .filter(c => c.residentId === currentUser.id && c.apartmentId === currentUser.apartmentId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Handle Form Submit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("Please fill out both the Title and Description fields.");
      return;
    }

    createComplaint({
      societyId: currentSociety.id,
      apartmentId: currentUser.apartmentId!,
      residentId: currentUser.id,
      title,
      category,
      description
    });

    setToastMessage("Your complaint has been lodged with the society admin desk.");
    setTimeout(() => setToastMessage(null), 4000);
    setIsFormOpen(false);

    // Reset fields
    setTitle("");
    setCategory("Plumbing");
    setDescription("");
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
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Resident Helpdesk</h2>
            <p className="text-xs font-semibold text-slate-400">File and track service complaints for Flat {database.apartments.find(a => a.id === currentUser.apartmentId)?.apartmentNumber}</p>
          </div>
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            File New Complaint
          </button>
        </header>

        {/* Inner Content */}
        <div className="flex-1 p-8 space-y-6 relative z-10 max-w-6xl w-full mx-auto">
          
          {/* Toast Notification */}
          {toastMessage && (
            <div className="p-4 rounded-2xl border border-emerald-100 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-950/30 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 shadow-md animate-fade-in">
              <CheckCircle className="w-5 h-5" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Complaints List Card */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-indigo-500" />
              Your Maintenance Complaints
            </h3>

            {residentComplaints.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs font-medium space-y-3">
                <FileText className="w-10 h-10 mx-auto text-slate-300" />
                <p>You haven't filed any maintenance complaints yet.</p>
                <button
                  onClick={() => setIsFormOpen(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  File your first request
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {residentComplaints.map((c) => (
                  <div 
                    key={c.id} 
                    className="p-5 rounded-2xl bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200/10 dark:border-slate-800/20 flex flex-col justify-between gap-4 hover:shadow-md transition-all duration-300"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-4">
                        <h4 className="font-extrabold text-slate-900 dark:text-white text-sm leading-tight">{c.title}</h4>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          c.status === "Open"
                            ? "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400"
                            : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400"
                        }`}>
                          <span className={`w-1 h-1 rounded-full ${c.status === "Open" ? "bg-rose-500" : "bg-emerald-500"}`} />
                          {c.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">{c.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-200/20 dark:border-slate-800/20 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <span className="inline-flex items-center gap-1 bg-slate-200/50 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 dark:text-slate-400">
                        <Wrench className="w-3 h-3" />
                        {c.category}
                      </span>
                      <span className="flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>

      {/* Lodging Complaint Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md glass-panel rounded-3xl shadow-2xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden flex flex-col">
            
            <div className="p-6 border-b border-slate-200/40 dark:border-slate-800/40 bg-slate-100/50 dark:bg-slate-900/30 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 dark:text-white">Lodge Maintenance Request</h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-200/50 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Subject / Issue</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Corridor lighting fused, water seepage"
                  className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Service Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white dark:bg-slate-900"
                >
                  <option value="Plumbing">Plumbing Services</option>
                  <option value="Electrical">Electrical Works</option>
                  <option value="Cleanliness">Cleanliness & Waste</option>
                  <option value="Security">Security Concerns</option>
                  <option value="Other">Other Issues</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Detailed Description</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue in detail so service technicians can inspect..."
                  className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white resize-none"
                />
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
                  Lodge Complaint
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
