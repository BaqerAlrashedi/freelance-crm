import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as invoicesService from './invoices.service';
import { generateInvoicePDF } from './pdf.service';
import { sendInvoice } from './email.service';

const invoiceItemSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().positive('Quantity must be positive'),
  unitPrice: z.number().min(0, 'Unit price cannot be negative'),
});

const createInvoiceSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  notes: z.string().optional(),
  terms: z.string().optional(),
  taxRate: z.number().min(0).max(100).optional().default(0),
  discount: z.number().min(0).optional().default(0),
  currency: z.string().length(3).optional(),
  items: z.array(invoiceItemSchema).min(1, 'At least one item is required'),
});

const updateInvoiceSchema = createInvoiceSchema.partial();

export async function listInvoicesController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const { status, clientId, search, from, to, page, limit } = req.query;
    const result = await invoicesService.listInvoices(orgId, {
      status: status as string | undefined,
      clientId: clientId as string | undefined,
      search: search as string | undefined,
      from: from as string | undefined,
      to: to as string | undefined,
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
    });
    res.json({
      success: true,
      data: result.invoices,
      meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
    });
  } catch (error) {
    next(error);
  }
}

export async function createInvoiceController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const userId = req.user!.id;
    const data = createInvoiceSchema.parse(req.body);
    const invoice = await invoicesService.createInvoice(orgId, userId, data);
    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
}

export async function getInvoiceController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const invoice = await invoicesService.getInvoiceById(orgId, req.params.id);
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
}

export async function updateInvoiceController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const data = updateInvoiceSchema.parse(req.body);
    const invoice = await invoicesService.updateInvoice(orgId, req.params.id, data);
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
}

export async function deleteInvoiceController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const result = await invoicesService.deleteInvoice(orgId, req.params.id);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function sendInvoiceController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const invoice = await invoicesService.getInvoiceById(orgId, req.params.id);

    const pdfBuffer = await generateInvoicePDF({
      ...invoice,
      subtotal: Number(invoice.subtotal),
      taxRate: Number(invoice.taxRate),
      taxAmount: Number(invoice.taxAmount),
      discount: Number(invoice.discount),
      total: Number(invoice.total),
      items: invoice.items.map((item) => ({
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        total: Number(item.total),
      })),
      organization: invoice.organization,
    });

    await sendInvoice(invoice.client.email, {
      number: invoice.number,
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate,
      total: Number(invoice.total),
      currency: invoice.currency,
      organizationName: invoice.organization.name,
      clientName: invoice.client.name,
      status: invoice.status,
    }, pdfBuffer);

    const updated = await invoicesService.markInvoiceSent(orgId, invoice.id);
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

export async function getInvoicePDFController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const invoice = await invoicesService.getInvoiceById(orgId, req.params.id);

    const pdfBuffer = await generateInvoicePDF({
      ...invoice,
      subtotal: Number(invoice.subtotal),
      taxRate: Number(invoice.taxRate),
      taxAmount: Number(invoice.taxAmount),
      discount: Number(invoice.discount),
      total: Number(invoice.total),
      items: invoice.items.map((item) => ({
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        total: Number(item.total),
      })),
      organization: invoice.organization,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="invoice-${invoice.number}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
}

export async function markSentController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const invoice = await invoicesService.markInvoiceSent(orgId, req.params.id);
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
}

export async function markPaidController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orgId = req.user!.organizationId;
    const invoice = await invoicesService.markInvoicePaid(orgId, req.params.id);
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
}
