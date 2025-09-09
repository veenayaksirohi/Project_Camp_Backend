import { healthCheck } from '../controllers/Health.Controller.js';
import { Router } from 'express';

const router = Router();

router.get('/health', healthCheck);

export default router;
