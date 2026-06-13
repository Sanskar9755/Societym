"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  Users, 
  Phone, 
  Briefcase,
  Building,
  Calendar,
  MessageSquare
} from "lucide-react";

export default function OwnerStaffDirectory() {
  const { database, currentUser, currentSociety } = useDB();
  const router = useRouter();

  useEffect(() => {
    if (!currentUser || currentUser.role !== "owner") {
      router.push("/login");
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role !== "owner" || !currentSociety) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        Loading...
      </div>
    );
  }

  // Filter active staff belonging to this society
  const activeStaff = (database.staff || []).filter(
    s => s.societyId === currentSociety.id && s.status === "Active"
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans">
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col relative">
        <div className="gradient-blob w-96 h-96 bg-indigo-500/5 top-[10%] right-[10%]" />

        {/* Header */}
        <header className="sticky top-0 z-20 glass-panel border-b border-slate-200/50 dark:border-slate-800/50 px-8 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Service Contacts</h2>
            <p className="text-xs font-semibold text-slate-400">Emergency and service staff phone numbers for {currentSociety.name}</p>
          </div>
        </header>

        {/* Inner Content */}
        <div className="flex-1 p-8 space-y-6 relative z-10 max-w-6xl w-full mx-auto">
          
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              Active Maintenance & Support Staff
            </h3>

            {activeStaff.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs font-medium">
                No active service staff members are listed for your society at the moment. Please contact the society admin.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeStaff.map((staff) => (
                  <div 
                    key={staff.id} 
                    className="p-5 rounded-2xl bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200/10 dark:border-slate-800/20 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">{staff.name}</h4>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100/10">
                          <Briefcase className="w-2.5 h-2.5" />
                          {staff.role}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-3 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Joined: {new Date(staff.joiningDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-slate-200/20 dark:border-slate-800/20">
                      <a
                        href={`tel:${staff.mobile}`}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call {staff.mobile}
                      </a>
                      <a
                        href={`https://wa.me/${staff.mobile}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100/10 hover:bg-emerald-100/40 transition-colors"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
