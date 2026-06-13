"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  DatabaseSchema, Society, User, Apartment, MaintenanceBill, 
  Payment, Receipt, NotificationLog, UserRole, Staff, SocietyExpense, Complaint 
} from "../lib/db";

interface DBContextType {
  database: DatabaseSchema;
  currentUser: User | null;
  currentSociety: Society | null;
  login: (email: string, password?: string) => { success: boolean; error?: string };
  logout: () => void;
  // Super Admin
  createSociety: (society: Omit<Society, "id">) => void;
  updateSociety: (id: string, societyData: Partial<Society>) => void;
  deleteSociety: (id: string) => void;
  // Society Admin
  createApartment: (apartment: Omit<Apartment, "id">) => void;
  updateApartment: (id: string, apartmentData: Partial<Apartment>) => void;
  createOwner: (owner: Omit<User, "id" | "role" | "createdAt">, apartmentId: string) => void;
  updateOwner: (id: string, ownerData: Partial<User>) => void;
  generateBills: (month: string, year: number, amount: number) => { success: boolean; generated: number; message: string };
  sendReminder: (billId: string) => void;
  // Owner
  processPayment: (
    billId: string, 
    method: Payment["paymentMethod"]
  ) => { success: boolean; receiptId: string };
  // Staff Management
  createStaff: (staffData: Omit<Staff, "id">) => void;
  updateStaff: (id: string, staffData: Partial<Staff>) => void;
  deleteStaff: (id: string) => void;
  // Expense Tracking
  createExpense: (expenseData: Omit<SocietyExpense, "id">) => void;
  deleteExpense: (id: string) => void;
  // Complaints Helpdesk
  createComplaint: (complaintData: Omit<Complaint, "id" | "status" | "createdAt">) => void;
  resolveComplaint: (id: string) => void;
  // Helper loaders
  reloadDB: () => void;
}

const DBContext = createContext<DBContextType | undefined>(undefined);

