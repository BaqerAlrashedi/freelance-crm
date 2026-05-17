import prisma from '../../lib/prisma';

export interface ClientData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  country?: string;
  taxNumber?: string;
  notes?: string;
}

export async function listClients(
  orgId: string,
  query: { search?: string; page?: number; limit?: number }
) {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  const skip = (page - 1) * limit;

  const where: any = { organizationId: orgId };
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
      { company: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.client.count({ where }),
  ]);

  return { clients, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function createClient(orgId: string, data: ClientData) {
  return prisma.client.create({
    data: { ...data, organizationId: orgId },
  });
}

export async function getClientById(orgId: string, id: string) {
  const client = await prisma.client.findFirst({
    where: { id, organizationId: orgId },
    include: {
      invoices: {
        select: { id: true, number: true, total: true, status: true, dueDate: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
    },
  });

  if (!client) {
    const err = new Error('Client not found') as any;
    err.statusCode = 404;
    throw err;
  }

  const invoiceStats = await prisma.invoice.aggregate({
    where: { clientId: id, organizationId: orgId },
    _count: { id: true },
    _sum: { total: true },
  });

  const paidStats = await prisma.invoice.aggregate({
    where: { clientId: id, organizationId: orgId, status: 'PAID' },
    _sum: { total: true },
  });

  return {
    ...client,
    stats: {
      totalInvoices: invoiceStats._count.id,
      totalBilled: invoiceStats._sum.total ?? 0,
      totalPaid: paidStats._sum.total ?? 0,
    },
  };
}

export async function updateClient(orgId: string, id: string, data: Partial<ClientData>) {
  const client = await prisma.client.findFirst({ where: { id, organizationId: orgId } });
  if (!client) {
    const err = new Error('Client not found') as any;
    err.statusCode = 404;
    throw err;
  }

  return prisma.client.update({ where: { id }, data });
}

export async function deleteClient(orgId: string, id: string) {
  const client = await prisma.client.findFirst({ where: { id, organizationId: orgId } });
  if (!client) {
    const err = new Error('Client not found') as any;
    err.statusCode = 404;
    throw err;
  }

  const invoiceCount = await prisma.invoice.count({
    where: { clientId: id, organizationId: orgId },
  });

  if (invoiceCount > 0) {
    const err = new Error(
      `Cannot delete client with ${invoiceCount} associated invoice(s). Archive or delete invoices first.`
    ) as any;
    err.statusCode = 409;
    throw err;
  }

  await prisma.client.delete({ where: { id } });
  return { message: 'Client deleted successfully' };
}
