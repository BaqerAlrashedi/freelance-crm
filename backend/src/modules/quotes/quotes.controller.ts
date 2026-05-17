import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as quotesService from './quotes.service';

const quoteItemSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().positive('Quantity must be positive'),
  unitPrice: z.number().min(0, 'Unit price cannot be negative'),
});

const createQuoteSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
  notes: z.string().optional(),
  taxRate: z.number().min(0).max(100).optional().default(0),
  discount: z.number().min(0).optional().default(0),
  currency: z.string().length(3).optional(),
  items: z.array(quoteItemSchema).min(1, 'At least one item is required'),
});

const updateQuoteSchema = createQuoteSchema.partial();

export async function listQuotesController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const { status, clientId, search, page, limit } = req.query;
    const result = await quotesService.listQuotes(orgId, {
      status: status as string | undefined,
      clientId: clientId as string | undefined,
      search: search as string | undefined,
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
    });
    res.json({
      success: true,
      data: result.quotes,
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

export async function createQuoteController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const userId = req.user!.id;
    const data = createQuoteSchema.parse(req.body);
    const quote = await quotesService.createQuote(orgId, userId, data);
    res.status(201).json({ success: true, data: quote });
  } catch (error) {
    next(error);
  }
}

export async function getQuoteController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const quote = await quotesService.getQuoteById(orgId, req.params.id);
    res.json({ success: true, data: quote });
  } catch (error) {
    next(error);
  }
}

export async function updateQuoteController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const data = updateQuoteSchema.parse(req.body);
    const quote = await quotesService.updateQuote(orgId, req.params.id, data);
    res.json({ success: true, data: quote });
  } catch (error) {
    next(error);
  }
}

export async function deleteQuoteController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const result = await quotesService.deleteQuote(orgId, req.params.id);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function convertQuoteController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const userId = req.user!.id;
    const invoice = await quotesService.convertQuoteToInvoice(orgId, userId, req.params.id);
    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
}
