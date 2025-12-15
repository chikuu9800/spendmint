export interface Request {
  id: string;
  title: string;
  description: string;
  type: 'expense' | 'prebook';
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';
  priority: 'high' | 'medium' | 'low';
  amount: number;
  submittedDate: string;
  department: string;
  category: string;
  requesterId: string;
  requesterName: string;
  project?: string;
  approvers: Approver[];
  currentStage: string;
  lineItems: LineItem[];
  receipts?: string[];
}

export interface LineItem {
  id: string;
  description: string;
  amount: number;
  category: string;
  receipt?: string;
}

export interface Approver {
  id: string;
  name: string;
  role: string;
  status: 'pending' | 'approved' | 'rejected';
  date?: string;
}

export interface Department {
  id: string;
  name: string;
  managerId?: string;
  description: string;
  status: 'active' | 'inactive';
  employeeCount: number;
}

export interface Category {
  id: string;
  name: string;
  code: string;
  description: string;
  status: 'active' | 'inactive';
  requestCount: number;
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'accounts' | 'admin';
  department: string;
  status: 'active' | 'inactive';
  lastLogin: string;
}

export interface AdvanceRequest {
  id: string;
  title: string;
  amount: number;
  status: 'approved' | 'funded';
  requesterId: string;
  requesterName: string;
  department: string;
  submittedDate: string;
  installments: string;
}

export interface Settlement {
  id: string;
  requestId: string;
  title: string;
  originalAmount: number;
  actualAmount: number;
  difference: number;
  status: 'funded' | 'finalized';
  requesterId: string;
  requesterName: string;
  department: string;
  settlementDate: string;
  receipts: string[];
}

export const mockRequests: Request[] = [
  {
    id: 'REQ-001',
    title: 'electronics',
    description: 'need a monitor',
    type: 'expense',
    status: 'pending',
    priority: 'medium',
    amount: 10000,
    submittedDate: '2025-09-28',
    department: 'IT',
    category: 'Office Supplies',
    requesterId: '1',
    requesterName: 'Employee User',
    currentStage: 'Accounts Review',
    approvers: [
      { id: '2', name: 'Manager User', role: 'Manager', status: 'approved', date: '2025-09-26' },
      { id: '3', name: 'Sarika Ahire', role: 'Accounts', status: 'pending' },
    ],
    lineItems: [
      { id: 'L1', description: 'Dell Monitor 27"', amount: 10000, category: 'Office Supplies' },
    ],
  },
  {
    id: 'REQ-002',
    title: 'new af',
    description: 'office supplies',
    type: 'expense',
    status: 'pending',
    priority: 'medium',
    amount: 300,
    submittedDate: '2025-09-23',
    department: 'Marketing',
    category: 'Office Supplies',
    requesterId: '1',
    requesterName: 'Employee User',
    currentStage: 'Manager Review',
    approvers: [
      { id: '2', name: 'Manager User', role: 'Manager', status: 'pending' },
    ],
    lineItems: [
      { id: 'L2', description: 'Stationery', amount: 300, category: 'Office Supplies' },
    ],
  },
  {
    id: 'REQ-003',
    title: 'dasfs',
    description: 'test',
    type: 'expense',
    status: 'draft',
    priority: 'medium',
    amount: 98,
    submittedDate: '2025-09-20',
    department: 'Business Development',
    category: 'Meals',
    requesterId: '1',
    requesterName: 'Employee User',
    currentStage: 'Draft',
    approvers: [],
    lineItems: [
      { id: 'L3', description: 'Lunch meeting', amount: 98, category: 'Meals' },
    ],
  },
  {
    id: 'REQ-004',
    title: 'Nashik Travel',
    description: 'Pune-Nashik Travel',
    type: 'expense',
    status: 'pending',
    priority: 'medium',
    amount: 2450,
    submittedDate: '2025-09-24',
    department: 'Accounts',
    category: 'Travel',
    requesterId: '1',
    requesterName: 'Employee User',
    currentStage: 'Manager Review',
    approvers: [
      { id: '4', name: 'Admin User', role: 'Admin', status: 'approved' },
      { id: '3', name: 'Accounts User', role: 'Accounts', status: 'approved' },
      { id: '2', name: 'Manager User', role: 'Manager', status: 'pending' },
    ],
    lineItems: [
      { id: 'L4', description: 'Travel expenses', amount: 2450, category: 'Travel' },
    ],
  },
  {
    id: 'REQ-005',
    title: 'new office',
    description: 'office furniture',
    type: 'expense',
    status: 'pending',
    priority: 'medium',
    amount: 20000,
    submittedDate: '2025-09-22',
    department: 'IT',
    category: 'Equipment',
    requesterId: '1',
    requesterName: 'Employee User',
    currentStage: 'Manager Review',
    approvers: [
      { id: '2', name: 'Manager User', role: 'Manager', status: 'pending' },
    ],
    lineItems: [
      { id: 'L5', description: 'Ergonomic chair', amount: 20000, category: 'Equipment' },
    ],
  },
  {
    id: 'REQ-006',
    title: 'solapur',
    description: 'advance for travel',
    type: 'prebook',
    status: 'approved',
    priority: 'medium',
    amount: 2000,
    submittedDate: '2025-09-23',
    department: 'IT',
    category: 'Travel',
    requesterId: '1',
    requesterName: 'Employee User',
    currentStage: 'Ready for Funding',
    approvers: [
      { id: '2', name: 'Manager User', role: 'Manager', status: 'approved', date: '2025-09-27' },
    ],
    lineItems: [
      { id: 'L6', description: 'Travel advance', amount: 2000, category: 'Travel' },
    ],
  },
];

