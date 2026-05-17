import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import {
  listQuotesController,
  createQuoteController,
  getQuoteController,
  updateQuoteController,
  deleteQuoteController,
  convertQuoteController,
} from './quotes.controller';

const router = Router();

router.use(authMiddleware);

router.get('/', listQuotesController);
router.post('/', createQuoteController);
router.get('/:id', getQuoteController);
router.put('/:id', updateQuoteController);
router.delete('/:id', deleteQuoteController);
router.post('/:id/convert', convertQuoteController);

export default router;
