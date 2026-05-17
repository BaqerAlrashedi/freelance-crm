import { Decimal } from '@prisma/client/runtime/library';
import prisma from '../../lib/prisma';

export interface InvoiceItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceInput {
  clientId: string;
  dueDate: string | Date;
  notes?: string;
  terms?: string;
  taxRate?: number;
  discount?: number;
  currency?: string;
  items: InvoiceItemInput[];
}

function calculateTotals(
  items: InvoiceItemInput[],
  taxRate: number,
  discount: number
): { subtotal: number; taxAmount: number; total: number } {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const total = subtotal + taxAmount - discount;
  return { subtotal, taxAmount, total: Math.max(0, total) };
}

export async function generateInvoiceNumber(orgId: string): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.invoice.count({
    where: {
      organizationId: orgId,
      number: { startsWith: `INV-${year}-` },
    },
  });
  const seq = String(count + 1).padStart(4, '0');
  return `INV-${year}-${seq}`;
}

export async function listInvoices(
  orgId: string,
  filters: {
    status?: string;
    clientId?: string;
    search?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }
) {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(100, Math.max(1, filters.limit ?? 20));
  const skip = (page - 1) * limit;

  const where: any = { organizationId: orgId };

  if (filters.status) where.status = filters.status;
  if (filters.clientId) where.clientId = filters.clientId;
  if (filters.from || filters.to) {
    where.issueDate = {};
    if (filters.from) where.issueDate.gte = new Date(filters.from);
    if (filters.to) where.issueDate.lte = new Date(filters.to);
  }
  if (filters.search) {
    where.OR = [
      { number: { contains: filters.search, mode: 'insensitive' } },
      { client: { name: { contains: filters.search, mode: 'insensitive' } } },
    ];
  }

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        client: { select: { id: true, name: true, email: true, company: true } },
        items: true,
      },
    }),
    prisma.invoice.count({ where }),
  ]);

  return { invoices, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function createInvoice(orgId: string, userId: string, data: InvoiceInput) {
  const number = await generateInvoiceNumber(orgId);
  const taxRate = data.taxRate ?? 0;
  const discount = data.discount ?? 0;
  const { subtotal, taxAmount, total } = calculateTotals(data.items, taxRate, discount);

  return prisma.invoice.create({
    data: {
      number,
      organizationId: orgId,
      userId,
      clientId: data.clientId,
      dueDate: new Date(data.dueDate),
      notes: data.notes,
      terms: data.terms,
      taxRate,
      taxAmount,
      subtotal,
      discount,
      total,
      currency: data.currency ?? 'SAR',
      items: {
        create: data.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.quantity * item.unitPrice,
        })),
      },
    },
    include: {
      client: true,
      items: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });
}

export async function getInvoiceById(orgId: string, id: string) {
  const invoice = await prisma.invoice.findFirst({
    where: { id, organizationId: orgId },
    include: {
      client: true,
      items: true,
      user: { select: { id: true, name: true, email: true } },
      organization: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          address: true,
          city: true,
          country: true,
          taxNumber: true,
          logoUrl: true,
          currency: true,
        },
      },
    },
  });

  if (!invoice) {
    const err = new Error('Invoice not found') as any;
    err.statusCode = 404;
    throw err;
  }

  return invoice;
}

export async function updateInvoice(
  orgId: string,
  id: string,
  data: Partial<InvoiceInput>
) {
  const existing = await prisma.invoice.findFirst({ where: { id, organizationId: orgId } });
  if (!existing) {
    const err = new Error('Invoice not found') as any;
    err.statusCode = 404;
    throw err;
  }

  if (existing.status !== 'DRAFT') {
    const err = new Error('Only DRAFT invoices can be edited') as any;
    err.statusCode = 400;
    throw err;
  }

  const taxRate = data.taxRate ?? Number(existing.taxRate);
  const discount = data.discount ?? Number(existing.discount);

  const updateData: any = {};
  if (data.clientId !== undefined) updateData.clientId = data.clientId;
  if (data.dueDate !== undefined) updateData.dueDate = new Date(data.dueDate);
  if (data.notes !== undefined) updateData.notes = data.notes;
  if (data.terms !== undefined) updateData.terms = data.terms;
  if (data.currency !== undefined) updateData.currency = data.currency;
  updateData.taxRate = taxRate;
  updateData.discount = discount;

  if (data.items) {
    const { subtotal, taxAmount, total } = calculateTotals(data.items, taxRate, discount);
    updateData.subtotal = subtotal;
    updateData.taxAmount = taxAmount;
    updateData.total = total;
    updateData.items = {
      deleteMany: {},
      create: data.items.map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.quantity * item.unitPrice,
      })),
    };
  }

  return prisma.invoice.update({
    where: { id },
    data: updateData,
    include: { client: true, items: true },
  });
}

export async function deleteInvoice(orgId: string, id: string) {
  const invoice = await prisma.invoice.findFirst({ where: { id, organizationId: orgId } });
  if (!invoice) {
    const err = new Error('Invoice not found') as any;
    err.statusCode = 404;
    throw err;
  }

  if (invoice.status !== 'DRAFT') {
    const err = new Error('Only DRAFT invoices can be deleted') as any;
    err.statusCode = 400;
    throw err;
  }

  await prisma.invoice.delete({ where: { id } });
  return { message: 'Invoice deleted successfully' };
}

export async function markInvoiceSent(orgId: string, id: string) {
  const invoice = await prisma.invoice.findFirst({ where: { id, organizationId: orgId } });
  if (!invoice) {
    const err = new Error('Invoice not found') as any;
    err.statusCode = 404;
    throw err;
  }

  return prisma.invoice.update({
    where: { id },
    data: { status: 'SENT', sentAt: new Date() },
    include: { client: true, items: true },
  });
}

export async function markInvoicePaid(orgId: string, id: string) {
  const invoice = await prisma.invoice.findFirst({ where: { id, organizationId: orgId } });
  if (!invoice) {
    const err = new Error('Invoice not found') as any;
    err.statusCode = 404;
    throw err;
  }

  return prisma.invoice.update({
    where: { id },
    data: { status: 'PAID', paidAt: new Date() },
    include: { client: true, items: true },
  });
}