export const mockDepartments: Department[] = [
  { id: 'D1', name: 'IT', managerId: '2', description: 'Information Technology', status: 'active', employeeCount: 12 },
  { id: 'D2', name: 'Accounts', managerId: '3', description: 'Finance and Accounts', status: 'active', employeeCount: 8 },
  { id: 'D3', name: 'HR', managerId: '4', description: 'Human Resources', status: 'active', employeeCount: 6 },
  { id: 'D4', name: 'Business Development', description: 'Business Growth', status: 'active', employeeCount: 10 },
  { id: 'D5', name: 'Sales', description: 'Sales Department', status: 'active', employeeCount: 15 },
  { id: 'D6', name: 'Marketing', managerId: '2', description: 'Marketing Department', status: 'active', employeeCount: 7 },
];

export const mockCategories: Category[] = [
  { id: 'C1', name: 'Travel', code: 'CAT-001', description: 'Business travel expenses including airfare, hotels, and transportation', status: 'active', requestCount: 8 },
  { id: 'C2', name: 'Meals', code: 'CAT-002', description: 'Business meals and entertainment expenses', status: 'active', requestCount: 19 },
  { id: 'C3', name: 'Office Supplies', code: 'CAT-003', description: 'General office supplies and stationery', status: 'active', requestCount: 16 },
  { id: 'C4', name: 'Equipment', code: 'CAT-004', description: 'Computer equipment, peripherals, and hardware', status: 'active', requestCount: 6 },
  { id: 'C5', name: 'Software', code: 'CAT-005', description: 'Software licenses and subscriptions', status: 'active', requestCount: 12 },
  { id: 'C6', name: 'Training', code: 'CAT-006', description: 'Employee training and development', status: 'active', requestCount: 5 },
  { id: 'C7', name: 'Marketing', code: 'CAT-007', description: 'Marketing and advertising expenses', status: 'active', requestCount: 9 },
  { id: 'C8', name: 'Miscellaneous', code: 'CAT-008', description: 'Other business expenses', status: 'active', requestCount: 6 },
];

export const mockUsers: SystemUser[] = [
  { id: '1', name: 'Sanket Ganjegaonkar', email: 'sanket.ganjegaonkar@theimperative.in', role: 'employee', department: 'Software Department', status: 'active', lastLogin: '27/09/2025, 16:06:45' },
  { id: '2', name: 'Manager User', email: 'manager@spendmint.com', role: 'manager', department: 'Marketing', status: 'active', lastLogin: '28/09/2025, 10:30:22' },
  { id: '3', name: 'Sarika Ahire', email: 'sarika.a@theimperative.in', role: 'accounts', department: 'Accounts', status: 'active', lastLogin: '27/09/2025, 16:06:45' },
  { id: '4', name: 'Kalpana Dhage', email: 'kalpana.d@theimperative.in', role: 'admin', department: 'HR', status: 'active', lastLogin: '28/09/2025, 09:15:30' },
  { id: '5', name: 'Aditya Marathe', email: 'aditya.m@theimperative.in', role: 'employee', department: 'IT', status: 'active', lastLogin: '26/09/2025, 14:20:10' },
  { id: '6', name: 'Priya Sharma', email: 'priya.s@theimperative.in', role: 'employee', department: 'Sales', status: 'active', lastLogin: '27/09/2025, 11:45:50' },
  { id: '7', name: 'Rahul Desai', email: 'rahul.d@theimperative.in', role: 'employee', department: 'Marketing', status: 'active', lastLogin: '25/09/2025, 15:30:00' },
  { id: '8', name: 'Neha Patil', email: 'neha.p@theimperative.in', role: 'employee', department: 'HR', status: 'inactive', lastLogin: '20/09/2025, 12:00:00' },
];

export const mockAdvances: AdvanceRequest[] = [
  { id: 'ADV-001', title: 'solapur', amount: 2000, status: 'approved', requesterId: '1', requesterName: 'Employee User', department: 'IT', submittedDate: '2025-09-27', installments: 'Monthly installments' },
  { id: 'ADV-002', title: 'ad', amount: 2000, status: 'approved', requesterId: '2', requesterName: 'Manager User', department: 'Marketing', submittedDate: '2025-09-26', installments: 'Monthly installments' },
  { id: 'ADV-003', title: 'Wifi', amount: 2000, status: 'approved', requesterId: '1', requesterName: 'Employee User', department: 'IT', submittedDate: '2025-09-25', installments: 'Monthly installments' },
];

export const mockSettlements: Settlement[] = [
  { id: 'SET-001', requestId: 'REQ-010', title: 'Pune Visit', originalAmount: 100, actualAmount: 93.01, difference: 6.99, status: 'funded', requesterId: '1', requesterName: 'Employee User', department: 'IT', settlementDate: '2025-09-27', receipts: ['receipt1.pdf'] },
  { id: 'SET-002', requestId: 'REQ-011', title: 'Delhi Meet 2', originalAmount: 100, actualAmount: 102.55, difference: -2.55, status: 'funded', requesterId: '1', requesterName: 'Employee User', department: 'IT', settlementDate: '2025-09-26', receipts: ['receipt2.pdf'] },
  { id: 'SET-003', requestId: 'REQ-012', title: 'Mumbai Conference', originalAmount: 5000, actualAmount: 4850, difference: 150, status: 'funded', requesterId: '2', requesterName: 'Manager User', department: 'Marketing', settlementDate: '2025-09-25', receipts: ['receipt3.pdf'] },
];
