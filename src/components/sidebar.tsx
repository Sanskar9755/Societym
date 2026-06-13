"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDB } from "../context/db-context";
import { 
  LayoutDashboard, 
  Building2, 
  UserSquare2, 
  Users2, 
  Receipt, 
  FilePieChart, 
  LogOut, 
  KeyRound, 
  ShieldAlert,
  Building,
  Wallet
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, currentSociety, login, logout } = useDB();

  if (!currentUser) return null;

  const role = currentUser.role;

  // Define navigation links by role
  const getNavLinks = () => {
    switch (role) {
      case "super-admin":
        return [
          { name: "Dashboard", href: "/super-admin", icon: LayoutDashboard },
          { name: "Societies", href: "/super-admin/societies", icon: Building2 },
        ];
      case "admin":
        return [
          { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
          { name: "Apartments", href: "/admin/apartments", icon: Building },
          { name: "Owners / Tenants", href: "/admin/owners", icon: Users2 },
          { name: "Generate Bills", href: "/admin/bills", icon: Receipt },
          { name: "Staff & Salaries", href: "/admin/staff", icon: Users2 },
          { name: "Society Expenses", href: "/admin/expenses", icon: Wallet },
          { name: "Complaints Portal", href: "/admin/complaints", icon: ShieldAlert },
          { name: "Reports", href: "/admin/reports", icon: FilePieChart },
        ];
      case "owner":
        return [
          { name: "Dashboard", href: "/owner", icon: LayoutDashboard },
          { name: "Service Contacts", href: "/owner/staff", icon: Users2 },
          { name: "Helpdesk Complaints", href: "/owner/complaints", icon: ShieldAlert },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // Demo user options for Vercel reviewers
  const demoUsers = [
    { name: "Super Admin", email: "super@societym.com", label: "Super Admin" },
    { name: "Green Valley Admin", email: "admin1@societym.com", label: "G.V. Admin" },
    { name: "Skyline Admin", email: "admin2@societym.com", label: "Skyline Admin" },
    { name: "Rahul (Owner A101)", email: "rahul@gmail.com", label: "Owner A101" },
    { name: "Amit (Owner B201)", email: "amit@gmail.com", label: "Owner B201" }
  ];

  const handleQuickSwitch = (email: string) => {
    const res = login(email);
    if (res.success) {
      if (email.startsWith("super")) {
        router.push("/super-admin");
      } else if (email.startsWith("admin")) {
        router.push("/admin");
      } else {
        router.push("/owner");
      }
    }
  };

  return (
    <aside className="w-64 glass-panel border-r border-slate-200/50 dark:border-slate-800/50 flex flex-col h-screen fixed left-0 top-0 z-30 no-print">
      {/* Brand logo */}
      <div className="p-6 border-b border-slate-200/40 dark:border-slate-800/40 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Building className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight bg-gradient-to-r from-indigo-600 to-sky-400 bg-clip-text text-transparent">
            SocietyM
          </h1>
          <p className="text-xs text-slate-500 font-medium">SaaS Platform</p>
        </div>
      </div>

      {/* User Info Card */}
      <div className="px-6 py-4 border-b border-slate-200/40 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-semibold text-sm">
            {currentUser.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
              {currentUser.name}
            </h4>
            <span className="inline-block text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider bg-slate-200/60 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              {role === "super-admin" ? "Super Admin" : role === "admin" ? "Society Admin" : "Resident"}
            </span>
          </div>
        </div>
        {currentSociety && (
          <div className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 bg-indigo-50/60 dark:bg-indigo-950/20 px-2 py-1.5 rounded-lg border border-indigo-100/30 dark:border-indigo-950/30 truncate">
            <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{currentSociety.name}</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400 dark:text-slate-500"}`} />
              {link.name}
            </Link>
          );
        })}
      </nav>

      {/* Demo Account Switcher - Extremely handy for checking live Vercel deployments! */}
      <div className="p-4 border-t border-slate-200/40 dark:border-slate-800/40 bg-indigo-50/20 dark:bg-slate-950/40">
        <div className="flex items-center gap-1.5 mb-2 px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          <KeyRound className="w-3 h-3 text-indigo-500" />
          <span>Demo Role Switcher</span>
        </div>
        <div className="grid grid-cols-2 gap-1">
          {demoUsers.map((user) => {
            const isCurrent = currentUser.email === user.email;
            return (
              <button
                key={user.email}
                onClick={() => handleQuickSwitch(user.email)}
                disabled={isCurrent}
                className={`text-[10px] font-semibold py-1.5 px-2 rounded-lg text-left truncate transition-all ${
                  isCurrent
                    ? "bg-indigo-600 text-white shadow-inner"
                    : "bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-600 dark:bg-slate-800 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-400 dark:text-slate-400"
                }`}
                title={user.name}
              >
                {user.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Logout */}
      <div className="p-4 border-t border-slate-200/40 dark:border-slate-800/40">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/10 transition-colors"
        >
          <LogOut className="w-4 h-4 text-rose-500" />
          Logout
        </button>
      </div>
    </aside>
  );
};
