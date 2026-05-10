import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const prisma = new PrismaClient({ adapter });

export const generateInvoicePDF = async (req: Request, res: Response) => {
  try {
    const invoice = await prisma.invoice.findFirst({
      where: { id: String(req.params.id), userId: req.user!.id },
      include: { client: true, project: true },
    });

    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => {
      const pdfBuffer = Buffer.concat(chunks);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', pdfBuffer.length);
      res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.id.slice(0,8)}.pdf`);
      res.end(pdfBuffer);
    });

    // Header Background
    doc.rect(0, 0, 595, 120).fill('#6366f1');

    // Company Name
    doc.fillColor('white')
      .fontSize(26).font('Helvetica-Bold')
      .text('FreelanceCRM', 50, 35);
    doc.fontSize(11).font('Helvetica')
      .text('Professional Invoice', 50, 68);

    // Invoice Number
    doc.fontSize(11).font('Helvetica-Bold')
      .text(`INV-${invoice.id.slice(0,8).toUpperCase()}`, 350, 40, { width: 195, align: 'right' });
    doc.font('Helvetica').fontSize(10)
      .text(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), 350, 58, { width: 195, align: 'right' });

    // Status Badge
    const statusColors: Record<string, string> = {
      PAID: '#10b981', UNPAID: '#f59e0b', OVERDUE: '#ef4444'
    };
    doc.roundedRect(440, 78, 105, 22, 4).fill(statusColors[invoice.status] || '#6366f1');
    doc.fillColor('white').fontSize(10).font('Helvetica-Bold')
      .text(invoice.status, 440, 84, { width: 105, align: 'center' });

    // Bill To Section
    doc.fillColor('#111827').fontSize(13).font('Helvetica-Bold')
      .text('BILL TO', 50, 148);
    doc.moveTo(50, 164).lineTo(200, 164).strokeColor('#6366f1').lineWidth(2).stroke();

    doc.fillColor('#1f2937').fontSize(12).font('Helvetica-Bold')
      .text(invoice.client.name, 50, 172);
    doc.fillColor('#6b7280').fontSize(10).font('Helvetica')
      .text(invoice.client.email, 50, 188);
    if (invoice.client.phone)
      doc.text(invoice.client.phone, 50, 203);
    if (invoice.client.company)
      doc.text(invoice.client.company, 50, invoice.client.phone ? 218 : 203);

    // Invoice Info Section
    doc.fillColor('#111827').fontSize(13).font('Helvetica-Bold')
      .text('INVOICE INFO', 350, 148);
    doc.moveTo(350, 164).lineTo(545, 164).strokeColor('#6366f1').lineWidth(2).stroke();

    doc.fillColor('#6b7280').fontSize(10).font('Helvetica')
      .text('Issue Date:', 350, 172)
      .text('Due Date:', 350, 188);
    doc.fillColor('#1f2937').font('Helvetica-Bold')
      .text(new Date(invoice.createdAt).toLocaleDateString(), 430, 172)
      .text(invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A', 430, 188);
    if (invoice.project) {
      doc.fillColor('#6b7280').font('Helvetica').text('Project:', 350, 204);
      doc.fillColor('#1f2937').font('Helvetica-Bold').text(invoice.project.title, 430, 204);
    }

    // Table
    const tableTop = 270;
    doc.rect(50, tableTop, 495, 32).fill('#f3f4f6');
    doc.fillColor('#374151').fontSize(11).font('Helvetica-Bold')
      .text('DESCRIPTION', 65, tableTop + 10)
      .text('QTY', 340, tableTop + 10, { width: 60, align: 'center' })
      .text('AMOUNT', 420, tableTop + 10, { width: 110, align: 'right' });

    // Table Row
    doc.rect(50, tableTop + 32, 495, 36).fill('#ffffff');
    doc.moveTo(50, tableTop + 32).lineTo(545, tableTop + 32).strokeColor('#e5e7eb').lineWidth(0.5).stroke();
    doc.fillColor('#1f2937').fontSize(11).font('Helvetica')
      .text(invoice.project ? invoice.project.title : 'Freelance Services', 65, tableTop + 44)
      .text('1', 340, tableTop + 44, { width: 60, align: 'center' })
      .text(`$${invoice.amount.toLocaleString()}`, 420, tableTop + 44, { width: 110, align: 'right' });

    doc.moveTo(50, tableTop + 68).lineTo(545, tableTop + 68).strokeColor('#e5e7eb').lineWidth(0.5).stroke();

    // Subtotal / Total
    doc.fillColor('#6b7280').fontSize(10).font('Helvetica')
      .text('Subtotal:', 380, tableTop + 80)
      .text('Tax (0%):', 380, tableTop + 96);
    doc.fillColor('#1f2937')
      .text(`$${invoice.amount.toLocaleString()}`, 420, tableTop + 80, { width: 110, align: 'right' })
      .text('$0.00', 420, tableTop + 96, { width: 110, align: 'right' });

    // Total Box
    doc.rect(350, tableTop + 115, 195, 38).fill('#6366f1');
    doc.fillColor('white').fontSize(13).font('Helvetica-Bold')
      .text('TOTAL DUE:', 365, tableTop + 127)
      .text(`$${invoice.amount.toLocaleString()}`, 365, tableTop + 127, { width: 165, align: 'right' });

    // Notes
    doc.fillColor('#111827').fontSize(11).font('Helvetica-Bold')
      .text('Notes', 50, tableTop + 175);
    doc.fillColor('#6b7280').fontSize(10).font('Helvetica')
      .text('Thank you for your business! Payment is due within 30 days of invoice date.', 50, tableTop + 192, { width: 280 });

    // Footer
    doc.rect(0, 760, 595, 82).fill('#f9fafb');
    doc.moveTo(0, 760).lineTo(595, 760).strokeColor('#e5e7eb').lineWidth(1).stroke();
    doc.fillColor('#9ca3af').fontSize(9).font('Helvetica')
      .text('Generated by FreelanceCRM • Manage your freelance business professionally', 50, 778, { align: 'center', width: 495 })
      .text('© 2026 FreelanceCRM. All rights reserved.', 50, 793, { align: 'center', width: 495 });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error generating PDF' });
  }
};