import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const prisma = new PrismaClient({ adapter });

export const getStats = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;

    const [
      totalClients,
      totalProjects,
      totalInvoices,
      paidInvoices,
      unpaidInvoices,
      overdueInvoices,
      recentClients,
      projectsByStatus,
    ] = await Promise.all([
      prisma.client.count({ where: { userId } }),
      prisma.project.count({ where: { userId } }),
      prisma.invoice.count({ where: { userId } }),
      prisma.invoice.aggregate({
        where: { userId, status: 'PAID' },
        _sum: { amount: true },
      }),
      prisma.invoice.aggregate({
        where: { userId, status: 'UNPAID' },
        _sum: { amount: true },
      }),
      prisma.invoice.aggregate({
        where: { userId, status: 'OVERDUE' },
        _sum: { amount: true },
      }),
      prisma.client.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.project.groupBy({
        by: ['status'],
        where: { userId },
        _count: true,
      }),
    ]);

    res.json({
      totalClients,
      totalProjects,
      totalInvoices,
      revenue: {
        paid: paidInvoices._sum.amount || 0,
        unpaid: unpaidInvoices._sum.amount || 0,
        overdue: overdueInvoices._sum.amount || 0,
      },
      recentClients,
      projectsByStatus,
    });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};