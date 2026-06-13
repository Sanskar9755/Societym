"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  Users2, 
  Plus, 
  Trash2, 
  X, 
  UserCheck, 
  Mail, 
  Phone,
  Building,
  KeyRound
} from "lucide-react";
import { User, Apartment } from "../../../lib/db";

export default function OwnersManagement() {
  const { database, currentUser, currentSociety, createOwner } = useDB();
  const router = useRouter();

  // Redirect if unauthorized
  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      router.push("/login");
    }
  }, [currentUser, router]);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [selectedAptId, setSelectedAptId] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  if (!currentUser || currentUser.role !== "admin" || !currentSociety) {
    return null;
  }

  const societyId = currentSociety.id;

  // Filter owners belonging to this society
  const owners = database.users.filter(u => u.societyId === societyId && u.role === "owner");
  
  // Filter vacant apartments in this society to populate dropdown
  const vacantApartments = database.apartments.filter(
    a => a.societyId === societyId && a.status === "Vacant"
  );

  const handleRegisterOwner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !mobile || !selectedAptId) return;

    createOwner({
      name,
      email,
      mobile,
      password: "owner123", // Set a standard default password for simulated login
      societyId
    }, selectedAptId);

    // Reset Form
    setName("");
    setEmail("");
    setMobile("");
    setSelectedAptId("");
    setIsAdding(false);
  };

  // Helper: Remove owner and set apartment status to vacant
  const handleDeleteOwner = (ownerId: string, apartmentId?: string) => {
    if (confirm("Are you sure you want to delete this resident account? The linked apartment status will revert to Vacant.")) {
      
      // Filter out this owner user
      const filteredUsers = database.users.filter(u => u.id !== ownerId);
      
      // Reset the apartment status and clear ownerId link
      const updatedApartments = database.apartments.map(a => 
        a.id === apartmentId 
          ? { ...a, status: "Vacant" as const, ownerId: undefined }
          : a
      );

      // Save to database
      const updatedDB = {
        ...database,
        users: filteredUsers,
        apartments: updatedApartments
      };

      // Save to local storage
      localStorage.setItem("societym_db", JSON.stringify(updatedDB));
      window.location.reload(); // Quick refresh to update DB provider reactively
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans">
      <Sidebar />

      {/* Content Area */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col relative">
        <header className="sticky top-0 z-20 glass-panel border-b border-slate-200/50 dark:border-slate-800/50 px-8 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Resident Directory</h2>
            <p className="text-xs font-semibold text-slate-400">Manage Apartment Owners & Tenants for {currentSociety.name}</p>
          </div>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isAdding ? "Cancel" : "Register Resident"}
          </button>
        </header>

        <div className="flex-1 p-8 space-y-8 max-w-6xl w-full mx-auto relative z-10">
          
          {/* Register Owner Collapsible Card */}
          {isAdding && (
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-xl space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200/20 dark:border-slate-800/20">
                <Users2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Register Resident Account</h3>
              </div>
              
              {vacantApartments.length === 0 ? (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 text-xs font-semibold">
                  No vacant apartments found. Please configure a new flat first under "Apartments" before assigning a resident.
                </div>
              ) : (
                <form onSubmit={handleRegisterOwner} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Resident Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      placeholder="e.g. Rahul Sharma"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Assign Flat</label>
                    <select
                      required
                      value={selectedAptId}
                      onChange={(e) => setSelectedAptId(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white bg-white dark:bg-slate-950"
                    >
                      <option value="">Select Flat</option>
                      {vacantApartments.map(apt => (
                        <option key={apt.id} value={apt.id}>
                          Flat {apt.apartmentNumber} (Wing {apt.wing} / Floor {apt.floor}) - {apt.areaSqFt} Sq Ft
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      placeholder="e.g. rahul@gmail.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Mobile Number</label>
                    <input
                      type="text"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      placeholder="e.g. 9876543220"
                    />
                  </div>
                  <div className="md:col-span-2 p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200/20 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-indigo-500" />
                    <span>Auto-Generated Default Password for login: <strong className="text-slate-700 dark:text-white font-mono lowercase">owner123</strong></span>
                  </div>
                  <div className="md:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="px-5 py-3 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/10 cursor-pointer"
                    >
                      Create Resident Account
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Directory Table list */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">All Registered Residents</h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Resident Name</th>
                    <th className="py-3 px-4">Flat Assigned</th>
                    <th className="py-3 px-4">Contacts</th>
                    <th className="py-3 px-4">Logon Email</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs">
                  {owners.map((ow) => {
                    const apt = database.apartments.find(a => a.id === ow.apartmentId);

                    return (
                      <tr key={ow.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                        <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                              {ow.name.charAt(0)}
                            </div>
                            <span>{ow.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                          {apt ? (
                            <span className="flex items-center gap-1">
                              <Building className="w-3.5 h-3.5" />
                              Flat {apt.apartmentNumber} (Wing {apt.wing})
                            </span>
                          ) : (
                            <span className="text-slate-400">None</span>
                          )}
                        </td>
                        <td className="py-4 px-4 font-semibold text-slate-600 dark:text-slate-400">
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {ow.mobile}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-mono text-slate-500 text-[11px]">
                          <span className="flex items-center gap-1 select-all">
                            <Mail className="w-3 h-3 text-slate-400" />
                            {ow.email}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => handleDeleteOwner(ow.id, ow.apartmentId)}
                            className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 transition-colors cursor-pointer"
                            title="Remove Resident"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
