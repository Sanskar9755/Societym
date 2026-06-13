"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../context/db-context";
import { Building, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useDB();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    setTimeout(() => {
      const res = login(email, password);
      if (res.success) {
        setSuccess(true);
        // Determine role and redirect
        const adminEmail = email.toLowerCase();
        setTimeout(() => {
          if (adminEmail.includes("super")) {
            router.push("/super-admin");
          } else if (adminEmail.includes("admin")) {
            router.push("/admin");
          } else {
            router.push("/owner");
          }
        }, 800);
      } else {
        setError(res.error || "Authentication failed.");
        setLoading(false);
      }
    }, 600);
  };

  const autofillCredentials = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    setError(null);
  };

  const demoAccounts = [
    { label: "Super Admin", email: "super@societym.com", pass: "super123", badge: "Global" },
    { label: "Green Valley Admin", email: "admin1@societym.com", pass: "admin123", badge: "Local Admin" },
    { label: "Skyline Admin", email: "admin2@societym.com", pass: "admin123", badge: "Local Admin" },
    { label: "Rahul (Owner A101)", email: "rahul@gmail.com", pass: "owner123", badge: "Resident" },
    { label: "Amit (Owner B201)", email: "amit@gmail.com", pass: "owner123", badge: "Resident" }
  ];

  return (
    <div className="min-h-screen relative flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans">
      {/* Decorative Blur Blobs */}
      <div className="gradient-blob w-96 h-96 bg-indigo-500 top-[-10%] left-[-10%]" />
      <div className="gradient-blob w-96 h-96 bg-sky-400 bottom-[-10%] right-[-10%] animation-delay-3000" />

      <div className="max-w-md w-full space-y-8 relative z-10">
        {/* Brand Identity */}
        <div className="text-center">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center shadow-xl shadow-indigo-500/20">
            <Building className="w-8 h-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Welcome to SocietyM
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
            Centralized Cooperative Housing SaaS Platform
          </p>
        </div>

        {/* Login Form Card */}
        <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-2xl">
          {success ? (
            <div className="text-center py-8 space-y-4 animate-fade-in">
              <div className="mx-auto h-16 w-16 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Login Successful!</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Redirecting to your dashboard...</p>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleLogin}>
              {error && (
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950/30 text-rose-600 dark:text-rose-400 text-sm flex items-start gap-2">
                  <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-sm focus:outline-none dark:text-white"
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-sm focus:outline-none dark:text-white"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all cursor-pointer shadow-lg shadow-indigo-600/20"
                >
                  {loading ? "Verifying..." : "Sign In"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Demo Fast Login Buttons */}
        {!success && (
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-lg space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
              Demo Credentials (Click to Auto-fill)
            </h3>
            <div className="space-y-2">
              {demoAccounts.map((acc, index) => (
                <button
                  key={index}
                  onClick={() => autofillCredentials(acc.email, acc.pass)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-100/60 hover:bg-indigo-50/50 dark:bg-slate-900/40 dark:hover:bg-indigo-950/20 border border-slate-200/20 dark:border-slate-800/30 text-left text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors"
                >
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block">{acc.label}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{acc.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase bg-slate-200/50 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      {acc.badge}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400">pwd: {acc.pass}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
