"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDB } from "../../../context/db-context";
import { Sidebar } from "../../../components/sidebar";
import { 
  Building2, 
  Plus, 
  Trash2, 
  Edit3, 
  X, 
  Building,
  UserCheck,
  UserMinus
} from "lucide-react";
import { Apartment } from "../../../lib/db";

export default function ApartmentsManagement() {
  const { database, currentUser, currentSociety, createApartment, updateApartment } = useDB();
  const router = useRouter();

  // Redirect if unauthorized
  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      router.push("/login");
    }
  }, [currentUser, router]);

  // Form states
  const [aptNumber, setAptNumber] = useState("");
  const [floor, setFloor] = useState(1);
  const [wing, setWing] = useState("A");
  const [area, setArea] = useState(1200);
  const [status, setStatus] = useState<Apartment["status"]>("Vacant");
  const [isAdding, setIsAdding] = useState(false);

  // Edit states
  const [editingAptId, setEditingAptId] = useState<string | null>(null);
  const [editNumber, setEditNumber] = useState("");
  const [editFloor, setEditFloor] = useState(1);
  const [editWing, setEditWing] = useState("A");
  const [editArea, setEditArea] = useState(1200);
  const [editStatus, setEditStatus] = useState<Apartment["status"]>("Vacant");

  if (!currentUser || currentUser.role !== "admin" || !currentSociety) {
    return null;
  }

  const societyId = currentSociety.id;
  const apartments = database.apartments.filter(a => a.societyId === societyId);

  const handleAddApartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptNumber || !wing) return;

    createApartment({
      societyId,
      apartmentNumber: aptNumber,
      floor: Number(floor),
      wing,
      areaSqFt: Number(area),
      status
    });

    // Reset Form
    setAptNumber("");
    setFloor(1);
    setWing("A");
    setArea(1200);
    setStatus("Vacant");
    setIsAdding(false);
  };

  const handleUpdateApartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAptId) return;

    updateApartment(editingAptId, {
      apartmentNumber: editNumber,
      floor: Number(editFloor),
      wing: editWing,
      areaSqFt: Number(editArea),
      status: editStatus
    });

    setEditingAptId(null);
  };

  const startEditing = (apt: Apartment) => {
    setEditingAptId(apt.id);
    setEditNumber(apt.apartmentNumber);
    setEditFloor(apt.floor);
    setEditWing(apt.wing);
    setEditArea(apt.areaSqFt);
    setEditStatus(apt.status);
  };

  // Helper: Delete apartment
  const handleDeleteApartment = (id: string) => {
    if (confirm("Are you sure you want to delete this flat? This will also remove any billing history associated.")) {
      const filteredApts = database.apartments.filter(a => a.id !== id);
      const filteredBills = database.bills.filter(b => b.apartmentId !== id);
      
      // Update society totalApartments count
      const updatedSocieties = database.societies.map(s => 
        s.id === societyId ? { ...s, totalApartments: Math.max(0, s.totalApartments - 1) } : s
      );

      // Save to database
      const updatedDB = {
        ...database,
        societies: updatedSocieties,
        apartments: filteredApts,
        bills: filteredBills
      };
      
      // Update local storage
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
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Apartments Master</h2>
            <p className="text-xs font-semibold text-slate-400">Configure Flat Structures for {currentSociety.name}</p>
          </div>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isAdding ? "Cancel" : "Add Flat"}
          </button>
        </header>

        <div className="flex-1 p-8 space-y-8 max-w-6xl w-full mx-auto relative z-10">
          
          {/* Add Apartment Collapsible Card */}
          {isAdding && (
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-xl space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200/20 dark:border-slate-800/20">
                <Building className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Create Flat Entry</h3>
              </div>
              <form onSubmit={handleAddApartment} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Wing</label>
                  <input
                    type="text"
                    required
                    value={wing}
                    onChange={(e) => setWing(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    placeholder="e.g. A"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Floor No</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={floor}
                    onChange={(e) => setFloor(Number(e.target.value))}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Flat Number</label>
                  <input
                    type="text"
                    required
                    value={aptNumber}
                    onChange={(e) => setAptNumber(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    placeholder="e.g. A103"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Area (Sq Ft)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={area}
                    onChange={(e) => setArea(Number(e.target.value))}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Initial Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Apartment["status"])}
                    className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white bg-white dark:bg-slate-950"
                  >
                    <option value="Vacant">Vacant</option>
                    <option value="Occupied">Occupied</option>
                  </select>
                </div>
                <div className="sm:col-span-2 md:col-span-5 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-3 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/10 cursor-pointer"
                  >
                    Register Flat
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Edit Modal Overlay */}
          {editingAptId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
              <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-2xl max-w-lg w-full space-y-4 animate-scale-up">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/20 dark:border-slate-800/20">
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Edit Flat Specifications</h3>
                  <button onClick={() => setEditingAptId(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleUpdateApartment} className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Wing</label>
                    <input
                      type="text"
                      required
                      value={editWing}
                      onChange={(e) => setEditWing(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Floor No</label>
                    <input
                      type="number"
                      required
                      value={editFloor}
                      onChange={(e) => setEditFloor(Number(e.target.value))}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Flat Number</label>
                    <input
                      type="text"
                      required
                      value={editNumber}
                      onChange={(e) => setEditNumber(e.target.value)}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Area (Sq Ft)</label>
                    <input
                      type="number"
                      required
                      value={editArea}
                      onChange={(e) => setEditArea(Number(e.target.value))}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-500 mb-1">Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as Apartment["status"])}
                      className="w-full glass-input px-4 py-2.5 rounded-xl text-xs focus:outline-none dark:text-white bg-white dark:bg-slate-950"
                    >
                      <option value="Vacant">Vacant</option>
                      <option value="Occupied">Occupied</option>
                    </select>
                  </div>
                  <div className="col-span-2 pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingAptId(null)}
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

          {/* Table Directory list */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Active Society Flat Inventory</h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Flat Number</th>
                    <th className="py-3 px-4">Wing & Floor</th>
                    <th className="py-3 px-4">Area Size</th>
                    <th className="py-3 px-4">Occupancy Status</th>
                    <th className="py-3 px-4">Flat Owner</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/10 dark:divide-slate-800/20 text-xs">
                  {apartments.map((apt) => {
                    const owner = database.users.find(u => u.id === apt.ownerId);

                    return (
                      <tr key={apt.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                        <td className="py-4 px-4 font-black text-slate-900 dark:text-white">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                              {apt.apartmentNumber}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-bold text-slate-600 dark:text-slate-400">
                          Wing {apt.wing} / Floor {apt.floor}
                        </td>
                        <td className="py-4 px-4 font-semibold text-slate-500">
                          {apt.areaSqFt} Sq Ft
                        </td>
                        <td className="py-4 px-4 font-medium">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                            apt.status === "Occupied"
                              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/35 dark:text-emerald-400"
                              : "bg-amber-50 text-amber-600 dark:bg-amber-950/35 dark:text-amber-400"
                          }`}>
                            {apt.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-medium">
                          {owner ? (
                            <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                              <UserCheck className="w-4 h-4 text-emerald-500" />
                              <div>
                                <span className="block font-bold">{owner.name}</span>
                                <span className="block text-[10px] text-slate-400">{owner.email}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-slate-400 font-bold">
                              <UserMinus className="w-4 h-4 text-slate-300" />
                              <span>Vacant Flat</span>
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => startEditing(apt)}
                              className="p-2 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Edit Details"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteApartment(apt.id)}
                              className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 transition-colors cursor-pointer"
                              title="Delete Flat"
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
