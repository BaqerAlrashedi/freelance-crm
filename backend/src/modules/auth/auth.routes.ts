import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import {
  registerController,
  loginController,
  logoutController,
  refreshController,
  meController,
} from './auth.controller';

const router = Router();

router.post('/register', registerController);
router.post('/login', loginController);
router.post('/logout', logoutController);
router.post('/refresh', refreshController);
router.get('/me', authMiddleware, meController);

export default router;
