// Backend API Types matching Laravel API documentation

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'Accounts' | 'Employee';
  department: string;
  is_active: boolean;
  email_verified_at?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RequestLineItem {
  id: number;
  request_id: number;
  amount: string;
  category_id: number;
  description: string;
  attachment_path?: string;
  created_at: string;
  updated_at: string;
  category?: Category;
}

export interface RequestApprover {
  id: number;
  request_id: number;
  approver_id: number;
  approval_order: number;
  status: 'pending' | 'approved' | 'rejected' | 'send_back';
  comment?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
  approver: User;
}

export interface Request {
  id: number;
  type: 'expense' | 'pre-book';
  user_id: number;
  department: string;
  subject?: string;
  reason?: string;
  project?: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';
  current_stage: 'manager' | 'accounts' | 'completed';
  total_amount: string;
  submitted_at?: string;
  created_at: string;
  updated_at: string;
  user: User;
  line_items: RequestLineItem[];
  approvers: RequestApprover[];
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  code: string;
  budget_limit?: string;
  requires_approval: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: number;
  name: string;
  code?: string;
  description?: string;
  manager_id?: number;
  status: 'Active' | 'Inactive';
  created_at: string;
  updated_at: string;
  manager?: User;
  users_count?: number;
  requests_count?: number;
  requests_sum_total_amount?: string;
}

export interface Notification {
  id: number;
  user_id: number;
  type: string;
  title: string;
  message: string;
  read_at?: string;
  data?: any;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  pending_requests: number;
  approved_this_month: number;
  approved_amount: number;
  draft_requests: number;
  total_requests: number;
  rejected_requests: number;
  funded_requests: number;
  total_amount: number;
  department_stats?: {
    total_employees: number;
    department_requests: number;
    department_pending: number;
  };
  recent_activity: Array<{
    id: number;
    type: string;
    status: string;
    amount: string;
    requester: string;
    updated_at: string;
    title: string;
  }>;
}

export interface QuickStats {
  pending: number;
  approved_month: number;
  draft: number;
  total_amount: number;
}

export interface SpendingReport {
  category?: string;
  person?: string;
  department?: string;
  amount: string;
  count: number;
}

export interface SpendReport {
  category_spend?: {
    category: string;
    amount: number;
    count: number;
    percentage: number;
  }[];
  department_spend?: {
    department: string;
    amount: number;
    count: number;
    percentage: number;
  }[];
  person_spend?: {
    name: string;
    amount: number;
    count: number;
    percentage: number;
  }[];
}

export interface Setting {
  id: number;
  key: string;
  value: any;
  type: 'string' | 'boolean' | 'integer' | 'json';
  description?: string;
  created_at: string;
  updated_at: string;
}

// Request/Response DTOs for API calls

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateUserRequest {
  email: string;
  fullName: string;
  role: 'Admin' | 'Manager' | 'Accounts' | 'Employee';
  department: string;
  isActive: boolean;
  password?: string;
}

export interface UpdateUserRequest extends CreateUserRequest {}

export interface CreateRequestData {
  type: 'expense' | 'pre-book';
  subject?: string;
  reason?: string;
  project?: string;
  department?: string;
  line_items: Array<{
    amount: number;
    category_id: number;
    description: string;
  }>;
  approvers?: number[];
}

export interface UpdateRequestData extends CreateRequestData {}

export interface ApproveRequestData {
  action: 'approve' | 'reject' | 'send_back';
  comment?: string;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  code: string;
  budget_limit?: number;
  requires_approval: boolean;
}

export interface UpdateCategoryRequest extends CreateCategoryRequest {}

export interface CreateDepartmentRequest {
  name: string;
  description?: string;
  manager_id?: number;
  status: 'Active' | 'Inactive';
}

export interface UpdateDepartmentRequest extends CreateDepartmentRequest {}

export interface UpdateSettingRequest {
  value: any;
  type: 'string' | 'boolean' | 'integer' | 'json';
}

// Filter/Query parameters

export interface RequestFilters {
  page?: number;
  per_page?: number;
  status?: 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';
  type?: 'expense' | 'pre-book';
  search?: string;
  my_requests?: boolean;
}

export interface UserFilters {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
}

export interface SpendingReportFilters {
  by: 'category' | 'person' | 'department';
  date_from?: string;
  date_to?: string;
  department?: string;
  user?: number;
  project?: string;
}

export interface DetailedRequestsFilters {
  date_from?: string;
  date_to?: string;
  department?: string;
  category?: string;
  user?: string;
}

export interface NotificationFilters {
  per_page?: number;
}

// Utility types for form handling

export interface FormValidationError {
  field: string;
  message: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}

// Frontend-specific types (converted from backend types)

export interface UIRequest {
  id: string;
  title: string;
  description: string;
  type: 'expense' | 'prebook';
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';
  priority: 'high' | 'medium' | 'low'; // Frontend-only field
  amount: number;
  submittedDate: string;
  department: string;
  category: string;
  requesterId: string;
  requesterName: string;
  project?: string;
  approvers: UIApprover[];
  currentStage: string;
  lineItems: UILineItem[];
  receipts?: string[];
}

export interface UILineItem {
  id: string;
  description: string;
  amount: number;
  category: string;
  receipt?: string;
}

export interface UIApprover {
  id: string;
  name: string;
  role: string;
  status: 'pending' | 'approved' | 'rejected';
  date?: string;
}

export interface UIDepartment {
  id: string;
  name: string;
  managerId?: string;
  description: string;
  status: 'active' | 'inactive';
  employeeCount: number;
}

export interface UICategory {
  id: string;
  name: string;
  code: string;
  description: string;
  status: 'active' | 'inactive';
  requestCount: number;
}

export interface UIUser {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'accounts' | 'admin';
  department: string;
  status: 'active' | 'inactive';
  lastLogin: string;
}

// Conversion utility types and functions will be in a separate file