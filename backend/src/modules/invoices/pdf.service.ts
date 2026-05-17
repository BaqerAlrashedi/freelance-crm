import PDFDocument from 'pdfkit';

interface OrgInfo {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  taxNumber?: string | null;
}

interface ClientInfo {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  taxNumber?: string | null;
}

interface InvoiceItemInfo {
  description: string;
  quantity: number | string;
  unitPrice: number | string;
  total: number | string;
}

interface InvoiceData {
  number: string;
  status: string;
  issueDate: Date | string;
  dueDate: Date | string;
  notes?: string | null;
  terms?: string | null;
  subtotal: number | string;
  taxRate: number | string;
  taxAmount: number | string;
  discount: number | string;
  total: number | string;
  currency: string;
  organization: OrgInfo;
  client: ClientInfo;
  items: InvoiceItemInfo[];
}

function fmt(value: number | string, currency: string): string {
  return `${currency} ${Number(value).toFixed(2)}`;
}

function fmtDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export async function generateInvoicePDF(invoice: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width;
    const leftCol = 50;
    const rightCol = pageWidth / 2 + 10;

    // ── Header ──────────────────────────────────────────────────────────────
    doc
      .fontSize(22)
      .font('Helvetica-Bold')
      .fillColor('#1a1a2e')
      .text(invoice.organization.name, leftCol, 50, { width: 250 });

    // Org contact info
    let orgY = 80;
    doc.font('Helvetica').fontSize(9).fillColor('#555555');
    if (invoice.organization.address) {
      doc.text(invoice.organization.address, leftCol, orgY, { width: 220 });
      orgY += 13;
    }
    if (invoice.organization.city) {
      doc.text(invoice.organization.city, leftCol, orgY, { width: 220 });
      orgY += 13;
    }
    if (invoice.organization.email) {
      doc.text(invoice.organization.email, leftCol, orgY, { width: 220 });
      orgY += 13;
    }
    if (invoice.organization.phone) {
      doc.text(invoice.organization.phone, leftCol, orgY, { width: 220 });
      orgY += 13;
    }
    if (invoice.organization.taxNumber) {
      doc.text(`VAT: ${invoice.organization.taxNumber}`, leftCol, orgY, { width: 220 });
    }

    // "INVOICE" label and details on the right
    doc.font('Helvetica-Bold').fontSize(28).fillColor('#2563eb').text('INVOICE', rightCol, 50, {
      width: 200,
      align: 'right',
    });

    const statusColors: Record<string, string> = {
      DRAFT: '#6b7280',
      SENT: '#2563eb',
      PAID: '#16a34a',
      OVERDUE: '#dc2626',
      CANCELLED: '#9ca3af',
    };
    const statusColor = statusColors[invoice.status] ?? '#6b7280';

    doc
      .fontSize(10)
      .font('Helvetica-Bold')
      .fillColor(statusColor)
      .text(invoice.status, rightCol, 86, { width: 200, align: 'right' });

    doc.font('Helvetica').fontSize(9).fillColor('#374151');
    const metaY = 106;
    const labelX = rightCol;
    const valueX = rightCol + 80;

    doc.text('Invoice #:', labelX, metaY, { width: 80 });
    doc
      .font('Helvetica-Bold')
      .text(invoice.number, valueX, metaY, { width: 120, align: 'right' });

    doc.font('Helvetica').text('Issue Date:', labelX, metaY + 16, { width: 80 });
    doc
      .font('Helvetica-Bold')
      .text(fmtDate(invoice.issueDate), valueX, metaY + 16, { width: 120, align: 'right' });

    doc.font('Helvetica').text('Due Date:', labelX, metaY + 32, { width: 80 });
    doc
      .font('Helvetica-Bold')
      .text(fmtDate(invoice.dueDate), valueX, metaY + 32, { width: 120, align: 'right' });

    // ── Divider ──────────────────────────────────────────────────────────────
    doc
      .moveTo(leftCol, 170)
      .lineTo(pageWidth - leftCol, 170)
      .strokeColor('#e5e7eb')
      .lineWidth(1)
      .stroke();

    // ── Bill To ──────────────────────────────────────────────────────────────
    const billY = 185;
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#6b7280').text('BILL TO', leftCol, billY);
    doc
      .font('Helvetica-Bold')
      .fontSize(11)
      .fillColor('#111827')
      .text(invoice.client.name, leftCol, billY + 14, { width: 250 });

    let clientY = billY + 30;
    doc.font('Helvetica').fontSize(9).fillColor('#374151');
    if (invoice.client.company) {
      doc.text(invoice.client.company, leftCol, clientY, { width: 250 });
      clientY += 13;
    }
    doc.text(invoice.client.email, leftCol, clientY, { width: 250 });
    clientY += 13;
    if (invoice.client.phone) {
      doc.text(invoice.client.phone, leftCol, clientY, { width: 250 });
      clientY += 13;
    }
    if (invoice.client.address) {
      doc.text(invoice.client.address, leftCol, clientY, { width: 250 });
      clientY += 13;
    }
    if (invoice.client.city) {
      doc.text(invoice.client.city, leftCol, clientY, { width: 250 });
      clientY += 13;
    }
    if (invoice.client.taxNumber) {
      doc.text(`VAT: ${invoice.client.taxNumber}`, leftCol, clientY, { width: 250 });
    }

    // ── Items Table ──────────────────────────────────────────────────────────
    const tableTop = Math.max(clientY + 30, billY + 80);
    const colWidths = { desc: 270, qty: 60, price: 90, total: 80 };
    const colX = {
      desc: leftCol,
      qty: leftCol + colWidths.desc,
      price: leftCol + colWidths.desc + colWidths.qty,
      total: leftCol + colWidths.desc + colWidths.qty + colWidths.price,
    };

    // Table header
    doc
      .rect(leftCol, tableTop, pageWidth - leftCol * 2, 22)
      .fill('#1e3a5f');

    doc.font('Helvetica-Bold').fontSize(9).fillColor('#ffffff');
    doc.text('Description', colX.desc + 5, tableTop + 7, { width: colWidths.desc - 10 });
    doc.text('Qty', colX.qty, tableTop + 7, { width: colWidths.qty, align: 'center' });
    doc.text('Unit Price', colX.price, tableTop + 7, { width: colWidths.price, align: 'right' });
    doc.text('Total', colX.total, tableTop + 7, { width: colWidths.total - 5, align: 'right' });

    // Table rows
    let rowY = tableTop + 22;
    invoice.items.forEach((item, idx) => {
      const rowBg = idx % 2 === 0 ? '#f9fafb' : '#ffffff';
      const rowH = 24;
      doc.rect(leftCol, rowY, pageWidth - leftCol * 2, rowH).fill(rowBg);

      doc.font('Helvetica').fontSize(9).fillColor('#374151');
      doc.text(item.description, colX.desc + 5, rowY + 7, {
        width: colWidths.desc - 10,
        ellipsis: true,
      });
      doc.text(String(Number(item.quantity)), colX.qty, rowY + 7, {
        width: colWidths.qty,
        align: 'center',
      });
      doc.text(fmt(item.unitPrice, invoice.currency), colX.price, rowY + 7, {
        width: colWidths.price,
        align: 'right',
      });
      doc.text(fmt(item.total, invoice.currency), colX.total, rowY + 7, {
        width: colWidths.total - 5,
        align: 'right',
      });
      rowY += rowH;
    });

    // Bottom border of table
    doc
      .moveTo(leftCol, rowY)
      .lineTo(pageWidth - leftCol, rowY)
      .strokeColor('#e5e7eb')
      .lineWidth(1)
      .stroke();

    // ── Totals ───────────────────────────────────────────────────────────────
    const totalsX = colX.price;
    const totalsValueX = colX.total;
    const totalsWidth = colWidths.price;
    const totalsValueWidth = colWidths.total - 5;
    let totY = rowY + 14;

    doc.font('Helvetica').fontSize(9).fillColor('#374151');

    doc.text('Subtotal:', totalsX, totY, { width: totalsWidth, align: 'right' });
    doc.text(fmt(invoice.subtotal, invoice.currency), totalsValueX, totY, {
      width: totalsValueWidth,
      align: 'right',
    });
    totY += 16;

    if (Number(invoice.taxRate) > 0) {
      doc.text(`Tax (${Number(invoice.taxRate)}%):`, totalsX, totY, {
        width: totalsWidth,
        align: 'right',
      });
      doc.text(fmt(invoice.taxAmount, invoice.currency), totalsValueX, totY, {
        width: totalsValueWidth,
        align: 'right',
      });
      totY += 16;
    }

    if (Number(invoice.discount) > 0) {
      doc.fillColor('#dc2626').text('Discount:', totalsX, totY, {
        width: totalsWidth,
        align: 'right',
      });
      doc.text(`-${fmt(invoice.discount, invoice.currency)}`, totalsValueX, totY, {
        width: totalsValueWidth,
        align: 'right',
      });
      doc.fillColor('#374151');
      totY += 16;
    }

    // Total row
    doc
      .rect(totalsX - 5, totY - 4, totalsWidth + totalsValueWidth + 10, 24)
      .fill('#1e3a5f');

    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor('#ffffff')
      .text('TOTAL:', totalsX, totY + 4, { width: totalsWidth, align: 'right' });
    doc.text(fmt(invoice.total, invoice.currency), totalsValueX, totY + 4, {
      width: totalsValueWidth,
      align: 'right',
    });

    totY += 36;

    // ── Notes & Terms ────────────────────────────────────────────────────────
    if (invoice.notes || invoice.terms) {
      doc
        .moveTo(leftCol, totY)
        .lineTo(pageWidth - leftCol, totY)
        .strokeColor('#e5e7eb')
        .lineWidth(1)
        .stroke();
      totY += 14;

      if (invoice.notes) {
        doc
          .font('Helvetica-Bold')
          .fontSize(9)
          .fillColor('#374151')
          .text('Notes:', leftCol, totY);
        totY += 14;
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#6b7280')
          .text(invoice.notes, leftCol, totY, { width: pageWidth - leftCol * 2 });
        totY += 28;
      }

      if (invoice.terms) {
        doc
          .font('Helvetica-Bold')
          .fontSize(9)
          .fillColor('#374151')
          .text('Payment Terms:', leftCol, totY);
        totY += 14;
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#6b7280')
          .text(invoice.terms, leftCol, totY, { width: pageWidth - leftCol * 2 });
      }
    }

    // ── Footer ───────────────────────────────────────────────────────────────
    const pageHeight = doc.page.height;
    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor('#9ca3af')
      .text(
        `Thank you for your business!  •  ${invoice.organization.name}`,
        leftCol,
        pageHeight - 40,
        { width: pageWidth - leftCol * 2, align: 'center' }
      );

    doc.end();
  });
}
