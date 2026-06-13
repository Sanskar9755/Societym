"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDB } from "../context/db-context";
import { 
  Building, 
  ArrowRight, 
  ShieldCheck, 
  CreditCard, 
  Receipt, 
  BellRing, 
  BarChart4 
} from "lucide-react";

export default function LandingPage() {
  const { currentUser } = useDB();
  const router = useRouter();

  // If already logged in, redirect to respective dashboard
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === "super-admin") {
        router.push("/super-admin");
      } else if (currentUser.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/owner");
      }
    }
  }, [currentUser, router]);

  const features = [
    {
      title: "Super Admin Society Directory",
      description: "Provision societies globally, assign admins, and oversee nationwide collection statistics.",
      icon: Building,
      color: "from-indigo-500 to-purple-500"
    },
    {
      title: "Maintenance Bill Generation",
      description: "Generate bills in bulk for all occupied flats with single-click batch generation and automated notices.",
      icon: Receipt,
      color: "from-blue-500 to-sky-500"
    },
    {
      title: "Simulated Payment Gateway",
      description: "Supports Razorpay & Stripe simulators. Residents pay via UPI/Card and receive instant PDF downloads.",
      icon: CreditCard,
      color: "from-emerald-500 to-teal-500"
    },
    {
      title: "Multi-Channel Alerts",
      description: "Auto-send email, SMS, and WhatsApp alerts when bills are generated, due, or successfully paid.",
      icon: BellRing,
      color: "from-amber-500 to-orange-500"
    },
    {
      title: "Financial Audits & Reports",
      description: "Interactive collections reports, defaulter registers, and downloadable account statements.",
      icon: BarChart4,
      color: "from-rose-500 to-pink-500"
    },
    {
      title: "Robust Security & RBAC",
      description: "Secure, role-based access control protecting database transactions for residents and admin roles.",
      icon: ShieldCheck,
      color: "from-teal-500 to-emerald-500"
    }
  ];

  return (
    <div className="min-h-screen relative bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans">
      {/* Background blobs */}
      <div className="gradient-blob w-[500px] h-[500px] bg-indigo-500/10 top-[-20%] left-[-10%]" />
      <div className="gradient-blob w-[500px] h-[500px] bg-sky-400/10 bottom-[-20%] right-[-10%] animation-delay-3000" />

      {/* Header */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Building className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg leading-tight bg-gradient-to-r from-indigo-600 to-sky-400 bg-clip-text text-transparent">
            SocietyM
          </span>
        </div>
        <div>
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/15"
          >
            Launch App
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
            Vercel-Ready Local-Storage SaaS Demo
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
            Cooperative Housing{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent">
              Management Simplified
            </span>
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            SocietyM is a modern apartment billing and administration software. Manage apartments, generate bulk maintenance invoices, capture payments, and print receipts instantly.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className="flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/25 group cursor-pointer"
            >
              Enter Dashboard
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="px-8 py-4 rounded-2xl text-base font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all border border-slate-200/50 dark:border-slate-800/50"
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Features Grid */}
        <div id="features" className="pt-32 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              End-to-End Capabilities
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Everything required to run residential cooperative societies on a single, clean dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={idx}
                  className="glass-panel p-8 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-md flex flex-col gap-5 hover:shadow-lg transition-shadow"
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${feature.color} flex items-center justify-center shadow-lg shadow-indigo-500/10`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200/30 dark:border-slate-800/30 py-8 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} SocietyM SaaS Inc. All rights reserved.
      </footer>
    </div>
  );
}
