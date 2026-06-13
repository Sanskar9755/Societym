"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  Wallet, 
  Plus, 
  Trash2, 
  X, 
  CheckCircle, 
  AlertCircle, 
  IndianRupee, 
  Calendar, 
  Tag,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Percent
} from "lucide-react";

export default function ExpensesManagement() {
  const { database, currentUser, currentSociety, createExpense, deleteExpense } = useDB();
  const router = useRouter();

  // Dialog state
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Field states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"Salary" | "Utility" | "Repairs" | "Events" | "Other">("Utility");
  const [amount, setAmount] = useState(1000);
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));
  const [paidTo, setPaidTo] = useState("");

  // Toast notification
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

  // Filter bills & expenses
  const societyBills = database.bills.filter(b => b.societyId === societyId && b.status === "Paid");
  const collections = societyBills.reduce((sum, b) => sum + b.amount, 0);

  const expensesList = (database.expenses || [])
    .filter(e => e.societyId === societyId)
    .sort((a, b) => new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime());
  
  const totalExpenses = expensesList.reduce((sum, e) => sum + e.amount, 0);
  const netSavings = collections - totalExpenses;
  const savingsRate = collections > 0 ? Math.round((netSavings / collections) * 100) : 0;

  // Category breakdown
  const categoryBreakdown: { [key: string]: number } = {
    Salary: 0,
    Utility: 0,
    Repairs: 0,
    Events: 0,
    Other: 0
  };
  expensesList.forEach(e => {
    categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
  });

  // Handle Form Submit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Expense Title is required!");
      return;
    }

    createExpense({
      societyId,
      title,
      category,
      amount,
      expenseDate,
      paidTo: paidTo.trim() || undefined
    });

    showToast("success", `Expense '${title}' logged successfully.`);
    setIsFormOpen(false);
    
    // Reset fields
    setTitle("");
    setCategory("Utility");
    setAmount(1000);
    setExpenseDate(new Date().toISOString().slice(0, 10));
    setPaidTo("");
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
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Society Expense Tracker</h2>
            <p className="text-xs font-semibold text-slate-400">Log expenditures and audit society cash flow reserves</p>
          </div>
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Log New Expense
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Total Income (Paid Maintenance)</span>
                <span className="text-xl font-black text-emerald-600 block">₹{collections.toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ArrowUpRight className="w-6 h-6" />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Total Expenses</span>
                <span className="text-xl font-black text-rose-600 block">₹{totalExpenses.toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <ArrowDownRight className="w-6 h-6" />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Net Savings (Reserves)</span>
                <span className={`text-xl font-black block ${netSavings >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  ₹{netSavings.toLocaleString()}
                </span>
              </div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                netSavings >= 0 ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600" : "bg-rose-50 dark:bg-rose-950/40 text-rose-600"
              }`}>
                <Wallet className="w-6 h-6" />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Savings Rate</span>
                <span className={`text-xs font-bold ${savingsRate >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-600'}`}>{savingsRate}%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${savingsRate >= 0 ? 'bg-gradient-to-r from-indigo-600 to-sky-500' : 'bg-rose-600'}`}
                  style={{ width: `${Math.max(0, Math.min(100, savingsRate))}%` }}
                />
              </div>
            </div>

          </div>

          {/* Expense table & category breakdown grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Expense Ledger */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                Expenditure Ledger
              </h3>
              
              {expensesList.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs font-medium">
                  No expenses logged for this society yet. Click "Log New Expense" to create one.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-2.5 px-3">Expense Title</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Paid To</th>
                        <th className="py-2.5 px-3 text-right">Amount</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs font-semibold">
                      {expensesList.map((exp) => (
                        <tr key={exp.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                          <td className="py-4 px-3 text-slate-900 dark:text-white font-bold">{exp.title}</td>
                          <td className="py-4 px-3">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase border border-slate-200/10 ${
                              exp.category === "Salary" ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400" :
                              exp.category === "Utility" ? "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400" :
                              exp.category === "Repairs" ? "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400" :
                              exp.category === "Events" ? "bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400" :
                              "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                            }`}>
                              <Tag className="w-2.5 h-2.5" />
                              {exp.category}
                            </span>
                          </td>
                          <td className="py-4 px-3 text-slate-400 font-medium">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {new Date(exp.expenseDate).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                              })}
                            </span>
                          </td>
                          <td className="py-4 px-3 text-slate-500 font-medium">{exp.paidTo || "N/A"}</td>
                          <td className="py-4 px-3 text-right text-rose-600 font-bold">
                            ₹{exp.amount.toLocaleString()}
                          </td>
                          <td className="py-4 px-3 text-right">
                            <button
                              onClick={() => {
                                if (confirm(`Delete expense "${exp.title}"?`)) {
                                  deleteExpense(exp.id);
                                  showToast("success", `Expense '${exp.title}' deleted.`);
                                }
                              }}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 px-2 py-2 rounded-xl border border-rose-100/10 hover:bg-rose-100/40 transition-colors cursor-pointer"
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

            {/* Category breakdown visual representation */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col gap-6">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Category Breakdown</h3>
              
              <div className="space-y-4 font-semibold text-xs text-slate-600 dark:text-slate-300">
                {Object.keys(categoryBreakdown).map(cat => {
                  const amt = categoryBreakdown[cat];
                  const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                  const colors: { [key: string]: string } = {
                    Salary: "bg-indigo-500",
                    Utility: "bg-amber-500",
                    Repairs: "bg-rose-500",
                    Events: "bg-purple-500",
                    Other: "bg-slate-500"
                  };
                  return (
                    <div key={cat} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{cat}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400">₹{amt.toLocaleString()}</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9px] font-bold">{pct}%</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${colors[cat]}`} 
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* Log Expense Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md glass-panel rounded-3xl shadow-2xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden flex flex-col">
            
            <div className="p-6 border-b border-slate-200/40 dark:border-slate-800/40 bg-slate-100/50 dark:bg-slate-900/30 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 dark:text-white">Log Society Expenditure</h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-200/50 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Expense Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Garden cleanup, elevator repairs"
                  className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Expense Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white dark:bg-slate-900"
                  >
                    <option value="Utility">Utility Bills</option>
                    <option value="Repairs">Repairs & Maintenance</option>
                    <option value="Salary">Staff Salaries</option>
                    <option value="Events">Events / Functions</option>
                    <option value="Other">Other Expenses</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Amount (INR)</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(parseInt(e.target.value))}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Paid To / Recipient</label>
                  <input
                    type="text"
                    value={paidTo}
                    onChange={(e) => setPaidTo(e.target.value)}
                    placeholder="e.g. Otis Lift, Ramesh Kumar"
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                  />
                </div>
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
                  Log Expense
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
