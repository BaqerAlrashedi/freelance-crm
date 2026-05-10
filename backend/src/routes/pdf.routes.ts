import { Router } from 'express';
import { generateInvoicePDF } from '../controllers/pdf.controller';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);
router.get('/:id', generateInvoicePDF);

export default router;