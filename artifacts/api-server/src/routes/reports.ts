import { Router } from 'express';
import { requireAuth } from '../lib/auth.js';

const router = Router();

router.get('/summary', requireAuth, async (req, res) => {
  const month = (req.query['month'] as string) ?? new Date().toISOString().slice(0, 7);
  res.json({
    month,
    totalWaterConsumed: 3645000,
    totalEnergyConsumed: 72340,
    waterSaved: 245000,
    energySaved: 5600,
  });
});

router.get('/consumers', requireAuth, async (_req, res) => {
  res.json([
    { name: 'Main Pump', type: 'motor', consumptionPercent: 32, consumptionLiters: 1166400 },
    { name: 'Borewell Pump 1', type: 'motor', consumptionPercent: 24, consumptionLiters: 874800 },
    { name: 'Overhead Tank 1', type: 'tank', consumptionPercent: 18, consumptionLiters: 656100 },
    { name: 'Booster Pump', type: 'motor', consumptionPercent: 14, consumptionLiters: 510300 },
    { name: 'RO Tank', type: 'tank', consumptionPercent: 12, consumptionLiters: 437400 },
  ]);
});

export default router;
