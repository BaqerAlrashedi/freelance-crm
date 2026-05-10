import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const prisma = new PrismaClient({ adapter });

export const getProjects = async (req: Request, res: Response) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.user!.id },
      include: { client: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(projects);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getProject = async (req: Request, res: Response) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: String(req.params.id), userId: req.user!.id },
      include: { client: true, invoices: true },
    });
    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }
    res.json(project);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

export const createProject = async (req: Request, res: Response) => {
  try {
    const { title, description, status, budget, deadline, clientId } = req.body;
    const project = await prisma.project.create({
      data: {
        title,
        description,
        status,
        budget: budget ? parseFloat(budget) : null,
        deadline: deadline ? new Date(deadline) : null,
        clientId,
        userId: req.user!.id,
      },
    });
    res.status(201).json(project);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProject = async (req: Request, res: Response) => {
  try {
    const { title, description, status, budget, deadline } = req.body;
    const project = await prisma.project.updateMany({
      where: { id: String(req.params.id), userId: req.user!.id },
      data: {
        title,
        description,
        status,
        budget: budget ? parseFloat(budget) : null,
        deadline: deadline ? new Date(deadline) : null,
      },
    });
    if (project.count === 0) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }
    res.json({ message: 'Project updated' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const project = await prisma.project.deleteMany({
      where: { id: String(req.params.id), userId: req.user!.id },
    });
    if (project.count === 0) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }
    res.json({ message: 'Project deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};