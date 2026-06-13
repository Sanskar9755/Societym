export interface Society {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  totalApartments: number;
}

export type UserRole = 'super-admin' | 'admin' | 'owner';

export interface User {
  id: string;
  name: string;
  email: string;
  mobile: string;
  password?: string; // Stored in plain text for simulation simplicity
  role: UserRole;
  societyId?: string; // Null for super-admin
  apartmentId?: string; // Null for super-admin & admin
  createdAt: string;
}

export interface Apartment {
  id: string;
  societyId: string;
  apartmentNumber: string;
  floor: number;
  wing: string;
  areaSqFt: number;
  status: 'Occupied' | 'Vacant';
  ownerId?: string; // Linked User ID
}

export interface MaintenanceBill {
  id: string;
  societyId: string;
  apartmentId: string;
  month: string; // e.g., "June"
  year: number;  // e.g., 2026
  amount: number;
  status: 'Paid' | 'Due';
  dueDate: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  billId: string;
  ownerId: string;
  amount: number;
  transactionId: string;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'Wallet';
  paymentDate: string;
  status: 'Success' | 'Failed';
}

export interface Receipt {
  id: string;
  paymentId: string;
  receiptNumber: string;
  pdfUrl?: string;
  generatedAt: string;
}

export interface NotificationLog {
  id: string;
  userId: string;
  channel: 'Email' | 'SMS' | 'WhatsApp';
  type: 'Bill Generated' | 'Payment Reminder' | 'Payment Success';
  message: string;
  sentAt: string;
  status: 'Sent' | 'Failed';
}

export interface Staff {
  id: string;
  societyId: string;
  name: string;
  role: 'Cleaning' | 'Electrician' | 'Plumbing' | 'Security' | 'Water Supply' | 'Other';
  mobile: string;
  joiningDate: string;
  salary: number;
  status: 'Active' | 'Inactive';
}

export interface SocietyExpense {
  id: string;
  societyId: string;
  title: string;
  category: 'Salary' | 'Utility' | 'Repairs' | 'Events' | 'Other';
  amount: number;
  expenseDate: string;
  paidTo?: string;
}

export interface Complaint {
  id: string;
  societyId: string;
  apartmentId: string;
  residentId: string;
  title: string;
  description: string;
  category: 'Plumbing' | 'Electrical' | 'Cleanliness' | 'Security' | 'Other';
  status: 'Open' | 'Resolved';
  createdAt: string;
}

export interface DatabaseSchema {
  societies: Society[];
  users: User[];
  apartments: Apartment[];
  bills: MaintenanceBill[];
  payments: Payment[];
  receipts: Receipt[];
  notifications: NotificationLog[];
  staff: Staff[];
  expenses: SocietyExpense[];
  complaints: Complaint[];
}
