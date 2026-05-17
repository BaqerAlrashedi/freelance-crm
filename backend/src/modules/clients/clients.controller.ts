import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as clientsService from './clients.service';

const clientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  company: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  taxNumber: z.string().optional(),
  notes: z.string().optional(),
});

const clientUpdateSchema = clientSchema.partial();

export async function listClientsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const { search, page, limit } = req.query;
    const result = await clientsService.listClients(orgId, {
      search: search as string | undefined,
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
    });
    res.json({
      success: true,
      data: result.clients,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function createClientController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const data = clientSchema.parse(req.body);
    const client = await clientsService.createClient(orgId, data);
    res.status(201).json({ success: true, data: client });
  } catch (error) {
    next(error);
  }
}

export async function getClientController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const client = await clientsService.getClientById(orgId, req.params.id);
    res.json({ success: true, data: client });
  } catch (error) {
    next(error);
  }
}

export async function updateClientController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const data = clientUpdateSchema.parse(req.body);
    const client = await clientsService.updateClient(orgId, req.params.id, data);
    res.json({ success: true, data: client });
  } catch (error) {
    next(error);
  }
}

export async function deleteClientController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const result = await clientsService.deleteClient(orgId, req.params.id);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
