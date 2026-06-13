"use client";

import React, { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../../context/db-context";
import { 
  Printer, 
  Mail, 
  ArrowLeft, 
  Building, 
  CheckCircle2, 
  FileText,
  IndianRupee,
  Calendar,
  CreditCard,
  Hash
} from "lucide-react";
import Link from "next/link";

interface ReceiptPageProps {
  params: Promise<{ id: string }>;
}

export default function ReceiptPage({ params }: ReceiptPageProps) {
  const { id } = use(params);
  const { database, currentUser } = useDB();
  const router = useRouter();
  
  const [emailSent, setEmailSent] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);

  // Authentication & Receipt lookup
  const receipt = database.receipts.find(r => r.id === id);
  const payment = receipt ? database.payments.find(p => p.id === receipt.paymentId) : null;
  const bill = payment ? database.bills.find(b => b.id === payment.billId) : null;
  const society = bill ? database.societies.find(s => s.id === bill.societyId) : null;
  const apartment = bill ? database.apartments.find(a => a.id === bill.apartmentId) : null;
  const owner = payment ? database.users.find(u => u.id === payment.ownerId) : null;

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        Checking authorization...
      </div>
    );
  }

  if (!receipt || !payment || !bill || !society || !apartment || !owner) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center gap-4 text-slate-500">
        <FileText className="w-12 h-12 text-slate-300" />
        <p className="font-bold text-sm">Receipt details not found or incomplete.</p>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleEmailReceipt = () => {
    setSendingEmail(true);
    setTimeout(() => {
      setSendingEmail(false);
      setEmailSent(true);
      setTimeout(() => setEmailSent(false), 3000);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 relative font-sans flex flex-col items-center">
      {/* Decorative Blob (Hidden on Print) */}
      <div className="gradient-blob w-96 h-96 bg-indigo-500/5 top-[10%] left-[10%] no-print" />

      {/* Navigation & Controls Bar (Hidden on Print) */}
      <div className="w-full max-w-3xl flex items-center justify-between mb-8 no-print z-10">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <div className="flex gap-3">
          <button
            onClick={handleEmailReceipt}
            disabled={sendingEmail}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            <Mail className="w-4 h-4 text-slate-400" />
            {sendingEmail ? "Sending..." : "Email Receipt"}
          </button>
          
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/10 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Email Alert Banner (Hidden on Print) */}
      {emailSent && (
        <div className="w-full max-w-3xl mb-4 p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm animate-fade-in no-print">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          Receipt copy sent to {owner.email} successfully!
        </div>
      )}

      {/* Printable Receipt Card */}
      <div className="w-full max-w-3xl glass-panel p-8 sm:p-12 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl print-container z-10 bg-white dark:bg-slate-950">
        
        {/* Receipt Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-8 gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center shadow-md shadow-indigo-500/10">
                <Building className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-600 to-sky-400 bg-clip-text text-transparent">
                SocietyM
              </span>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white">{society.name}</h1>
              <p className="text-xs text-slate-400 font-semibold">{society.address}, {society.city}, {society.state} - {society.pinCode}</p>
            </div>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <span className="inline-block text-[10px] px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-100/10 text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">
              PAYMENT RECEIPT
            </span>
            <div className="text-xs text-slate-500 font-semibold pt-1">
              <span className="text-slate-400">Receipt No:</span> {receipt.receiptNumber}
            </div>
            <div className="text-xs text-slate-500 font-semibold">
              <span className="text-slate-400">Date:</span> {new Date(receipt.generatedAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
              })}
            </div>
          </div>
        </div>

        {/* Invoice Info Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-8 border-b border-slate-200/40 dark:border-slate-800/40 text-xs font-semibold">
          
          {/* Bill To */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Received From (Resident)</span>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{owner.name}</div>
              <div className="text-slate-500 font-medium">Flat Number: {apartment.apartmentNumber} (Floor {apartment.floor}, Wing {apartment.wing})</div>
              <div className="text-slate-500 font-medium">{owner.email} | {owner.mobile}</div>
            </div>
          </div>

          {/* Payment Details */}
          <div className="space-y-2 sm:text-right">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Payment Reference</span>
            <div className="inline-block text-left sm:text-right">
              <div className="text-slate-900 dark:text-white font-bold flex items-center sm:justify-end gap-1">
                <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                <span>Method: {payment.paymentMethod}</span>
              </div>
              <div className="text-slate-500 font-mono text-[10px] pt-0.5">Txn ID: {payment.transactionId}</div>
              <div className="text-slate-500 font-medium">Paid On: {new Date(payment.paymentDate).toLocaleString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
              })}</div>
            </div>
          </div>

        </div>

        {/* Receipt Ledger Table */}
        <div className="py-8 space-y-4">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Line Item Details</span>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/50 dark:border-slate-800/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5 px-1">Description</th>
                  <th className="py-2.5 px-4 text-center">Billing Cycle</th>
                  <th className="py-2.5 px-4 text-right">Unit Price</th>
                  <th className="py-2.5 px-1 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/10 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <tr>
                  <td className="py-4 px-1 text-slate-900 dark:text-white">
                    Maintenance Invoices - Residential Services
                    <span className="block text-[10px] text-slate-400 font-medium mt-0.5">Includes Security, Water, elevator, and common area power.</span>
                  </td>
                  <td className="py-4 px-4 text-center text-slate-500">{bill.month} {bill.year}</td>
                  <td className="py-4 px-4 text-right text-slate-500">₹{bill.amount.toLocaleString()}</td>
                  <td className="py-4 px-1 text-right text-slate-900 dark:text-white font-bold">₹{bill.amount.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Invoice Total Calculation Summary */}
        <div className="border-t border-slate-200/40 dark:border-slate-800/40 pt-6 flex flex-col items-end gap-3 text-xs font-bold">
          
          <div className="w-full sm:w-80 flex items-center justify-between font-semibold text-slate-500">
            <span>Subtotal</span>
            <span>₹{bill.amount.toLocaleString()}</span>
          </div>
          <div className="w-full sm:w-80 flex items-center justify-between font-semibold text-slate-500">
            <span>Tax (0% GST - Exempted)</span>
            <span>₹0.00</span>
          </div>

          <div className="w-full sm:w-80 border-t border-slate-200/40 dark:border-slate-800/40 pt-3 flex items-center justify-between text-sm">
            <span className="text-slate-900 dark:text-white font-extrabold">Total Amount Paid</span>
            <span className="text-emerald-600 font-black flex items-center">
              <IndianRupee className="w-3.5 h-3.5" />
              {bill.amount.toLocaleString()}
            </span>
          </div>

        </div>

        {/* Receipt Footer Terms */}
        <div className="border-t border-slate-200/40 dark:border-slate-800/40 mt-12 pt-8 text-center text-[10px] text-slate-400 font-medium space-y-1">
          <p className="font-bold uppercase tracking-wider text-slate-500">Computer Generated Receipt</p>
          <p>This is a simulated digital receipt confirming online payment. No signature is required.</p>
          <p>For any queries or discrepancies, please contact your local society administrative panel.</p>
        </div>

      </div>
    </div>
  );
}
