"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../context/db-context";
import { Sidebar } from "../../components/sidebar";
import { BarChart, LineChart } from "../../components/chart";
import { 
  Building2, 
  CheckCircle, 
  AlertCircle, 
  IndianRupee, 
  Wallet, 
  ChevronRight,
  TrendingUp,
  Mail,
  MessageSquare
} from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const { database, currentUser, currentSociety } = useDB();
  const router = useRouter();

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      router.push("/login");
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role !== "admin" || !currentSociety) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        Loading society details...
      </div>
    );
  }

  const societyId = currentSociety.id;

  // Filter tables by society
  const apartments = database.apartments.filter(a => a.societyId === societyId);
  const bills = database.bills.filter(b => b.societyId === societyId);

  // KPIs Calculations
  const totalApartments = apartments.length;
  
  const paidBills = bills.filter(b => b.status === "Paid");
  const pendingBills = bills.filter(b => b.status === "Due");
  
  const paymentsReceived = paidBills.length;
  const pendingPayments = pendingBills.length;

  const amountCollected = paidBills.reduce((sum, b) => sum + b.amount, 0);
  const outstandingAmount = pendingBills.reduce((sum, b) => sum + b.amount, 0);

  // Recent Transactions (Success payments for bills belonging to this society)
  const billsMap = new Map(bills.map(b => [b.id, b]));
  const successPayments = database.payments
    .filter(p => p.status === "Success" && billsMap.has(p.billId))
    .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
    .slice(0, 5); // top 5 recent

  // Collections by Month (e.g., May vs June)
  const collectionsByMonth: { [key: string]: number } = {};
  paidBills.forEach(b => {
    const key = `${b.month} ${b.year}`;
    collectionsByMonth[key] = (collectionsByMonth[key] || 0) + b.amount;
  });

  const chartData = Object.keys(collectionsByMonth).map(key => ({
    label: key,
    value: collectionsByMonth[key]
  }));

  // If chart data is empty, put a default empty trend
  if (chartData.length === 0) {
    chartData.push({ label: "No Billings", value: 0 });
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans">
      <Sidebar />

      {/* Content Area */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col relative">
        <div className="gradient-blob w-96 h-96 bg-indigo-500/5 top-[10%] right-[10%]" />
        
        {/* Header */}
        <header className="sticky top-0 z-20 glass-panel border-b border-slate-200/50 dark:border-slate-800/50 px-8 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Admin Dashboard</h2>
            <p className="text-xs font-semibold text-slate-400">Manage {currentSociety.name}</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/20 dark:border-slate-800/30">
            <Building2 className="w-4 h-4 text-indigo-500" />
            <span>{currentSociety.address}, {currentSociety.city}</span>
          </div>
        </header>

        {/* Inner Content */}
        <div className="flex-1 p-8 space-y-8 relative z-10 max-w-6xl w-full mx-auto">
          
          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            
            {/* Card 1 */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between h-28">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Flats</span>
              <div className="flex items-end justify-between">
                <span className="text-xl font-black text-slate-900 dark:text-white">{totalApartments}</span>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between h-28">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Paid Invoices</span>
              <div className="flex items-end justify-between">
                <span className="text-xl font-black text-slate-900 dark:text-white">{paymentsReceived}</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between h-28">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Due Invoices</span>
              <div className="flex items-end justify-between">
                <span className="text-xl font-black text-slate-900 dark:text-white">{pendingPayments}</span>
                <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Card 4 */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between h-28">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Collected</span>
              <div className="flex items-end justify-between">
                <span className="text-lg font-black text-slate-900 dark:text-white">₹{amountCollected.toLocaleString()}</span>
                <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <IndianRupee className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Card 5 */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between h-28">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Outstanding</span>
              <div className="flex items-end justify-between">
                <span className="text-lg font-black text-slate-900 dark:text-white">₹{outstandingAmount.toLocaleString()}</span>
                <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
            </div>

          </div>

          {/* Billings Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Billing Collections Trend</h3>
                <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
                  Monthly Aggregated Revenue
                </span>
              </div>
              <BarChart data={chartData} height={200} prefix="₹" />
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Quick Tasks</h3>
                <div className="space-y-2 text-xs font-semibold">
                  <Link
                    href="/admin/bills"
                    className="flex items-center justify-between p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/10 hover:bg-indigo-100/30 text-indigo-700 dark:text-indigo-400 transition-colors border border-indigo-100/20 dark:border-indigo-950/20"
                  >
                    <span>Generate June Bills</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/admin/owners"
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/60 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800/60 dark:text-slate-300 transition-colors"
                  >
                    <span>Register New Owner</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="text-[10px] text-slate-400 border-t border-slate-200/20 dark:border-slate-800/20 pt-4 font-bold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>Sync status: Local Storage Connected</span>
              </div>
            </div>

          </div>

          {/* Recent Payments Ledger */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Recent Received Payments</h3>
              <Link 
                href="/admin/reports" 
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View full ledger
              </Link>
            </div>
            
            {successPayments.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400 font-medium">
                No payments recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-2.5 px-3">Owner</th>
                      <th className="py-2.5 px-3">Flat</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Method</th>
                      <th className="py-2.5 px-3">Transaction ID</th>
                      <th className="py-2.5 px-3">Payment Date</th>
                      <th className="py-2.5 px-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs">
                    {successPayments.map((p) => {
                      const bill = billsMap.get(p.billId);
                      const owner = database.users.find(u => u.id === p.ownerId);
                      const apt = apartments.find(a => a.id === bill?.apartmentId);
                      const rcpt = database.receipts.find(r => r.paymentId === p.id);

                      return (
                        <tr key={p.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                          <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                            {owner?.name || "Unknown"}
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-600 dark:text-slate-400">
                            {apt?.apartmentNumber || "N/A"}
                          </td>
                          <td className="py-3 px-3 font-black text-emerald-600">
                            ₹{p.amount.toLocaleString()}
                          </td>
                          <td className="py-3 px-3 font-medium">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-[10px] font-bold">
                              {p.paymentMethod}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-500 text-[10px]">
                            {p.transactionId}
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-400">
                            {new Date(p.paymentDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric"
                            })}
                          </td>
                          <td className="py-3 px-3 text-right">
                            {rcpt ? (
                              <Link
                                href={`/owner/receipt/${rcpt.id}`}
                                className="inline-block text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/35 px-2.5 py-1 rounded-md border border-indigo-100/10 hover:bg-indigo-100/40 transition-colors"
                              >
                                View
                              </Link>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-bold">N/A</span>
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
