import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const prisma = new PrismaClient({ adapter });

// GET all clients
export const getClients = async (req: Request, res: Response) => {
  try {
    const clients = await prisma.client.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(clients);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

// GET single client
export const getClient = async (req: Request, res: Response) => {
  try {
    const client = await prisma.client.findFirst({
     where: { id: String(req.params.id), userId: req.user!.id },
      include: { projects: true, invoices: true },
    });
    if (!client) {
      res.status(404).json({ message: 'Client not found' });
      return;
    }
    res.json(client);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

// CREATE client
export const createClient = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, company } = req.body;
    const client = await prisma.client.create({
      data: { name, email, phone, company, userId: req.user!.id },
    });
    res.status(201).json(client);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

// UPDATE client
export const updateClient = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, company } = req.body;
    const client = await prisma.client.updateMany({
      where: { id: String(req.params.id), userId: req.user!.id },
      data: { name, email, phone, company },
    });
    if (client.count === 0) {
      res.status(404).json({ message: 'Client not found' });
      return;
    }
    res.json({ message: 'Client updated' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE client
export const deleteClient = async (req: Request, res: Response) => {
  try {
    const client = await prisma.client.deleteMany({
     where: { id: String(req.params.id), userId: req.user!.id },
    });
    if (client.count === 0) {
      res.status(404).json({ message: 'Client not found' });
      return;
    }
    res.json({ message: 'Client deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};