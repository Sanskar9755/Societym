"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../context/db-context";
import { Sidebar } from "../../components/sidebar";
import { 
  Building,
  CreditCard, 
  Receipt, 
  CheckCircle, 
  AlertCircle, 
  IndianRupee, 
  User, 
  History, 
  Lock,
  Mail,
  Phone,
  Wallet,
  ArrowRight,
  Loader2,
  QrCode
} from "lucide-react";
import Link from "next/link";

export default function OwnerDashboard() {
  const { database, currentUser, currentSociety, updateOwner, processPayment, login } = useDB();
  const router = useRouter();

  // Active bill selected for payment
  const [activeBill, setActiveBill] = useState<any | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "NetBanking">("UPI");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [newReceiptId, setNewReceiptId] = useState("");

  // Profile Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [profileMessage, setProfileMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Authentication check
  useEffect(() => {
    if (!currentUser || currentUser.role !== "owner") {
      router.push("/login");
    } else {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setMobile(currentUser.mobile);
      setPassword(currentUser.password || "");
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role !== "owner" || !currentUser.apartmentId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        Loading resident dashboard...
      </div>
    );
  }

  // Filter bills and payments
  const residentBills = database.bills
    .filter(b => b.apartmentId === currentUser.apartmentId)
    .sort((a, b) => {
      // Sort by year desc, then month desc
      if (b.year !== a.year) return b.year - a.year;
      const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      return months.indexOf(b.month) - months.indexOf(a.month);
    });

  const residentPayments = database.payments
    .filter(p => p.ownerId === currentUser.id && p.status === "Success")
    .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());

  // KPIs
  const dueBills = residentBills.filter(b => b.status === "Due");
  const currentDueAmount = dueBills.reduce((sum, b) => sum + b.amount, 0);
  const totalPaidAmount = residentBills.filter(b => b.status === "Paid").reduce((sum, b) => sum + b.amount, 0);
  
  const lastPayment = residentPayments[0] || null;
  const lastPaymentBill = lastPayment ? database.bills.find(b => b.id === lastPayment.billId) : null;

  const paymentStatus = currentDueAmount > 0 ? "Due" : "All Paid";

  // Handle Profile Update
  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);

    if (!name.trim() || !email.trim() || !mobile.trim() || !password.trim()) {
      setProfileMessage({ type: "error", text: "All fields are required." });
      return;
    }

    try {
      updateOwner(currentUser.id, { name, email, mobile, password });
      
      // Refresh current user session
      login(email);
      
      setProfileMessage({ type: "success", text: "Profile updated successfully." });
      setTimeout(() => setProfileMessage(null), 3000);
    } catch (err) {
      setProfileMessage({ type: "error", text: "Failed to update profile." });
    }
  };

  // Open payment dialog
  const triggerPayment = (bill: any) => {
    setActiveBill(bill);
    setPaymentMethod("UPI");
    setUpiId(`${currentUser.name.toLowerCase().replace(/\s+/g, "")}@okaxis`);
    setCardNumber("4111 2222 3333 4444");
    setCardExpiry("12/28");
    setCardCvv("123");
    setPaymentSuccess(false);
    setNewReceiptId("");
  };

  // Confirm simulated payment
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBill) return;

    setProcessing(true);

    setTimeout(() => {
      const res = processPayment(activeBill.id, paymentMethod);
      if (res.success) {
        setPaymentSuccess(true);
        setNewReceiptId(res.receiptId);
        setProcessing(false);
      } else {
        alert("Payment simulation failed. Please try again.");
        setProcessing(false);
      }
    }, 1500);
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
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Resident Dashboard</h2>
            <p className="text-xs font-semibold text-slate-400">Welcome back, {currentUser.name}</p>
          </div>
          {currentSociety && (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/20 dark:border-slate-800/30">
              <Building className="w-4 h-4 text-indigo-500" />
              <span>{currentSociety.name} — Flat {residentBills[0]?.apartmentId ? database.apartments.find(a => a.id === currentUser.apartmentId)?.apartmentNumber : "N/A"}</span>
            </div>
          )}
        </header>

        {/* Inner Content */}
        <div className="flex-1 p-8 space-y-8 relative z-10 max-w-6xl w-full mx-auto">
          
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: Current Due */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Current Due</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">
                  ₹{currentDueAmount.toLocaleString()}
                </span>
              </div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${
                currentDueAmount > 0 
                  ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400" 
                  : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
              }`}>
                <Wallet className="w-6 h-6" />
              </div>
            </div>

            {/* Card 2: Last Payment */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Last Payment</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">
                  {lastPayment ? `₹${lastPayment.amount.toLocaleString()}` : "₹0"}
                </span>
                {lastPayment && lastPaymentBill && (
                  <span className="text-[10px] font-bold text-slate-400">
                    For {lastPaymentBill.month} {lastPaymentBill.year}
                  </span>
                )}
              </div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner">
                <Receipt className="w-6 h-6" />
              </div>
            </div>

            {/* Card 3: Total Paid */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Total Paid (All Time)</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">
                  ₹{totalPaidAmount.toLocaleString()}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
                <IndianRupee className="w-6 h-6" />
              </div>
            </div>

            {/* Card 4: Payment Status */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Account Status</span>
                <span className={`text-xl font-black block ${
                  paymentStatus === "All Paid" ? "text-emerald-600" : "text-rose-600"
                }`}>
                  {paymentStatus === "All Paid" ? "All Clear" : "Pending Action"}
                </span>
              </div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${
                paymentStatus === "All Paid" 
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400" 
                  : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400"
              }`}>
                {paymentStatus === "All Paid" ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
              </div>
            </div>

          </div>

          {/* Maintenance Invoices & Profile grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Invoices List */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Receipt className="w-5 h-5 text-indigo-500" />
                Maintenance Invoices
              </h3>
              
              {residentBills.length === 0 ? (
                <div className="text-center py-12 text-slate-400 font-medium text-xs">
                  No invoices generated for this apartment yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-4">Billing Month</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Due Date</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs font-semibold">
                      {residentBills.map((bill) => {
                        // Find receipt
                        const payment = database.payments.find(p => p.billId === bill.id && p.status === "Success");
                        const receipt = payment ? database.receipts.find(r => r.paymentId === payment.id) : null;

                        return (
                          <tr key={bill.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                            <td className="py-4 px-4 text-slate-900 dark:text-white font-bold">
                              {bill.month} {bill.year}
                            </td>
                            <td className="py-4 px-4 text-slate-700 dark:text-slate-300">
                              ₹{bill.amount.toLocaleString()}
                            </td>
                            <td className="py-4 px-4 text-slate-400 font-medium">
                              {new Date(bill.dueDate).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                              })}
                            </td>
                            <td className="py-4 px-4">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                bill.status === "Paid"
                                  ? "bg-emerald-50 dark:bg-emerald-950/35 text-emerald-600 dark:text-emerald-400"
                                  : "bg-rose-50 dark:bg-rose-950/35 text-rose-600 dark:text-rose-400"
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  bill.status === "Paid" ? "bg-emerald-500" : "bg-rose-500"
                                }`} />
                                {bill.status}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right">
                              {bill.status === "Paid" ? (
                                receipt ? (
                                  <Link
                                    href={`/owner/receipt/${receipt.id}`}
                                    className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/35 px-2.5 py-1.5 rounded-xl border border-indigo-100/10 hover:bg-indigo-100/40 transition-colors"
                                  >
                                    View Receipt
                                  </Link>
                                ) : (
                                  <span className="text-[10px] text-slate-400">Processed</span>
                                )
                              ) : (
                                <button
                                  onClick={() => triggerPayment(bill)}
                                  className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-xl shadow-md shadow-indigo-600/10 transition-colors cursor-pointer"
                                >
                                  Pay Now
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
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

            {/* Profile Update Panel */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between">
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-500" />
                  Resident Profile
                </h3>

                {profileMessage && (
                  <div className={`p-3 rounded-xl text-xs font-semibold border ${
                    profileMessage.type === "success" 
                      ? "bg-emerald-50 border-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-950/30 dark:text-emerald-400"
                      : "bg-rose-50 border-rose-100 text-rose-600 dark:bg-rose-950/20 dark:border-rose-950/30 dark:text-rose-400"
                  }`}>
                    {profileMessage.text}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full glass-input pl-9 pr-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full glass-input pl-9 pr-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Mobile Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="text"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="w-full glass-input pl-9 pr-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full glass-input pl-9 pr-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/15 cursor-pointer mt-4"
                >
                  Save Changes
                </button>
              </form>
            </div>

          </div>

          {/* Transaction History Ledger */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-500" />
              Transaction History
            </h3>

            {residentPayments.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs font-medium">
                No payments completed yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-2.5 px-3">Transaction ID</th>
                      <th className="py-2.5 px-3">For Bill</th>
                      <th className="py-2.5 px-3">Amount Paid</th>
                      <th className="py-2.5 px-3">Method</th>
                      <th className="py-2.5 px-3">Payment Date</th>
                      <th className="py-2.5 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs">
                    {residentPayments.map((pay) => {
                      const bill = database.bills.find(b => b.id === pay.billId);
                      return (
                        <tr key={pay.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors font-medium">
                          <td className="py-3 px-3 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {pay.transactionId}
                          </td>
                          <td className="py-3 px-3 font-bold text-slate-700 dark:text-slate-300">
                            {bill ? `${bill.month} ${bill.year}` : "N/A"}
                          </td>
                          <td className="py-3 px-3 font-black text-emerald-600">
                            ₹{pay.amount.toLocaleString()}
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-400">
                              {pay.paymentMethod}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-400">
                            {new Date(pay.paymentDate).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-0.5 rounded-full border border-emerald-100/10">
                              SUCCESS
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
      </main>

      {/* Payment Gateway Modal (Stripe / Razorpay UI Simulation) */}
      {activeBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg glass-panel rounded-3xl shadow-2xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden flex flex-col">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200/40 dark:border-slate-800/40 bg-slate-100/50 dark:bg-slate-900/30 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white">Payment Checkout</h3>
                <span className="text-xs font-semibold text-slate-400">Invoice for {activeBill.month} {activeBill.year}</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-slate-400 block uppercase">Amount Due</span>
                <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">₹{activeBill.amount.toLocaleString()}</span>
              </div>
            </div>

            {/* Modal Body */}
            {paymentSuccess ? (
              <div className="p-8 text-center space-y-6 flex-1 flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center animate-bounce">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white">Payment Received!</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                    Simulated transaction completed successfully. Multi-channel receipt alerts have been dispatched.
                  </p>
                </div>
                <div className="pt-2 flex w-full gap-3">
                  <button
                    onClick={() => {
                      setActiveBill(null);
                      setPaymentSuccess(false);
                    }}
                    className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    Back to Dashboard
                  </button>
                  <Link
                    href={`/owner/receipt/${newReceiptId}`}
                    onClick={() => {
                      setActiveBill(null);
                      setPaymentSuccess(false);
                    }}
                    className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white text-center shadow-lg shadow-indigo-600/10 transition-colors"
                  >
                    View Receipt PDF
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePaymentSubmit} className="p-6 space-y-6 flex-1">
                
                {/* Method selector tabs */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("UPI")}
                    className={`py-3 px-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      paymentMethod === "UPI"
                        ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400"
                        : "border-slate-200/60 dark:border-slate-800/40 text-slate-400 hover:text-slate-600 hover:border-slate-300 dark:hover:text-slate-300"
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">UPI / Razorpay</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("Card")}
                    className={`py-3 px-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      paymentMethod === "Card"
                        ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400"
                        : "border-slate-200/60 dark:border-slate-800/40 text-slate-400 hover:text-slate-600 hover:border-slate-300 dark:hover:text-slate-300"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Card / Stripe</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("NetBanking")}
                    className={`py-3 px-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      paymentMethod === "NetBanking"
                        ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400"
                        : "border-slate-200/60 dark:border-slate-800/40 text-slate-400 hover:text-slate-600 hover:border-slate-300 dark:hover:text-slate-300"
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">NetBanking</span>
                  </button>
                </div>

                {/* Form fields based on selected method */}
                <div className="space-y-4 py-2 border-t border-b border-slate-200/20 dark:border-slate-800/20">
                  {paymentMethod === "UPI" && (
                    <div className="space-y-3">
                      <div className="p-4 rounded-xl bg-slate-100/60 dark:bg-slate-900/50 border border-slate-200/20 dark:border-slate-800/30 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-500">Fast Scan QR Simulator</span>
                        <div className="w-8 h-8 bg-slate-800 rounded flex items-center justify-center text-white font-mono text-[10px]">
                          QR
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">UPI ID</label>
                        <input
                          type="text"
                          required
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="username@upi"
                          className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === "Card" && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Card Number</label>
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4111 2222 3333 4444"
                          className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Expiry Date</label>
                          <input
                            type="text"
                            required
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">CVV</label>
                          <input
                            type="password"
                            required
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="123"
                            className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "NetBanking" && (
                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Select Bank</label>
                      <select className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none dark:text-white dark:bg-slate-900">
                        <option>State Bank of India (SBI)</option>
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>Axis Bank</option>
                        <option>Kotak Mahindra Bank</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Footer buttons */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => setActiveBill(null)}
                    className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={processing}
                    className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Authorize Payment
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
