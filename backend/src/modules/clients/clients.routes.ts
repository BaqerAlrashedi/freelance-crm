import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import {
  listClientsController,
  createClientController,
  getClientController,
  updateClientController,
  deleteClientController,
} from './clients.controller';

const router = Router();

router.use(authMiddleware);

router.get('/', listClientsController);
router.post('/', createClientController);
router.get('/:id', getClientController);
router.put('/:id', updateClientController);
router.delete('/:id', deleteClientController);

export default router;
