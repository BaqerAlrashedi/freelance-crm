import prisma from '../../lib/prisma';

export interface QuoteItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface QuoteInput {
  clientId: string;
  expiryDate: string | Date;
  notes?: string;
  taxRate?: number;
  discount?: number;
  currency?: string;
  items: QuoteItemInput[];
}

function calculateTotals(
  items: QuoteItemInput[],
  taxRate: number,
  discount: number
): { subtotal: number; taxAmount: number; total: number } {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const total = Math.max(0, subtotal + taxAmount - discount);
  return { subtotal, taxAmount, total };
}

export async function generateQuoteNumber(orgId: string): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.quote.count({
    where: {
      organizationId: orgId,
      number: { startsWith: `QUO-${year}-` },
    },
  });
  const seq = String(count + 1).padStart(4, '0');
  return `QUO-${year}-${seq}`;
}

export async function listQuotes(
  orgId: string,
  filters: {
    status?: string;
    clientId?: string;
    search?: string;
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
  if (filters.search) {
    where.OR = [
      { number: { contains: filters.search, mode: 'insensitive' } },
      { client: { name: { contains: filters.search, mode: 'insensitive' } } },
    ];
  }

  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        client: { select: { id: true, name: true, email: true, company: true } },
        items: true,
      },
    }),
    prisma.quote.count({ where }),
  ]);

  return { quotes, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function createQuote(orgId: string, userId: string, data: QuoteInput) {
  const number = await generateQuoteNumber(orgId);
  const taxRate = data.taxRate ?? 0;
  const discount = data.discount ?? 0;
  const { subtotal, taxAmount, total } = calculateTotals(data.items, taxRate, discount);

  return prisma.quote.create({
    data: {
      number,
      organizationId: orgId,
      userId,
      clientId: data.clientId,
      expiryDate: new Date(data.expiryDate),
      notes: data.notes,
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

export async function getQuoteById(orgId: string, id: string) {
  const quote = await prisma.quote.findFirst({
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

  if (!quote) {
    const err = new Error('Quote not found') as any;
    err.statusCode = 404;
    throw err;
  }

  return quote;
}

export async function updateQuote(orgId: string, id: string, data: Partial<QuoteInput>) {
  const existing = await prisma.quote.findFirst({ where: { id, organizationId: orgId } });
  if (!existing) {
    const err = new Error('Quote not found') as any;
    err.statusCode = 404;
    throw err;
  }

  if (existing.status !== 'DRAFT') {
    const err = new Error('Only DRAFT quotes can be edited') as any;
    err.statusCode = 400;
    throw err;
  }

  const taxRate = data.taxRate ?? Number(existing.taxRate);
  const discount = data.discount ?? Number(existing.discount);

  const updateData: any = {};
  if (data.clientId !== undefined) updateData.clientId = data.clientId;
  if (data.expiryDate !== undefined) updateData.expiryDate = new Date(data.expiryDate);
  if (data.notes !== undefined) updateData.notes = data.notes;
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

  return prisma.quote.update({
    where: { id },
    data: updateData,
    include: { client: true, items: true },
  });
}

export async function deleteQuote(orgId: string, id: string) {
  const quote = await prisma.quote.findFirst({ where: { id, organizationId: orgId } });
  if (!quote) {
    const err = new Error('Quote not found') as any;
    err.statusCode = 404;
    throw err;
  }

  if (quote.status !== 'DRAFT') {
    const err = new Error('Only DRAFT quotes can be deleted') as any;
    err.statusCode = 400;
    throw err;
  }

  await prisma.quote.delete({ where: { id } });
  return { message: 'Quote deleted successfully' };
}

export async function convertQuoteToInvoice(orgId: string, userId: string, quoteId: string) {
  const quote = await prisma.quote.findFirst({
    where: { id: quoteId, organizationId: orgId },
    include: { items: true },
  });

  if (!quote) {
    const err = new Error('Quote not found') as any;
    err.statusCode = 404;
    throw err;
  }

  if (!['DRAFT', 'SENT', 'ACCEPTED'].includes(quote.status)) {
    const err = new Error('Only DRAFT, SENT, or ACCEPTED quotes can be converted') as any;
    err.statusCode = 400;
    throw err;
  }

  // Generate invoice number
  const year = new Date().getFullYear();
  const invCount = await prisma.invoice.count({
    where: { organizationId: orgId, number: { startsWith: `INV-${year}-` } },
  });
  const invoiceNumber = `INV-${year}-${String(invCount + 1).padStart(4, '0')}`;

  // Derive a due date 30 days from now
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30);

  const [invoice] = await prisma.$transaction([
    prisma.invoice.create({
      data: {
        number: invoiceNumber,
        organizationId: orgId,
        userId,
        clientId: quote.clientId,
        dueDate,
        notes: quote.notes,
        taxRate: quote.taxRate,
        taxAmount: quote.taxAmount,
        subtotal: quote.subtotal,
        discount: quote.discount,
        total: quote.total,
        currency: quote.currency,
        items: {
          create: quote.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.total,
          })),
        },
      },
      include: { client: true, items: true },
    }),
    prisma.quote.update({
      where: { id: quoteId },
      data: { status: 'ACCEPTED' },
    }),
  ]);

  return invoice;
}
