import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const prisma = new PrismaClient({ adapter });

export const getInvoices = async (req: Request, res: Response) => {
  try {
    const invoices = await prisma.invoice.findMany({
      where: { userId: req.user!.id },
      include: { client: true, project: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(invoices);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getInvoice = async (req: Request, res: Response) => {
  try {
    const invoice = await prisma.invoice.findFirst({
      where: { id: String(req.params.id), userId: req.user!.id },
      include: { client: true, project: true },
    });
    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }
    res.json(invoice);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

export const createInvoice = async (req: Request, res: Response) => {
  try {
    const { amount, status, dueDate, clientId, projectId } = req.body;
    const invoice = await prisma.invoice.create({
      data: {
        amount: parseFloat(amount),
        status,
        dueDate: dueDate ? new Date(dueDate) : null,
        clientId,
        projectId: projectId || null,
        userId: req.user!.id,
      },
    });
    res.status(201).json(invoice);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateInvoice = async (req: Request, res: Response) => {
  try {
    const { amount, status, dueDate } = req.body;
    const invoice = await prisma.invoice.updateMany({
      where: { id: String(req.params.id), userId: req.user!.id },
      data: {
        amount: amount ? parseFloat(amount) : undefined,
        status,
        dueDate: dueDate ? new Date(dueDate) : undefined,
      },
    });
    if (invoice.count === 0) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }
    res.json({ message: 'Invoice updated' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteInvoice = async (req: Request, res: Response) => {
  try {
    const invoice = await prisma.invoice.deleteMany({
      where: { id: String(req.params.id), userId: req.user!.id },
    });
    if (invoice.count === 0) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }
    res.json({ message: 'Invoice deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};