import { Resend } from 'resend';

let resend: Resend | null = null;

function getResend(): Resend {
  if (!resend) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new Error('RESEND_API_KEY not configured');
    resend = new Resend(apiKey);
  }
  return resend;
}

function fmtDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function fmtMoney(value: number | string, currency: string): string {
  return `${currency} ${Number(value).toFixed(2)}`;
}

interface InvoiceEmailData {
  number: string;
  issueDate: Date | string;
  dueDate: Date | string;
  total: number | string;
  currency: string;
  organizationName: string;
  clientName: string;
  status: string;
}

export async function sendInvoice(
  to: string,
  invoiceData: InvoiceEmailData,
  pdfBuffer: Buffer
): Promise<void> {
  const client = getResend();

  const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Invoice ${invoiceData.number}</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f3f4f6; margin: 0; padding: 0; }
    .wrapper { max-width: 600px; margin: 32px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: #1e3a5f; padding: 32px 40px; color: #ffffff; }
    .header h1 { margin: 0; font-size: 24px; font-weight: 700; }
    .header p { margin: 6px 0 0; font-size: 14px; opacity: 0.85; }
    .body { padding: 32px 40px; }
    .greeting { font-size: 16px; color: #111827; margin-bottom: 20px; }
    .detail-box { background: #f9fafb; border-radius: 6px; padding: 20px; margin-bottom: 24px; }
    .detail-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #6b7280; }
    .detail-value { font-weight: 600; color: #111827; }
    .total-row { font-size: 16px; font-weight: 700; color: #1e3a5f; }
    .cta { text-align: center; margin: 28px 0; }
    .cta p { font-size: 14px; color: #6b7280; margin-bottom: 8px; }
    .footer { background: #f9fafb; padding: 20px 40px; text-align: center; font-size: 12px; color: #9ca3af; }
    .footer a { color: #2563eb; text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>${invoiceData.organizationName}</h1>
      <p>Invoice for your records</p>
    </div>
    <div class="body">
      <p class="greeting">Dear ${invoiceData.clientName},</p>
      <p style="font-size:14px;color:#374151;margin-bottom:24px;">
        Please find attached your invoice from <strong>${invoiceData.organizationName}</strong>.
        The invoice details are summarised below.
      </p>

      <div class="detail-box">
        <div class="detail-row">
          <span class="detail-label">Invoice Number</span>
          <span class="detail-value">${invoiceData.number}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Issue Date</span>
          <span class="detail-value">${fmtDate(invoiceData.issueDate)}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Due Date</span>
          <span class="detail-value">${fmtDate(invoiceData.dueDate)}</span>
        </div>
        <div class="detail-row total-row">
          <span class="detail-label">Amount Due</span>
          <span class="detail-value">${fmtMoney(invoiceData.total, invoiceData.currency)}</span>
        </div>
      </div>

      <p style="font-size:14px;color:#374151;">
        The invoice PDF is attached to this email. If you have any questions, please don't
        hesitate to reach out.
      </p>
    </div>
    <div class="footer">
      <p>This invoice was sent by <strong>${invoiceData.organizationName}</strong>.</p>
      <p>If you received this email by mistake, please disregard it.</p>
    </div>
  </div>
</body>
</html>
  `.trim();

  await client.emails.send({
    from: 'invoices@resend.dev',
    to,
    subject: `Invoice ${invoiceData.number} from ${invoiceData.organizationName}`,
    html: htmlBody,
    attachments: [
      {
        filename: `invoice-${invoiceData.number}.pdf`,
        content: pdfBuffer,
      },
    ],
  });
}

export async function sendPaymentReminder(
  to: string,
  invoiceData: InvoiceEmailData
): Promise<void> {
  const client = getResend();

  const isOverdue = invoiceData.status === 'OVERDUE';
  const subject = isOverdue
    ? `OVERDUE: Invoice ${invoiceData.number} – payment required`
    : `Reminder: Invoice ${invoiceData.number} is due soon`;

  const accentColor = isOverdue ? '#dc2626' : '#2563eb';
  const headerBg = isOverdue ? '#7f1d1d' : '#1e3a5f';

  const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Payment Reminder</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f3f4f6; margin: 0; padding: 0; }
    .wrapper { max-width: 600px; margin: 32px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: ${headerBg}; padding: 32px 40px; color: #ffffff; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 700; }
    .body { padding: 32px 40px; }
    .alert { border-left: 4px solid ${accentColor}; background: #fef2f2; padding: 14px 18px; border-radius: 4px; margin-bottom: 24px; font-size: 14px; color: #374151; }
    .detail-box { background: #f9fafb; border-radius: 6px; padding: 20px; margin-bottom: 24px; }
    .detail-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #6b7280; }
    .detail-value { font-weight: 600; color: #111827; }
    .total-row { font-size: 16px; font-weight: 700; color: ${accentColor}; }
    .footer { background: #f9fafb; padding: 20px 40px; text-align: center; font-size: 12px; color: #9ca3af; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>${invoiceData.organizationName}</h1>
    </div>
    <div class="body">
      <p style="font-size:16px;color:#111827;">Dear ${invoiceData.clientName},</p>
      <div class="alert">
        ${isOverdue
          ? `This is a notice that invoice <strong>${invoiceData.number}</strong> is <strong>overdue</strong>. Please arrange payment as soon as possible.`
          : `This is a friendly reminder that invoice <strong>${invoiceData.number}</strong> is due on <strong>${fmtDate(invoiceData.dueDate)}</strong>.`
        }
      </div>
      <div class="detail-box">
        <div class="detail-row">
          <span class="detail-label">Invoice Number</span>
          <span class="detail-value">${invoiceData.number}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Due Date</span>
          <span class="detail-value">${fmtDate(invoiceData.dueDate)}</span>
        </div>
        <div class="detail-row total-row">
          <span class="detail-label">Amount Due</span>
          <span class="detail-value">${fmtMoney(invoiceData.total, invoiceData.currency)}</span>
        </div>
      </div>
      <p style="font-size:14px;color:#374151;">
        If you have already made this payment, please disregard this message. Otherwise,
        please arrange payment at your earliest convenience.
      </p>
      <p style="font-size:14px;color:#374151;">
        If you have any questions, please contact us directly.
      </p>
    </div>
    <div class="footer">
      <p>Sent by <strong>${invoiceData.organizationName}</strong>.</p>
    </div>
  </div>
</body>
</html>
  `.trim();

  await client.emails.send({
    from: 'invoices@resend.dev',
    to,
    subject,
    html: htmlBody,
  });
}
