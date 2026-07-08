import { Router } from 'express';
import { db } from '@workspace/db';
import { motorsTable, sitesTable } from '@workspace/db';
import { eq } from 'drizzle-orm';
import { requireAuth } from '../lib/auth.js';

const router = Router();

function formatMotor(r: { motor: typeof motorsTable.$inferSelect; siteName: string | null }) {
  const m = r.motor;
  return {
    id: m.id,
    siteId: m.siteId,
    siteName: r.siteName ?? '',
    name: m.name,
    type: m.type,
    status: m.status,
    voltageV: parseFloat(m.voltageV ?? '0'),
    currentA: parseFloat(m.currentA ?? '0'),
    powerKw: parseFloat(m.powerKw ?? '0'),
    powerFactor: parseFloat(m.powerFactor ?? '1'),
    frequencyHz: parseFloat(m.frequencyHz ?? '50'),
    temperatureC: parseFloat(m.temperatureC ?? '25'),
    health: m.health,
    lastUpdated: m.lastUpdated.toISOString(),
  };
}

router.get('/', requireAuth, async (req, res) => {
  const siteIdRaw = req.query['site_id'];
  const siteId = siteIdRaw ? parseInt(String(siteIdRaw)) : undefined;
  const q = db
    .select({ motor: motorsTable, siteName: sitesTable.name })
    .from(motorsTable)
    .leftJoin(sitesTable, eq(motorsTable.siteId, sitesTable.id));
  const results = siteId
    ? await q.where(eq(motorsTable.siteId, siteId)).orderBy(motorsTable.name)
    : await q.orderBy(motorsTable.name);
  res.json(results.map(formatMotor));
});

router.get('/:id', requireAuth, async (req, res) => {
  const id = parseInt(String(req.params['id'] ?? '0'));
  const results = await db
    .select({ motor: motorsTable, siteName: sitesTable.name })
    .from(motorsTable)
    .leftJoin(sitesTable, eq(motorsTable.siteId, sitesTable.id))
    .where(eq(motorsTable.id, id))
    .limit(1);
  const r = results[0];
  if (!r) { res.status(404).json({ error: 'Motor not found' }); return; }
  res.json(formatMotor(r));
});

export default router;
