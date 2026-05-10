export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  budget?: number;
  deadline?: string;
  clientId: string;
  client?: Client;
  createdAt: string;
}

export interface Invoice {
  id: string;
  amount: number;
  status: 'UNPAID' | 'PAID' | 'OVERDUE';
  dueDate?: string;
  clientId: string;
  client?: Client;
  projectId?: string;
  createdAt: string;
}

export interface Stats {
  totalClients: number;
  totalProjects: number;
  totalInvoices: number;
  revenue: {
    paid: number;
    unpaid: number;
    overdue: number;
  };
  recentClients: Client[];
  projectsByStatus: { status: string; _count: number }[];
}