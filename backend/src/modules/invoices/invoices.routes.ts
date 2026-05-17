import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import {
  listInvoicesController,
  createInvoiceController,
  getInvoiceController,
  updateInvoiceController,
  deleteInvoiceController,
  sendInvoiceController,
  getInvoicePDFController,
  markSentController,
  markPaidController,
} from './invoices.controller';

const router = Router();

router.use(authMiddleware);

router.get('/', listInvoicesController);
router.post('/', createInvoiceController);
router.get('/:id', getInvoiceController);
router.put('/:id', updateInvoiceController);
router.delete('/:id', deleteInvoiceController);

router.post('/:id/send', sendInvoiceController);
router.get('/:id/pdf', getInvoicePDFController);
router.post('/:id/mark-paid', markPaidController);
router.post('/:id/mark-sent', markSentController);

export default router;
