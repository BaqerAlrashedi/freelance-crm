export interface User {
  id: string;
  name: string;
  email: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country: string;
  currency: string;
  logoUrl?: string;
  taxNumber?: string;
  plan: 'STARTER' | 'PRO' | 'BUSINESS';
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  country?: string;
  taxNumber?: string;
  notes?: string;
  createdAt: string;
  _count?: { invoices: number };
}

export interface InvoiceItem {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  number: string;
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  issueDate: string;
  dueDate: string;
  notes?: string;
  terms?: string;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  currency: string;
  stripePaymentUrl?: string;
  paidAt?: string;
  sentAt?: string;
  client: Client;
  items: InvoiceItem[];
  createdAt: string;
}

export interface Quote {
  id: string;
  number: string;
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  issueDate: string;
  expiryDate: string;
  notes?: string;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  currency: string;
  client: Client;
  items: InvoiceItem[];
  createdAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  pendingAmount: number;
  totalInvoices: number;
  totalClients: number;
  invoicesByStatus: { status: string; _count: number }[];
  revenueByMonth: { month: string; revenue: number }[];
  overdueInvoices: Invoice[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
