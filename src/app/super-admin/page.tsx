"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../context/db-context";
import { Sidebar } from "../../components/sidebar";
import { BarChart } from "../../components/chart";
import { 
  Building2, 
  Users2, 
  Wallet, 
  Percent, 
  Plus, 
  MapPin, 
  ArrowRight 
} from "lucide-react";
import Link from "next/link";

export default function SuperAdminDashboard() {
  const { database, currentUser } = useDB();
  const router = useRouter();

  useEffect(() => {
    if (!currentUser || currentUser.role !== "super-admin") {
      router.push("/login");
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role !== "super-admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        Loading authorization...
      </div>
    );
  }

  // Calculate stats
  const totalSocieties = database.societies.length;
  const totalUsers = database.users.length;
  
  // Total money collected across all time
  const totalCollected = database.payments
    .filter(p => p.status === "Success")
    .reduce((sum, p) => sum + p.amount, 0);

  // Total invoices generated
  const totalBills = database.bills.reduce((sum, b) => sum + b.amount, 0);
  const collectionRate = totalBills > 0 ? Math.round((totalCollected / totalBills) * 100) : 0;

  // Chart data: collections per society
  const chartData = database.societies.map(soc => {
    // Find all bills for this society
    const socBills = database.bills.filter(b => b.societyId === soc.id);
    const totalSocBills = socBills.reduce((sum, b) => sum + b.amount, 0);
    // Find all success payments for bills of this society
    const socBillsIds = new Set(socBills.map(b => b.id));
    const socCollected = database.payments
      .filter(p => p.status === "Success" && socBillsIds.has(p.billId))
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      label: soc.name.split(" ").slice(0, 2).join(" "), // Abbreviate to 2 words
      value: socCollected
    };
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans">
      <Sidebar />
      
      {/* Content Area */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col relative">
        <div className="gradient-blob w-96 h-96 bg-indigo-500/5 top-[10%] right-[10%]" />
        
        {/* Header */}
        <header className="sticky top-0 z-20 glass-panel border-b border-slate-200/50 dark:border-slate-800/50 px-8 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Global Dashboard</h2>
            <p className="text-xs font-semibold text-slate-400">SaaS Super Administration</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/super-admin/societies"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/10"
            >
              <Plus className="w-4 h-4" />
              Add Society
            </Link>
          </div>
        </header>

        {/* Inner Content */}
        <div className="flex-1 p-8 space-y-8 relative z-10 max-w-6xl w-full mx-auto">
          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* KPI 1 */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Societies</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">{totalSocieties}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner">
                <Building2 className="w-6 h-6" />
              </div>
            </div>

            {/* KPI 2 */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Total Users</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">{totalUsers}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-inner">
                <Users2 className="w-6 h-6" />
              </div>
            </div>

            {/* KPI 3 */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Collections</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">₹{totalCollected.toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
                <Wallet className="w-6 h-6" />
              </div>
            </div>

            {/* KPI 4 */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Collection Rate</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">{collectionRate}%</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-inner">
                <Percent className="w-6 h-6" />
              </div>
            </div>

          </div>

          {/* Charts & Graphs */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Revenue Collections by Society</h3>
              <BarChart data={chartData} height={220} prefix="₹" />
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Super Admin Tips</h3>
                <div className="space-y-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/15 rounded-xl border border-indigo-100/20 dark:border-indigo-950/30">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-1">Societies Provisioning</span>
                    Creating a new society automatically seeds it with 10 vacant apartments to simplify testing.
                  </div>
                  <div className="p-3 bg-amber-50/50 dark:bg-amber-950/15 rounded-xl border border-amber-100/20 dark:border-amber-950/30">
                    <span className="font-bold text-amber-600 dark:text-amber-400 block mb-1">Local Admins Assignment</span>
                    Go to the Societies screen to assign specific user accounts as Local Admins for custom tenant groups.
                  </div>
                </div>
              </div>
              <Link
                href="/super-admin/societies"
                className="mt-6 flex items-center justify-between p-3 rounded-xl bg-slate-100 hover:bg-indigo-50 dark:bg-slate-900 dark:hover:bg-slate-800/60 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors"
              >
                <span>Manage Societies Directory</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Societies Directory List */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Active Provisioned Societies</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {database.societies.map((soc) => {
                const admin = database.users.find(u => u.societyId === soc.id && u.role === "admin");
                const flatsCount = database.apartments.filter(a => a.societyId === soc.id).length;
                const occupiedCount = database.apartments.filter(a => a.societyId === soc.id && a.status === "Occupied").length;
                
                return (
                  <div 
                    key={soc.id}
                    className="p-5 rounded-2xl bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200/10 dark:border-slate-800/20 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{soc.name}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          ID: {soc.id}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1.5 font-medium">
                        <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{soc.address}, {soc.city}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t border-slate-200/20 dark:border-slate-800/30 pt-3 text-[11px] font-medium text-slate-500">
                      <div>
                        <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Flats</span>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{flatsCount} total</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Occupancy</span>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {occupiedCount} ({Math.round(flatsCount > 0 ? (occupiedCount / flatsCount) * 100 : 0)}%)
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Admin</span>
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 truncate block max-w-full" title={admin?.name || "Unassigned"}>
                          {admin?.name || "Unassigned"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
