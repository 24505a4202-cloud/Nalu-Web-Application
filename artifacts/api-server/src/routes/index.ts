import { Router } from 'express';
import healthRouter from './health.js';
import authRouter from './auth.js';
import dashboardRouter from './dashboard.js';
import sitesRouter from './sites.js';
import tanksRouter from './tanks.js';
import motorsRouter from './motors.js';
import alertsRouter from './alerts.js';
import reportsRouter from './reports.js';

const router = Router();

router.use('/healthz', healthRouter);
router.use('/auth', authRouter);
router.use('/dashboard', dashboardRouter);
router.use('/sites', sitesRouter);
router.use('/tanks', tanksRouter);
router.use('/motors', motorsRouter);
router.use('/alerts', alertsRouter);
router.use('/reports', reportsRouter);

export default router;