const SEED_DATA: DatabaseSchema = {
  societies: [
    {
      id: "soc_greenvalley",
      name: "Green Valley Residency",
      address: "123 Palm Ave, Kalyani Nagar",
      city: "Pune",
      state: "Maharashtra",
      pinCode: "411001",
      totalApartments: 4
    },
    {
      id: "soc_skyline",
      name: "Skyline Heights",
      address: "456 Cloud St, Worli",
      city: "Mumbai",
      state: "Maharashtra",
      pinCode: "400001",
      totalApartments: 3
    }
  ],
  users: [
    {
      id: "usr_super_rohan",
      name: "Rohan Kumar",
      email: "super@societym.com",
      mobile: "9876543210",
      password: "super123",
      role: "super-admin",
      createdAt: "2026-01-10T12:00:00Z"
    },
    {
      id: "usr_admin_anil",
      name: "Anil Sharma",
      email: "admin1@societym.com",
      mobile: "9876543211",
      password: "admin123",
      role: "admin",
      societyId: "soc_greenvalley",
      createdAt: "2026-01-12T10:00:00Z"
    },
    {
      id: "usr_admin_vikram",
      name: "Vikram Patel",
      email: "admin2@societym.com",
      mobile: "9876543212",
      password: "admin123",
      role: "admin",
      societyId: "soc_skyline",
      createdAt: "2026-01-15T09:00:00Z"
    },
    {
      id: "usr_owner_rahul",
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      mobile: "9876543220",
      password: "owner123",
      role: "owner",
      societyId: "soc_greenvalley",
      apartmentId: "apt_green_a101",
      createdAt: "2026-02-01T14:00:00Z"
    },
    {
      id: "usr_owner_priya",
      name: "Priya Patel",
      email: "priya@gmail.com",
      mobile: "9876543221",
      password: "owner123",
      role: "owner",
      societyId: "soc_greenvalley",
      apartmentId: "apt_green_a102",
      createdAt: "2026-02-05T15:30:00Z"
    },
    {
      id: "usr_owner_amit",
      name: "Amit Mehta",
      email: "amit@gmail.com",
      mobile: "9876543222",
      password: "owner123",
      role: "owner",
      societyId: "soc_skyline",
      apartmentId: "apt_sky_b201",
      createdAt: "2026-02-10T11:00:00Z"
    }
  ],
  apartments: [
    {
      id: "apt_green_a101",
      societyId: "soc_greenvalley",
      apartmentNumber: "A101",
      floor: 1,
      wing: "A",
      areaSqFt: 1200,
      status: "Occupied",
      ownerId: "usr_owner_rahul"
    },
    {
      id: "apt_green_a102",
      societyId: "soc_greenvalley",
      apartmentNumber: "A102",
      floor: 1,
      wing: "A",
      areaSqFt: 1200,
      status: "Occupied",
      ownerId: "usr_owner_priya"
    },
    {
      id: "apt_green_b101",
      societyId: "soc_greenvalley",
      apartmentNumber: "B101",
      floor: 1,
      wing: "B",
      areaSqFt: 1500,
      status: "Vacant"
    },
    {
      id: "apt_green_b102",
      societyId: "soc_greenvalley",
      apartmentNumber: "B102",
      floor: 1,
      wing: "B",
      areaSqFt: 1500,
      status: "Vacant"
    },
    {
      id: "apt_sky_b201",
      societyId: "soc_skyline",
      apartmentNumber: "B201",
      floor: 2,
      wing: "B",
      areaSqFt: 1100,
      status: "Occupied",
      ownerId: "usr_owner_amit"
    },
    {
      id: "apt_sky_b202",
      societyId: "soc_skyline",
      apartmentNumber: "B202",
      floor: 2,
      wing: "B",
      areaSqFt: 1100,
      status: "Vacant"
    },
    {
      id: "apt_sky_c301",
      societyId: "soc_skyline",
      apartmentNumber: "C301",
      floor: 3,
      wing: "C",
      areaSqFt: 1800,
      status: "Vacant"
    }
  ],
  bills: [
    {
      id: "bill_g_may_rahul",
      societyId: "soc_greenvalley",
      apartmentId: "apt_green_a101",
      month: "May",
      year: 2026,
      amount: 1500,
      status: "Paid",
      dueDate: "2026-05-15",
      createdAt: "2026-05-01T08:00:00Z"
    },
    {
      id: "bill_g_may_priya",
      societyId: "soc_greenvalley",
      apartmentId: "apt_green_a102",
      month: "May",
      year: 2026,
      amount: 1500,
      status: "Paid",
      dueDate: "2026-05-15",
      createdAt: "2026-05-01T08:00:00Z"
    },
    {
      id: "bill_s_may_amit",
      societyId: "soc_skyline",
      apartmentId: "apt_sky_b201",
      month: "May",
      year: 2026,
      amount: 2000,
      status: "Paid",
      dueDate: "2026-05-15",
      createdAt: "2026-05-01T08:00:00Z"
    },
    {
      id: "bill_g_jun_rahul",
      societyId: "soc_greenvalley",
      apartmentId: "apt_green_a101",
      month: "June",
      year: 2026,
      amount: 1500,
      status: "Due",
      dueDate: "2026-06-15",
      createdAt: "2026-06-01T08:00:00Z"
    },
    {
      id: "bill_g_jun_priya",
      societyId: "soc_greenvalley",
      apartmentId: "apt_green_a102",
      month: "June",
      year: 2026,
      amount: 1500,
      status: "Paid",
      dueDate: "2026-06-15",
      createdAt: "2026-06-01T08:00:00Z"
    },
    {
      id: "bill_s_jun_amit",
      societyId: "soc_skyline",
      apartmentId: "apt_sky_b201",
      month: "June",
      year: 2026,
      amount: 2000,
      status: "Due",
      dueDate: "2026-06-15",
      createdAt: "2026-06-01T08:00:00Z"
    }
  ],
  payments: [
    {
      id: "pay_g_may_rahul",
      billId: "bill_g_may_rahul",
      ownerId: "usr_owner_rahul",
      amount: 1500,
      transactionId: "TXN58129038",
      paymentMethod: "UPI",
      paymentDate: "2026-05-10T14:32:00Z",
      status: "Success"
    },
    {
      id: "pay_g_may_priya",
      billId: "bill_g_may_priya",
      ownerId: "usr_owner_priya",
      amount: 1500,
      transactionId: "TXN58129039",
      paymentMethod: "Card",
      paymentDate: "2026-05-08T18:15:00Z",
      status: "Success"
    },
    {
      id: "pay_s_may_amit",
      billId: "bill_s_may_amit",
      ownerId: "usr_owner_amit",
      amount: 2000,
      transactionId: "TXN77239011",
      paymentMethod: "NetBanking",
      paymentDate: "2026-05-12T10:45:00Z",
      status: "Success"
    },
    {
      id: "pay_g_jun_priya",
      billId: "bill_g_jun_priya",
      ownerId: "usr_owner_priya",
      amount: 1500,
      transactionId: "TXN99102482",
      paymentMethod: "UPI",
      paymentDate: "2026-06-11T16:20:00Z",
      status: "Success"
    }
  ],
  receipts: [
    {
      id: "rcpt_g_may_rahul",
      paymentId: "pay_g_may_rahul",
      receiptNumber: "REC-2026-05-001",
      generatedAt: "2026-05-10T14:35:00Z"
    },
    {
      id: "rcpt_g_may_priya",
      paymentId: "pay_g_may_priya",
      receiptNumber: "REC-2026-05-002",
      generatedAt: "2026-05-08T18:18:00Z"
    },
    {
      id: "rcpt_s_may_amit",
      paymentId: "pay_s_may_amit",
      receiptNumber: "REC-2026-05-003",
      generatedAt: "2026-05-12T10:48:00Z"
    },
    {
      id: "rcpt_g_jun_priya",
      paymentId: "pay_g_jun_priya",
      receiptNumber: "REC-2026-06-001",
      generatedAt: "2026-06-11T16:22:00Z"
    }
  ],
  notifications: [
    {
      id: "not_g_may_rahul",
      userId: "usr_owner_rahul",
      channel: "WhatsApp",
      type: "Bill Generated",
      message: "Your May 2026 maintenance bill of ₹1500 has been generated.",
      sentAt: "2026-05-01T08:05:00Z",
      status: "Sent"
    },
    {
      id: "not_g_may_rahul_pay",
      userId: "usr_owner_rahul",
      channel: "Email",
      type: "Payment Success",
      message: "Payment of ₹1500 received successfully for May 2026 maintenance. Receipt REC-2026-05-001 generated.",
      sentAt: "2026-05-10T14:35:00Z",
      status: "Sent"
    },
    {
      id: "not_g_jun_rahul",
      userId: "usr_owner_rahul",
      channel: "SMS",
      type: "Bill Generated",
      message: "Your June 2026 maintenance bill of ₹1500 has been generated.",
      sentAt: "2026-06-01T08:05:00Z",
      status: "Sent"
    }
  ],
  staff: [
    {
      id: "stf_gv_cleaning_ramesh",
      societyId: "soc_greenvalley",
      name: "Ramesh Kumar",
      role: "Cleaning",
      mobile: "9876540001",
      joiningDate: "2026-01-15",
      salary: 12000,
      status: "Active"
    },
    {
      id: "stf_gv_electrician_suresh",
      societyId: "soc_greenvalley",
      name: "Suresh Sharma",
      role: "Electrician",
      mobile: "9876540002",
      joiningDate: "2026-02-10",
      salary: 15000,
      status: "Active"
    },
    {
      id: "stf_gv_plumbing_mahesh",
      societyId: "soc_greenvalley",
      name: "Mahesh Singh",
      role: "Plumbing",
      mobile: "9876540003",
      joiningDate: "2026-03-05",
      salary: 14000,
      status: "Active"
    },
    {
      id: "stf_sl_cleaning_kamlesh",
      societyId: "soc_skyline",
      name: "Kamlesh Prasad",
      role: "Cleaning",
      mobile: "9876540004",
      joiningDate: "2026-01-20",
      salary: 11000,
      status: "Active"
    }
  ],
  expenses: [
    {
      id: "exp_gv_diesel_1",
      societyId: "soc_greenvalley",
      title: "Generator Diesel Fuel",
      category: "Utility",
      amount: 4500,
      expenseDate: "2026-05-10",
      paidTo: "Kalyani Petrol Pump"
    },
    {
      id: "exp_gv_repairs_1",
      societyId: "soc_greenvalley",
      title: "Elevator Lift Maintenance Service",
      category: "Repairs",
      amount: 8500,
      expenseDate: "2026-05-20",
      paidTo: "Otis Elevators"
    },
    {
      id: "exp_gv_salary_ramesh",
      societyId: "soc_greenvalley",
      title: "Salary Payout - Ramesh Kumar (Cleaning)",
      category: "Salary",
      amount: 12000,
      expenseDate: "2026-05-31",
      paidTo: "Ramesh Kumar"
    }
  ],
  complaints: [
    {
      id: "cmp_gv_water_leak",
      societyId: "soc_greenvalley",
      apartmentId: "apt_green_a101",
      residentId: "usr_owner_rahul",
      title: "Water Seepage in Kitchen Ceiling",
      description: "There is constant water leakage from flat A202 kitchen floor which is seeping into my ceiling. Please fix immediately.",
      category: "Plumbing",
      status: "Open",
      createdAt: "2026-06-10T11:30:00Z"
    },
    {
      id: "cmp_gv_power_cut",
      societyId: "soc_greenvalley",
      apartmentId: "apt_green_a102",
      residentId: "usr_owner_priya",
      title: "Corridor Lights Not Working",
      description: "All corridor tube lights on first floor wing A are fused. It's completely dark at night.",
      category: "Electrical",
      status: "Resolved",
      createdAt: "2026-06-05T18:15:00Z"
    }
  ]
};

