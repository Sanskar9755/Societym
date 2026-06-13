"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  Building2, 
  MapPin, 
  Hash, 
  UserPlus, 
  Trash2, 
  Plus, 
  Edit3, 
  X,
  Mail,
  UserCheck,
  Building
} from "lucide-react";
import { Society } from "../../../lib/db";

export default function SocietiesManagement() {
  const { database, currentUser, createSociety, updateSociety, deleteSociety, createOwner } = useDB();
  const router = useRouter();

  // Redirect if unauthorized
  useEffect(() => {
    if (!currentUser || currentUser.role !== "super-admin") {
      router.push("/login");
    }
  }, [currentUser, router]);

  // Form states
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [totalApartments, setTotalApartments] = useState(10);
  
  // Admin assignment states
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminMobile, setAdminMobile] = useState("");
  const [adminPassword, setAdminPassword] = useState("admin123");
  const [assigningSocietyId, setAssigningSocietyId] = useState<string | null>(null);

  // Edit states
  const [editingSocietyId, setEditingSocietyId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editState, setEditState] = useState("");
  const [editPinCode, setEditPinCode] = useState("");

  const [isAdding, setIsAdding] = useState(false);

  if (!currentUser || currentUser.role !== "super-admin") {
    return null;
  }

  const handleCreateSociety = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address || !city || !state || !pinCode) return;

    createSociety({
      name,
      address,
      city,
      state,
      pinCode,
      totalApartments: Number(totalApartments)
    });

    // Reset form
    setName("");
    setAddress("");
    setCity("");
    setState("");
    setPinCode("");
    setTotalApartments(10);
    setIsAdding(false);
  };

  const handleUpdateSociety = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSocietyId) return;

    updateSociety(editingSocietyId, {
      name: editName,
      address: editAddress,
      city: editCity,
      state: editState,
      pinCode: editPinCode
    });

    setEditingSocietyId(null);
  };

  const startEditing = (soc: Society) => {
    setEditingSocietyId(soc.id);
    setEditName(soc.name);
    setEditAddress(soc.address);
    setEditCity(soc.city);
    setEditState(soc.state);
    setEditPinCode(soc.pinCode);
  };

  // Helper: Create admin account for selected society
  const handleAssignAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningSocietyId || !adminName || !adminEmail || !adminMobile) return;

    // We can use a custom context addition or direct mutation
    // In our context structure, users are inside the database.
    // Let's create an admin by writing a new user record.
    const newAdminId = "usr_admin_" + Math.random().toString(36).substring(2, 11);
    const newAdminUser = {
      id: newAdminId,
      name: adminName,
      email: adminEmail,
      mobile: adminMobile,
      password: adminPassword,
      role: "admin" as const,
      societyId: assigningSocietyId,
      createdAt: new Date().toISOString()
    };

    // Inject into database.users
    database.users.push(newAdminUser);
    localStorage.setItem("societym_db", JSON.stringify(database));

    // Reset admin form
    setAdminName("");
    setAdminEmail("");
    setAdminMobile("");
    setAdminPassword("admin123");
    setAssigningSocietyId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans">
      <Sidebar />

      {/* Content Area */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col relative">
        <header className="sticky top-0 z-20 glass-panel border-b border-slate-200/50 dark:border-slate-800/50 px-8 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Societies Directory</h2>
            <p className="text-xs font-semibold text-slate-400">Manage SaaS Client Societies</p>
          </div>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isAdding ? "Cancel" : "Add Society"}
          </button>
        </header>

        <div className="flex-1 p-8 space-y-8 max-w-6xl w-full mx-auto relative z-10">
          
          {/* Add Society Collapsible Card */}
          {isAdding && (
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-xl space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200/20 dark:border-slate-800/20">
                <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Add Cooperative Society</h3>
              </div>
              <form onSubmit={handleCreateSociety} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Society Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    placeholder="e.g. Blossom Residency"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Total Flats</label>
                  <input
                    type="number"
                    required
                    min={2}
                    max={100}
                    value={totalApartments}
                    onChange={(e) => setTotalApartments(Number(e.target.value))}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Street Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    placeholder="e.g. Flat 12, Rose Lane, Koregaon Park"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    placeholder="e.g. Pune"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">State</label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      placeholder="e.g. Maharashtra"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Pin Code</label>
                    <input
                      type="text"
                      required
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      placeholder="e.g. 411001"
                    />
                  </div>
                </div>
                <div className="md:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-3 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/10 cursor-pointer"
                  >
                    Generate & Provision Society
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Edit Modal Overlay */}
          {editingSocietyId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
              <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-2xl max-w-lg w-full space-y-4 animate-scale-up">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/20 dark:border-slate-800/20">
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Edit Society Details</h3>
                  <button onClick={() => setEditingSocietyId(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleUpdateSociety} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Society Name</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-slate-500 mb-1">City</label>
                      <input
                        type="text"
                        required
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Pin Code</label>
                      <input
                        type="text"
                        required
                        value={editPinCode}
                        onChange={(e) => setEditPinCode(e.target.value)}
                        className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">State</label>
                    <input
                      type="text"
                      required
                      value={editState}
                      onChange={(e) => setEditState(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    />
                  </div>
                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingSocietyId(null)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Admin Assignment Modal Overlay */}
          {assigningSocietyId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
              <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-2xl max-w-md w-full space-y-4 animate-scale-up">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/20 dark:border-slate-800/20">
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Create Local Admin</h3>
                  <button onClick={() => setAssigningSocietyId(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleAssignAdmin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Admin Full Name</label>
                    <input
                      type="text"
                      required
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      placeholder="e.g. Ramesh Patel"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      placeholder="e.g. ramesh@societym.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Mobile Number</label>
                    <input
                      type="text"
                      required
                      value={adminMobile}
                      onChange={(e) => setAdminMobile(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                      placeholder="e.g. 9988776655"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Access Password</label>
                    <input
                      type="password"
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    />
                  </div>
                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setAssigningSocietyId(null)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      Generate credentials
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Societies Directory list */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">All Provisioned Societies</h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Society Name</th>
                    <th className="py-3 px-4">Address</th>
                    <th className="py-3 px-4">Flats</th>
                    <th className="py-3 px-4">Local Admin</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs">
                  {database.societies.map((soc) => {
                    const admin = database.users.find(u => u.societyId === soc.id && u.role === "admin");
                    const flatsCount = database.apartments.filter(a => a.societyId === soc.id).length;

                    return (
                      <tr key={soc.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                        <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                              <Building2 className="w-4 h-4" />
                            </div>
                            <span>{soc.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-medium text-slate-500">
                          <span className="block">{soc.address}</span>
                          <span className="block text-[10px] text-slate-400">{soc.city}, {soc.state} - {soc.pinCode}</span>
                        </td>
                        <td className="py-4 px-4 font-bold text-slate-700 dark:text-slate-300">
                          {flatsCount} Flats
                        </td>
                        <td className="py-4 px-4 font-medium">
                          {admin ? (
                            <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                              <UserCheck className="w-4 h-4 text-emerald-500" />
                              <div>
                                <span className="block font-bold">{admin.name}</span>
                                <span className="block text-[10px] text-slate-400">{admin.email}</span>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setAssigningSocietyId(soc.id)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 hover:bg-indigo-100/50 px-2.5 py-1.5 rounded-lg border border-indigo-100/20 dark:border-indigo-950/30 cursor-pointer"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              Assign Admin
                            </button>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => startEditing(soc)}
                              className="p-2 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Edit Details"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if(confirm(`Are you sure you want to delete ${soc.name}? This will delete all flat and user data associated.`)) {
                                  deleteSociety(soc.id);
                                }
                              }}
                              className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 transition-colors cursor-pointer"
                              title="Delete Society"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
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
