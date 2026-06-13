"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  Receipt, 
  Plus, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  Search,
  Filter,
  DollarSign,
  CalendarDays
} from "lucide-react";

export default function BillsManagement() {
  const { database, currentUser, currentSociety, generateBills, sendReminder } = useDB();
  const router = useRouter();

  // Redirect if unauthorized
  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      router.push("/login");
    }
  }, [currentUser, router]);

  // Form states
  const [month, setMonth] = useState("June");
  const [year, setYear] = useState(2026);
  const [amount, setAmount] = useState(1500);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Filter states
  const [filterMonth, setFilterMonth] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  if (!currentUser || currentUser.role !== "admin" || !currentSociety) {
    return null;
  }

  const societyId = currentSociety.id;

  // Filter bills and apartments for this society
  const apartments = database.apartments.filter(a => a.societyId === societyId);
  const bills = database.bills.filter(b => b.societyId === societyId);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const res = generateBills(month, Number(year), Number(amount));
    if (res.success) {
      setMessage({ type: "success", text: res.message });
      // Clear message after 4s
      setTimeout(() => setMessage(null), 4000);
    } else {
      setMessage({ type: "error", text: res.message });
    }
  };

  const handleSendReminder = (billId: string) => {
    sendReminder(billId);
    alert("Payment reminder dispatched successfully via WhatsApp/Email simulation.");
  };

  // Filtered bills list
  const filteredBills = bills.filter(b => {
    const matchMonth = filterMonth ? b.month === filterMonth : true;
    const matchStatus = filterStatus ? b.status === filterStatus : true;
    return matchMonth && matchStatus;
  });

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans">
      <Sidebar />

      {/* Content Area */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col relative">
        <header className="sticky top-0 z-20 glass-panel border-b border-slate-200/50 dark:border-slate-800/50 px-8 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Maintenance Bills</h2>
            <p className="text-xs font-semibold text-slate-400">Generate and Track Invoices for {currentSociety.name}</p>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 max-w-6xl w-full mx-auto relative z-10">
          
          {/* Action Grid: Form + Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Form */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200/20 dark:border-slate-800/20">
                <Receipt className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Bulk Invoice Generator</h3>
              </div>

              {message && (
                <div className={`p-4 rounded-xl text-xs font-semibold border ${
                  message.type === "success" 
                    ? "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-950/30"
                    : "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/20 dark:border-rose-950/30"
                }`}>
                  {message.text}
                </div>
              )}

              <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Billing Month</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white bg-white dark:bg-slate-950"
                  >
                    {months.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Billing Year</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white bg-white dark:bg-slate-950"
                  >
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                  />
                </div>
                <div className="sm:col-span-3 pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/10 cursor-pointer"
                  >
                    Generate Batch Invoices
                  </button>
                </div>
              </form>
            </div>

            {/* Billing Stats Info Panel */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Billing Overview</h3>
                <div className="space-y-3 text-xs leading-relaxed font-medium text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>Occupied flats:</span>
                    <strong className="text-slate-800 dark:text-slate-200">
                      {apartments.filter(a => a.status === "Occupied").length} / {apartments.length}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Total generated bills:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{bills.length}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Paid collection:</span>
                    <strong className="text-emerald-600">{bills.filter(b => b.status === "Paid").length} Paid</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Pending balance:</span>
                    <strong className="text-rose-500">{bills.filter(b => b.status === "Due").length} Outstanding</strong>
                  </div>
                </div>
              </div>
              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/15 rounded-xl border border-amber-100/20 dark:border-amber-950/30 text-[10px] text-amber-600 leading-normal font-semibold">
                Note: Invoices are only created for occupied apartments. Vacant units are excluded from monthly batch billing.
              </div>
            </div>

          </div>

          {/* Filters & Ledger List */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/20 dark:border-slate-800/20">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Generated Invoices Ledger</h3>
              
              {/* Filter controls */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className="glass-input px-3 py-1.5 rounded-lg text-xs focus:outline-none bg-white dark:bg-slate-950 text-slate-500 font-bold"
                >
                  <option value="">All Months</option>
                  {months.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="glass-input px-3 py-1.5 rounded-lg text-xs focus:outline-none bg-white dark:bg-slate-950 text-slate-500 font-bold"
                >
                  <option value="">All Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Due">Due</option>
                </select>
              </div>
            </div>

            {filteredBills.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 font-medium">
                No invoices found matching selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-2.5 px-3">Flat</th>
                      <th className="py-2.5 px-3">Resident</th>
                      <th className="py-2.5 px-3">Period</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Due Date</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs">
                    {filteredBills.map((b) => {
                      const apt = apartments.find(a => a.id === b.apartmentId);
                      const owner = database.users.find(u => u.id === apt?.ownerId);

                      return (
                        <tr key={b.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                          <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white">
                            Flat {apt?.apartmentNumber || "N/A"}
                          </td>
                          <td className="py-3.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                            {owner?.name || "Unassigned"}
                          </td>
                          <td className="py-3.5 px-3 font-medium text-slate-400">
                            {b.month} {b.year}
                          </td>
                          <td className="py-3.5 px-3 font-black text-slate-800 dark:text-slate-200">
                            ₹{b.amount.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-3 font-medium text-slate-500">
                            {b.dueDate}
                          </td>
                          <td className="py-3.5 px-3">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              b.status === "Paid"
                                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/35 dark:text-emerald-400"
                                : "bg-rose-50 text-rose-600 dark:bg-rose-950/35 dark:text-rose-400"
                            }`}>
                              {b.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            {b.status === "Due" ? (
                              <button
                                onClick={() => handleSendReminder(b.id)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 hover:bg-indigo-100/40 px-2 py-1 rounded-md border border-indigo-100/10 transition-colors cursor-pointer"
                              >
                                <Send className="w-3 h-3" />
                                Remind
                              </button>
                            ) : (
                              <span className="text-[10px] text-emerald-600 font-bold">Paid Receipt</span>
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