const DB_STORAGE_KEY = "societym_db";
const SESSION_USER_KEY = "societym_user";

export const DBProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [database, setDatabase] = useState<DatabaseSchema>({
    societies: [],
    users: [],
    apartments: [],
    bills: [],
    payments: [],
    receipts: [],
    notifications: [],
    staff: [],
    expenses: [],
    complaints: []
  });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize DB from LocalStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedDB = localStorage.getItem(DB_STORAGE_KEY);
      if (storedDB) {
        try {
          setDatabase(JSON.parse(storedDB));
        } catch (e) {
          console.error("Error parsing stored DB, resetting to seed", e);
          localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(SEED_DATA));
          setDatabase(SEED_DATA);
        }
      } else {
        localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(SEED_DATA));
        setDatabase(SEED_DATA);
      }

      const storedUser = sessionStorage.getItem(SESSION_USER_KEY);
      if (storedUser) {
        try {
          setCurrentUser(JSON.parse(storedUser));
        } catch (e) {
          console.error("Error parsing stored session user", e);
        }
      }
      setIsLoaded(true);
    }
  }, []);

  // Save DB to LocalStorage on change
  const saveDB = (newDB: DatabaseSchema) => {
    setDatabase(newDB);
    if (typeof window !== "undefined") {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(newDB));
    }
  };

  const reloadDB = () => {
    if (typeof window !== "undefined") {
      const storedDB = localStorage.getItem(DB_STORAGE_KEY);
      if (storedDB) {
        setDatabase(JSON.parse(storedDB));
      }
    }
  };

  const login = (email: string, password?: string) => {
    const user = database.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return { success: false, error: "User not found with this email." };
    }
    if (password && user.password !== password) {
      return { success: false, error: "Incorrect password." };
    }

    setCurrentUser(user);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
    }
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(SESSION_USER_KEY);
    }
  };

  // Helper: current active user's society details
  const currentSociety = currentUser?.societyId 
    ? database.societies.find(s => s.id === currentUser.societyId) || null
    : null;

  // --- SUPER ADMIN CRUD FUNCTIONS ---

  const createSociety = (societyData: Omit<Society, "id">) => {
    const id = "soc_" + Math.random().toString(36).substring(2, 11);
    const newSociety: Society = {
      ...societyData,
      id
    };
    
    // Auto-create some vacant apartments for demonstration
    const newApartments: Apartment[] = [];
    for (let i = 1; i <= Math.min(societyData.totalApartments, 10); i++) {
      const floor = Math.ceil(i / 4);
      const wing = i % 2 === 0 ? "B" : "A";
      const apartmentNumber = `${wing}${floor}0${i - (floor - 1) * 4}`;
      newApartments.push({
        id: `apt_${id}_${apartmentNumber.toLowerCase()}`,
        societyId: id,
        apartmentNumber,
        floor,
        wing,
        areaSqFt: 1000 + (i % 3) * 150,
        status: "Vacant"
      });
    }

    const updatedDB = {
      ...database,
      societies: [...database.societies, newSociety],
      apartments: [...database.apartments, ...newApartments]
    };
    saveDB(updatedDB);
  };

  const updateSociety = (id: string, societyData: Partial<Society>) => {
    const updatedSocieties = database.societies.map(s => 
      s.id === id ? { ...s, ...societyData } : s
    );
    saveDB({ ...database, societies: updatedSocieties });
  };

  const deleteSociety = (id: string) => {
    const updatedSocieties = database.societies.filter(s => s.id !== id);
    const updatedApartments = database.apartments.filter(a => a.societyId !== id);
    const updatedBills = database.bills.filter(b => b.societyId !== id);
    
    // Filter users belonging to this society
    const updatedUsers = database.users.filter(u => u.societyId !== id);

    saveDB({
      ...database,
      societies: updatedSocieties,
      apartments: updatedApartments,
      bills: updatedBills,
      users: updatedUsers
    });
  };

  // --- SOCIETY ADMIN CRUD FUNCTIONS ---

  const createApartment = (apartmentData: Omit<Apartment, "id">) => {
    const id = `apt_${apartmentData.societyId}_${apartmentData.apartmentNumber.toLowerCase()}`;
    // Check if exists
    if (database.apartments.some(a => a.id === id)) return;

    const newApartment: Apartment = {
      ...apartmentData,
      id
    };

    // Update total apartment count in society
    const updatedSocieties = database.societies.map(s => 
      s.id === apartmentData.societyId 
        ? { ...s, totalApartments: s.totalApartments + 1 } 
        : s
    );

    saveDB({
      ...database,
      societies: updatedSocieties,
      apartments: [...database.apartments, newApartment]
    });
  };

  const updateApartment = (id: string, apartmentData: Partial<Apartment>) => {
    const updatedApartments = database.apartments.map(a => 
      a.id === id ? { ...a, ...apartmentData } : a
    );
    saveDB({ ...database, apartments: updatedApartments });
  };

  const createOwner = (ownerData: Omit<User, "id" | "role" | "createdAt">, apartmentId: string) => {
    const id = "usr_owner_" + Math.random().toString(36).substring(2, 11);
    
    const newOwner: User = {
      ...ownerData,
      id,
      role: "owner",
      apartmentId,
      createdAt: new Date().toISOString()
    };

    // Update the apartment status to Occupied and link owner
    const updatedApartments = database.apartments.map(a => 
      a.id === apartmentId 
        ? { ...a, status: "Occupied" as const, ownerId: id } 
        : a
    );

    saveDB({
      ...database,
      users: [...database.users, newOwner],
      apartments: updatedApartments
    });
  };

  const updateOwner = (id: string, ownerData: Partial<User>) => {
    const updatedUsers = database.users.map(u => 
      u.id === id ? { ...u, ...ownerData } : u
    );
    saveDB({ ...database, users: updatedUsers });
  };

  const generateBills = (month: string, year: number, amount: number) => {
    if (!currentUser || !currentUser.societyId) {
      return { success: false, generated: 0, message: "Unauthorized or no society assigned." };
    }
    
    const societyId = currentUser.societyId;
    const occupiedApartments = database.apartments.filter(
      a => a.societyId === societyId && a.status === "Occupied" && a.ownerId
    );

    if (occupiedApartments.length === 0) {
      return { success: false, generated: 0, message: "No occupied apartments with owners found in this society." };
    }

    // Check if bills already generated for this month/year
    const existingBills = database.bills.filter(
      b => b.societyId === societyId && b.month === month && b.year === year
    );

    if (existingBills.length > 0) {
      return { 
        success: false, 
        generated: 0, 
        message: `Bills for ${month} ${year} have already been generated.` 
      };
    }

    const newBills: MaintenanceBill[] = [];
    const newNotifications: NotificationLog[] = [];

    const dueDate = `${year}-${month === "January" ? "01" : month === "February" ? "02" : month === "March" ? "03" : month === "April" ? "04" : month === "May" ? "05" : month === "June" ? "06" : month === "July" ? "07" : month === "August" ? "08" : month === "September" ? "09" : month === "October" ? "10" : month === "November" ? "11" : "12"}-15`;

    occupiedApartments.forEach(apt => {
      const billId = `bill_${societyId.substring(4)}_${month.toLowerCase()}_${year}_${apt.apartmentNumber.toLowerCase()}`;
      newBills.push({
        id: billId,
        societyId,
        apartmentId: apt.id,
        month,
        year,
        amount,
        status: "Due",
        dueDate,
        createdAt: new Date().toISOString()
      });

      if (apt.ownerId) {
        newNotifications.push({
          id: `not_${billId}`,
          userId: apt.ownerId,
          channel: "SMS",
          type: "Bill Generated",
          message: `Your ${month} ${year} maintenance bill of ₹${amount} has been generated. Due date: ${dueDate}`,
          sentAt: new Date().toISOString(),
          status: "Sent"
        });
      }
    });

    saveDB({
      ...database,
      bills: [...database.bills, ...newBills],
      notifications: [...database.notifications, ...newNotifications]
    });

    return { 
      success: true, 
      generated: newBills.length, 
      message: `Successfully generated ${newBills.length} maintenance bills for ${month} ${year}.` 
    };
  };

  const sendReminder = (billId: string) => {
    const bill = database.bills.find(b => b.id === billId);
    if (!bill || bill.status === "Paid") return;

    const apartment = database.apartments.find(a => a.id === bill.apartmentId);
    if (!apartment || !apartment.ownerId) return;

    const newNotification: NotificationLog = {
      id: `not_remind_${billId}_${Date.now()}`,
      userId: apartment.ownerId,
      channel: "WhatsApp",
      type: "Payment Reminder",
      message: `Gentle Reminder: Your maintenance payment of ₹${bill.amount} for ${bill.month} ${bill.year} is due by ${bill.dueDate}. Please pay soon.`,
      sentAt: new Date().toISOString(),
      status: "Sent"
    };

    saveDB({
      ...database,
      notifications: [...database.notifications, newNotification]
    });
  };

  // --- OWNER PAYMENTS AND RECEIPTS ---

  const processPayment = (billId: string, method: Payment["paymentMethod"]) => {
    const bill = database.bills.find(b => b.id === billId);
    if (!bill || bill.status === "Paid") {
      return { success: false, receiptId: "" };
    }

    const payId = "pay_" + Math.random().toString(36).substring(2, 11);
    const rcptId = "rcpt_" + Math.random().toString(36).substring(2, 11);
    const transactionId = "TXN" + Math.floor(10000000 + Math.random() * 90000000).toString();
    const receiptNumber = `REC-${bill.year}-${bill.month === "January" ? "01" : bill.month === "February" ? "02" : bill.month === "March" ? "03" : bill.month === "April" ? "04" : bill.month === "May" ? "05" : bill.month === "June" ? "06" : bill.month === "July" ? "07" : bill.month === "August" ? "08" : bill.month === "September" ? "09" : bill.month === "October" ? "10" : bill.month === "November" ? "11" : "12"}-${Math.floor(100 + Math.random() * 900)}`;

    const newPayment: Payment = {
      id: payId,
      billId,
      ownerId: currentUser?.id || "",
      amount: bill.amount,
      transactionId,
      paymentMethod: method,
      paymentDate: new Date().toISOString(),
      status: "Success"
    };

    const newReceipt: Receipt = {
      id: rcptId,
      paymentId: payId,
      receiptNumber,
      generatedAt: new Date().toISOString()
    };

    const updatedBills = database.bills.map(b => 
      b.id === billId ? { ...b, status: "Paid" as const } : b
    );

    const newNotification: NotificationLog = {
      id: `not_pay_${payId}`,
      userId: currentUser?.id || "",
      channel: "Email",
      type: "Payment Success",
      message: `Payment of ₹${bill.amount} received successfully for ${bill.month} ${bill.year} maintenance. Receipt ${receiptNumber} generated.`,
      sentAt: new Date().toISOString(),
      status: "Sent"
    };

    saveDB({
      ...database,
      bills: updatedBills,
      payments: [...database.payments, newPayment],
      receipts: [...database.receipts, newReceipt],
      notifications: [...database.notifications, newNotification]
    });

    return { success: true, receiptId: rcptId };
  };

  // --- STAFF MANAGEMENT FUNCTIONS ---
  const createStaff = (staffData: Omit<Staff, "id">) => {
    const id = "stf_" + Math.random().toString(36).substring(2, 11);
    const newStaff: Staff = { ...staffData, id };
    saveDB({
      ...database,
      staff: [...(database.staff || []), newStaff]
    });
  };

  const updateStaff = (id: string, staffData: Partial<Staff>) => {
    const updatedStaff = (database.staff || []).map(s => 
      s.id === id ? { ...s, ...staffData } : s
    );
    saveDB({ ...database, staff: updatedStaff });
  };

  const deleteStaff = (id: string) => {
    const updatedStaff = (database.staff || []).filter(s => s.id !== id);
    saveDB({ ...database, staff: updatedStaff });
  };

  // --- EXPENSE MANAGEMENT FUNCTIONS ---
  const createExpense = (expenseData: Omit<SocietyExpense, "id">) => {
    const id = "exp_" + Math.random().toString(36).substring(2, 11);
    const newExpense: SocietyExpense = { ...expenseData, id };
    saveDB({
      ...database,
      expenses: [...(database.expenses || []), newExpense]
    });
  };

  const deleteExpense = (id: string) => {
    const updatedExpenses = (database.expenses || []).filter(e => e.id !== id);
    saveDB({ ...database, expenses: updatedExpenses });
  };

  // --- COMPLAINTS HELP-DESK FUNCTIONS ---
  const createComplaint = (complaintData: Omit<Complaint, "id" | "status" | "createdAt">) => {
    const id = "cmp_" + Math.random().toString(36).substring(2, 11);
    const newComplaint: Complaint = {
      ...complaintData,
      id,
      status: "Open",
      createdAt: new Date().toISOString()
    };
    saveDB({
      ...database,
      complaints: [...(database.complaints || []), newComplaint]
    });
  };

  const resolveComplaint = (id: string) => {
    const updatedComplaints = (database.complaints || []).map(c => 
      c.id === id ? { ...c, status: "Resolved" as const } : c
    );
    saveDB({ ...database, complaints: updatedComplaints });
  };

  // While database is loading from localStorage, we don't render the kids, preventing hydration mismatches.
  if (!isLoaded) {
    return null;
  }

  return (
    <DBContext.Provider value={{
      database,
      currentUser,
      currentSociety,
      login,
      logout,
      createSociety,
      updateSociety,
      deleteSociety,
      createApartment,
      updateApartment,
      createOwner,
      updateOwner,
      generateBills,
      sendReminder,
      processPayment,
      createStaff,
      updateStaff,
      deleteStaff,
      createExpense,
      deleteExpense,
      createComplaint,
      resolveComplaint,
      reloadDB
    }}>
      {children}
    </DBContext.Provider>
  );
};

export const useDB = () => {
  const context = useContext(DBContext);
  if (context === undefined) {
    throw new Error("useDB must be used within a DBProvider");
  }
  return context;
};
