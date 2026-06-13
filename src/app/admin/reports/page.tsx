"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  Building2, 
  FilePieChart, 
  Download, 
  Printer, 
  AlertTriangle,
  CheckCircle,
  IndianRupee,
  Calendar,
  Filter,
  Users,
  Search,
  Bell,
  ArrowUpDown
} from "lucide-react";

type ReportTab = "collection" | "defaulter" | "payment";

export default function ReportsPage() {
  const { database, currentUser, currentSociety, sendReminder } = useDB();
  const router = useRouter();

  // Tabs
  const [activeTab, setActiveTab] = useState<ReportTab>("collection");

  // Filters - Collection Report
  const [collectionTimeframe, setCollectionTimeframe] = useState<"Monthly" | "Quarterly" | "Yearly">("Monthly");
  const [collectionMonth, setCollectionMonth] = useState("June");
  const [collectionYear, setCollectionYear] = useState(2026);
  const [collectionQuarter, setCollectionQuarter] = useState<"Q1" | "Q2" | "Q3" | "Q4">("Q2");

  // Filters - Payment Report
  const [paymentFilterType, setPaymentFilterType] = useState<"all" | "date" | "apartment">("all");
  const [paymentStartDate, setPaymentStartDate] = useState("2026-05-01");
  const [paymentEndDate, setPaymentEndDate] = useState("2026-06-30");
  const [paymentApartmentId, setPaymentApartmentId] = useState("all");

  // Search/Sort Defaulter Report
  const [defaulterSearch, setDefaulterSearch] = useState("");
  const [reminderSentMap, setReminderSentMap] = useState<{ [key: string]: boolean }>({});

  // Auth protection check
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

  // Filter entities by current society
  const societyApartments = database.apartments.filter(a => a.societyId === societyId);
  const societyBills = database.bills.filter(b => b.societyId === societyId);
  const societyBillsMap = new Map(societyBills.map(b => [b.id, b]));
  const societyPayments = database.payments.filter(p => p.status === "Success" && societyBillsMap.has(p.billId));

  // --- REPORT GENERATION LOGIC ---

  // 1. COLLECTION REPORT DATA
  const getCollectionReportData = () => {
    let filteredBills = societyBills;

    if (collectionTimeframe === "Monthly") {
      filteredBills = societyBills.filter(b => b.month === collectionMonth && b.year === collectionYear);
    } else if (collectionTimeframe === "Quarterly") {
      const qMonths: { [key: string]: string[] } = {
        Q1: ["January", "February", "March"],
        Q2: ["April", "May", "June"],
        Q3: ["July", "August", "September"],
        Q4: ["October", "November", "December"]
      };
      const allowedMonths = qMonths[collectionQuarter];
      filteredBills = societyBills.filter(b => allowedMonths.includes(b.month) && b.year === collectionYear);
    } else if (collectionTimeframe === "Yearly") {
      filteredBills = societyBills.filter(b => b.year === collectionYear);
    }

    const totalGenerated = filteredBills.reduce((sum, b) => sum + b.amount, 0);
    const paidBills = filteredBills.filter(b => b.status === "Paid");
    const totalCollected = paidBills.reduce((sum, b) => sum + b.amount, 0);
    const totalPending = filteredBills.filter(b => b.status === "Due").reduce((sum, b) => sum + b.amount, 0);
    
    const countTotal = filteredBills.length;
    const countPaid = paidBills.length;
    const countPending = countTotal - countPaid;
    const rate = totalGenerated > 0 ? Math.round((totalCollected / totalGenerated) * 100) : 0;

    return {
      totalGenerated,
      totalCollected,
      totalPending,
      countTotal,
      countPaid,
      countPending,
      rate,
      billsList: filteredBills
    };
  };

  // 2. DEFAULTER REPORT DATA
  const getDefaulterReportData = () => {
    // Group unpaid bills by apartment
    const defaulterMap: { [aptId: string]: { aptNumber: string; ownerName: string; dueAmount: number; pendingMonths: string[]; billIds: string[] } } = {};

    societyBills.forEach(b => {
      if (b.status === "Due") {
        const apt = societyApartments.find(a => a.id === b.apartmentId);
        if (apt && apt.status === "Occupied" && apt.ownerId) {
          const owner = database.users.find(u => u.id === apt.ownerId);
          if (owner) {
            if (!defaulterMap[apt.id]) {
              defaulterMap[apt.id] = {
                aptNumber: apt.apartmentNumber,
                ownerName: owner.name,
                dueAmount: 0,
                pendingMonths: [],
                billIds: []
              };
            }
            defaulterMap[apt.id].dueAmount += b.amount;
            defaulterMap[apt.id].pendingMonths.push(`${b.month} ${b.year}`);
            defaulterMap[apt.id].billIds.push(b.id);
          }
        }
      }
    });

    return Object.values(defaulterMap)
      .filter(d => d.ownerName.toLowerCase().includes(defaulterSearch.toLowerCase()) || d.aptNumber.toLowerCase().includes(defaulterSearch.toLowerCase()))
      .sort((a, b) => b.dueAmount - a.dueAmount);
  };

  // 3. PAYMENT REPORT DATA
  const getPaymentReportData = () => {
    let filteredPayments = societyPayments;

    if (paymentFilterType === "date") {
      const start = new Date(paymentStartDate).getTime();
      const end = new Date(paymentEndDate).getTime() + 86400000; // include end date full day
      filteredPayments = societyPayments.filter(p => {
        const date = new Date(p.paymentDate).getTime();
        return date >= start && date <= end;
      });
    } else if (paymentFilterType === "apartment" && paymentApartmentId !== "all") {
      filteredPayments = societyPayments.filter(p => {
        const bill = societyBillsMap.get(p.billId);
        return bill?.apartmentId === paymentApartmentId;
      });
    }

    // Sort by date descending
    return filteredPayments.sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());
  };

  // --- EXPORT FUNCTIONS ---

  // Export CSV / Excel Simulator
  const handleExportCSV = () => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = "";

    if (activeTab === "collection") {
      const data = getCollectionReportData();
      filename = `Collection_Report_${collectionTimeframe}_${collectionQuarter || collectionMonth}_${collectionYear}.csv`;
      headers = ["Bill ID", "Flat Number", "Resident", "Billing Cycle", "Amount", "Due Date", "Status"];
      rows = data.billsList.map(b => {
        const apt = societyApartments.find(a => a.id === b.apartmentId);
        const owner = apt?.ownerId ? database.users.find(u => u.id === apt.ownerId) : null;
        return [
          b.id,
          apt?.apartmentNumber || "N/A",
          owner?.name || "Vacant",
          `${b.month} ${b.year}`,
          b.amount.toString(),
          b.dueDate,
          b.status
        ];
      });
    } else if (activeTab === "defaulter") {
      filename = `Defaulters_Report_${new Date().toISOString().slice(0, 10)}.csv`;
      headers = ["Flat Number", "Owner Name", "Due Amount (INR)", "Pending Months Count", "Pending Months List"];
      rows = getDefaulterReportData().map(d => [
        d.aptNumber,
        d.ownerName,
        d.dueAmount.toString(),
        d.pendingMonths.length.toString(),
        d.pendingMonths.join(" | ")
      ]);
    } else if (activeTab === "payment") {
      filename = `Payments_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
      headers = ["Transaction ID", "Flat Number", "Owner Name", "Amount (INR)", "Method", "Date", "Status"];
      rows = getPaymentReportData().map(p => {
        const bill = societyBillsMap.get(p.billId);
        const apt = societyApartments.find(a => a.id === bill?.apartmentId);
        const owner = database.users.find(u => u.id === p.ownerId);
        return [
          p.transactionId,
          apt?.apartmentNumber || "N/A",
          owner?.name || "Unknown",
          p.amount.toString(),
          p.paymentMethod,
          new Date(p.paymentDate).toLocaleDateString("en-IN"),
          p.status
        ];
      });
    }

    // Build CSV Content
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print PDF Trigger
  const handlePrintReport = () => {
    window.print();
  };

  // Send whatsapp simulated notifications
  const handleTriggerReminder = (flatId: string, billIds: string[]) => {
    billIds.forEach(id => sendReminder(id));
    setReminderSentMap(prev => ({ ...prev, [flatId]: true }));
    setTimeout(() => {
      setReminderSentMap(prev => ({ ...prev, [flatId]: false }));
    }, 4000);
  };

  const collectionData = getCollectionReportData();
  const defaulterData = getDefaulterReportData();
  const paymentData = getPaymentReportData();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans">
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col relative">
        <div className="gradient-blob w-96 h-96 bg-indigo-500/5 top-[10%] right-[10%] no-print" />

        {/* Header */}
        <header className="sticky top-0 z-20 glass-panel border-b border-slate-200/50 dark:border-slate-800/50 px-8 py-5 flex items-center justify-between no-print">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Financial Audits & Reports</h2>
            <p className="text-xs font-semibold text-slate-400">Reports ledger for {currentSociety.name}</p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-400" />
              Export CSV
            </button>
            <button
              onClick={handlePrintReport}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/10 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Report
            </button>
          </div>
        </header>

        {/* PRINT HEADER - ONLY VISIBLE WHEN PRINTING */}
        <div className="hidden print:block w-full text-center border-b border-slate-300 pb-6 mb-8 text-black bg-white">
          <h1 className="text-2xl font-black">{currentSociety.name} - Reports Registry</h1>
          <p className="text-sm text-slate-600 mt-1">{currentSociety.address}, {currentSociety.city}</p>
          <p className="text-xs text-slate-400 mt-0.5">Generated on {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
          <h2 className="text-lg font-bold uppercase tracking-wider mt-4 text-indigo-700">
            {activeTab === "collection" ? `Collection Report (${collectionTimeframe})` : activeTab === "defaulter" ? "Accounts Defaulters list" : "Payments Received Audit Ledger"}
          </h2>
        </div>

        {/* Inner Content */}
        <div className="flex-1 p-8 space-y-6 relative z-10 max-w-6xl w-full mx-auto">
          
          {/* Tab Selector Buttons (Hidden on Print) */}
          <div className="flex border-b border-slate-200/40 dark:border-slate-800/40 pb-px gap-6 no-print">
            <button
              onClick={() => setActiveTab("collection")}
              className={`py-3.5 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "collection"
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <FilePieChart className="w-4 h-4" />
              Collection Report
            </button>
            <button
              onClick={() => setActiveTab("defaulter")}
              className={`py-3.5 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "defaulter"
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              Defaulter Register
            </button>
            <button
              onClick={() => setActiveTab("payment")}
              className={`py-3.5 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "payment"
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <IndianRupee className="w-4 h-4" />
              Payment Ledger
            </button>
          </div>

          {/* ================= COLLECTION REPORT VIEW ================= */}
          {activeTab === "collection" && (
            <div className="space-y-6">
              
              {/* Filter Row (Hidden on Print) */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 flex flex-wrap items-center justify-between gap-4 no-print text-xs font-semibold">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/20 dark:border-slate-800/30">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-slate-500">Group By:</span>
                    <select
                      value={collectionTimeframe}
                      onChange={(e) => setCollectionTimeframe(e.target.value as any)}
                      className="bg-transparent focus:outline-none dark:text-white dark:bg-slate-900 cursor-pointer font-bold"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Yearly">Yearly</option>
                    </select>
                  </div>

                  {collectionTimeframe === "Monthly" && (
                    <div className="flex gap-2">
                      <select
                        value={collectionMonth}
                        onChange={(e) => setCollectionMonth(e.target.value)}
                        className="glass-input px-3 py-1.5 rounded-lg text-slate-700 dark:text-white dark:bg-slate-900 font-bold"
                      >
                        {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {collectionTimeframe === "Quarterly" && (
                    <div>
                      <select
                        value={collectionQuarter}
                        onChange={(e) => setCollectionQuarter(e.target.value as any)}
                        className="glass-input px-3 py-1.5 rounded-lg text-slate-700 dark:text-white dark:bg-slate-900 font-bold"
                      >
                        <option value="Q1">Q1 (Jan - Mar)</option>
                        <option value="Q2">Q2 (Apr - Jun)</option>
                        <option value="Q3">Q3 (Jul - Sep)</option>
                        <option value="Q4">Q4 (Oct - Dec)</option>
                      </select>
                    </div>
                  )}

                  <select
                    value={collectionYear}
                    onChange={(e) => setCollectionYear(parseInt(e.target.value))}
                    className="glass-input px-3 py-1.5 rounded-lg text-slate-700 dark:text-white dark:bg-slate-900 font-bold"
                  >
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                  </select>
                </div>

                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Timeframe: {collectionTimeframe === "Monthly" ? `${collectionMonth} ${collectionYear}` : collectionTimeframe === "Quarterly" ? `${collectionQuarter} ${collectionYear}` : `${collectionYear}`}
                </div>
              </div>

              {/* Stats Cards Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Total Billed</span>
                  <span className="text-xl font-black text-slate-950 dark:text-white">₹{collectionData.totalGenerated.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-400 block mt-1">{collectionData.countTotal} total bills generated</span>
                </div>
                <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Amount Collected</span>
                  <span className="text-xl font-black text-emerald-600">₹{collectionData.totalCollected.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-400 block mt-1">{collectionData.countPaid} invoices cleared</span>
                </div>
                <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Amount Due (Outstanding)</span>
                  <span className="text-xl font-black text-rose-600">₹{collectionData.totalPending.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-400 block mt-1">{collectionData.countPending} invoices unpaid</span>
                </div>
                <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Collection Rate</span>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{collectionData.rate}%</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-indigo-600 to-sky-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${collectionData.rate}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Detailed Billing Registry</h3>
                {collectionData.billsList.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">No matching bill records found.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <th className="py-2.5 px-3">Flat</th>
                          <th className="py-2.5 px-3">Resident Owner</th>
                          <th className="py-2.5 px-3">Billing Month</th>
                          <th className="py-2.5 px-3 text-right">Amount</th>
                          <th className="py-2.5 px-3">Due Date</th>
                          <th className="py-2.5 px-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs">
                        {collectionData.billsList.map((b) => {
                          const apt = societyApartments.find(a => a.id === b.apartmentId);
                          const owner = apt?.ownerId ? database.users.find(u => u.id === apt.ownerId) : null;
                          return (
                            <tr key={b.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors font-medium">
                              <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{apt?.apartmentNumber || "N/A"}</td>
                              <td className="py-3 px-3 text-slate-600 dark:text-slate-400">{owner?.name || <span className="text-slate-400 italic">Vacant</span>}</td>
                              <td className="py-3 px-3 text-slate-400">{b.month} {b.year}</td>
                              <td className="py-3 px-3 text-right font-bold">₹{b.amount.toLocaleString()}</td>
                              <td className="py-3 px-3 text-slate-400">{new Date(b.dueDate).toLocaleDateString("en-IN")}</td>
                              <td className="py-3 px-3 text-right">
                                <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  b.status === "Paid" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400" : "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400"
                                }`}>
                                  {b.status}
                                </span>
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
          )}

          {/* ================= DEFAULTER REGISTER VIEW ================= */}
          {activeTab === "defaulter" && (
            <div className="space-y-6">
              
              {/* Search Bar (Hidden on Print) */}
              <div className="glass-panel p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between no-print text-xs">
                <div className="relative w-full max-w-md">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={defaulterSearch}
                    onChange={(e) => setDefaulterSearch(e.target.value)}
                    placeholder="Search by owner name or flat number..."
                    className="w-full glass-input pl-9 pr-4 py-2.5 rounded-xl focus:outline-none dark:text-white"
                  />
                </div>
                <div className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">
                  Total Defaulters: {defaulterData.length}
                </div>
              </div>

              {/* Data Table */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Housing Society Defaulter Registry</h3>
                {defaulterData.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">No residents meet defaulter criteria.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <th className="py-2.5 px-3">Flat</th>
                          <th className="py-2.5 px-3">Owner Name</th>
                          <th className="py-2.5 px-3 text-right">Outstanding Balance</th>
                          <th className="py-2.5 px-3 text-center">Overdue Months</th>
                          <th className="py-2.5 px-3">Pending Cycles</th>
                          <th className="py-2.5 px-3 text-right no-print">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs">
                        {defaulterData.map((d) => {
                          const isSent = reminderSentMap[d.aptNumber];
                          return (
                            <tr key={d.aptNumber} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors font-medium">
                              <td className="py-4 px-3 font-bold text-slate-900 dark:text-white">{d.aptNumber}</td>
                              <td className="py-4 px-3 font-semibold text-slate-600 dark:text-slate-400">{d.ownerName}</td>
                              <td className="py-4 px-3 text-right font-black text-rose-600">₹{d.dueAmount.toLocaleString()}</td>
                              <td className="py-4 px-3 text-center font-bold text-slate-500">{d.pendingMonths.length}</td>
                              <td className="py-4 px-3 text-slate-400 font-semibold max-w-xs truncate" title={d.pendingMonths.join(", ")}>
                                {d.pendingMonths.join(", ")}
                              </td>
                              <td className="py-4 px-3 text-right no-print">
                                <button
                                  onClick={() => handleTriggerReminder(d.aptNumber, d.billIds)}
                                  disabled={isSent}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all border cursor-pointer ${
                                    isSent
                                      ? "bg-emerald-50 border-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-950/30 dark:text-emerald-400"
                                      : "bg-indigo-50 border-indigo-100 hover:bg-indigo-100/30 text-indigo-600 dark:bg-indigo-950/30 dark:border-indigo-950/30 dark:text-indigo-400"
                                  }`}
                                >
                                  {isSent ? (
                                    <>
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      Sent WhatsApp
                                    </>
                                  ) : (
                                    <>
                                      <Bell className="w-3.5 h-3.5" />
                                      Send Reminder
                                    </>
                                  )}
                                </button>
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
          )}

          {/* ================= PAYMENT LEDGER VIEW ================= */}
          {activeTab === "payment" && (
            <div className="space-y-6">
              
              {/* Filter controls row (Hidden on Print) */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 flex flex-wrap items-center justify-between gap-4 no-print text-xs font-semibold">
                <div className="flex flex-wrap items-center gap-4">
                  
                  {/* Select Filter Type */}
                  <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/20 dark:border-slate-800/30">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-slate-500">Filter:</span>
                    <select
                      value={paymentFilterType}
                      onChange={(e) => setPaymentFilterType(e.target.value as any)}
                      className="bg-transparent focus:outline-none dark:text-white dark:bg-slate-900 cursor-pointer font-bold"
                    >
                      <option value="all">All Payments</option>
                      <option value="date">Date Range</option>
                      <option value="apartment">By Flat</option>
                    </select>
                  </div>

                  {/* Date range filters */}
                  {paymentFilterType === "date" && (
                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        value={paymentStartDate}
                        onChange={(e) => setPaymentStartDate(e.target.value)}
                        className="glass-input px-3 py-1.5 rounded-lg text-slate-700 dark:text-white dark:bg-slate-900 text-xs"
                      />
                      <span className="text-slate-400">to</span>
                      <input
                        type="date"
                        value={paymentEndDate}
                        onChange={(e) => setPaymentEndDate(e.target.value)}
                        className="glass-input px-3 py-1.5 rounded-lg text-slate-700 dark:text-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                  )}

                  {/* Apartment selector filter */}
                  {paymentFilterType === "apartment" && (
                    <select
                      value={paymentApartmentId}
                      onChange={(e) => setPaymentApartmentId(e.target.value)}
                      className="glass-input px-3 py-1.5 rounded-lg text-slate-700 dark:text-white dark:bg-slate-900 font-bold"
                    >
                      <option value="all">All Flats</option>
                      {societyApartments.map(apt => (
                        <option key={apt.id} value={apt.id}>Flat {apt.apartmentNumber}</option>
                      ))}
                    </select>
                  )}

                </div>

                <div className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">
                  Payments Count: {paymentData.length}
                </div>
              </div>

              {/* Data Table */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Transaction History Log</h3>
                {paymentData.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">No payment transaction records matches the criteria.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <th className="py-2.5 px-3">Transaction ID</th>
                          <th className="py-2.5 px-3">Flat</th>
                          <th className="py-2.5 px-3">Owner</th>
                          <th className="py-2.5 px-3 text-right">Amount Paid</th>
                          <th className="py-2.5 px-3">Method</th>
                          <th className="py-2.5 px-3">Payment Date</th>
                          <th className="py-2.5 px-3 text-right">Receipt ID</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs">
                        {paymentData.map((p) => {
                          const bill = societyBillsMap.get(p.billId);
                          const apt = societyApartments.find(a => a.id === bill?.apartmentId);
                          const owner = database.users.find(u => u.id === p.ownerId);
                          const receipt = database.receipts.find(r => r.paymentId === p.id);

                          return (
                            <tr key={p.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors font-medium">
                              <td className="py-3 px-3 font-mono text-[10px] text-slate-500 dark:text-slate-400">{p.transactionId}</td>
                              <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{apt?.apartmentNumber || "N/A"}</td>
                              <td className="py-3 px-3 text-slate-600 dark:text-slate-400">{owner?.name || "Unknown"}</td>
                              <td className="py-3 px-3 text-right font-bold text-emerald-600">₹{p.amount.toLocaleString()}</td>
                              <td className="py-3 px-3">
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-400">
                                  {p.paymentMethod}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-slate-400">
                                {new Date(p.paymentDate).toLocaleString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric"
                                })}
                              </td>
                              <td className="py-3 px-3 text-right">
                                {receipt ? (
                                  <span className="font-mono text-[10px] text-slate-400">{receipt.receiptNumber}</span>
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
          )}

        </div>
      </main>
    </div>
  );
}
