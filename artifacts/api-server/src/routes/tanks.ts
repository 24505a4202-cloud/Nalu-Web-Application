import { Router } from 'express';
import { db } from '@workspace/db';
import { readingsTable, sitesTable, tanksTable } from '@workspace/db';
import { and, desc, eq, gte } from 'drizzle-orm';
import { requireAuth } from '../lib/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const siteIdRaw = req.query['site_id'];
  const siteId = siteIdRaw ? parseInt(String(siteIdRaw)) : undefined;
  const q = db
    .select({ tank: tanksTable, siteName: sitesTable.name })
    .from(tanksTable)
    .leftJoin(sitesTable, eq(tanksTable.siteId, sitesTable.id));

  const results = siteId
    ? await q.where(eq(tanksTable.siteId, siteId)).orderBy(tanksTable.name)
    : await q.orderBy(tanksTable.name);

  res.json(
    results.map((r) => ({
      id: r.tank.id,
      siteId: r.tank.siteId,
      siteName: r.siteName ?? '',
      name: r.tank.name,
      type: r.tank.type,
      currentLevel: parseFloat(r.tank.currentLevel ?? '0'),
      status: r.tank.status,
      lastUpdated: r.tank.lastUpdated.toISOString(),
    }))
  );
});

router.get('/:id', requireAuth, async (req, res) => {
  const id = parseInt(String(req.params['id'] ?? '0'));
  const results = await db
    .select({ tank: tanksTable, siteName: sitesTable.name })
    .from(tanksTable)
    .leftJoin(sitesTable, eq(tanksTable.siteId, sitesTable.id))
    .where(eq(tanksTable.id, id))
    .limit(1);
  const r = results[0];
  if (!r) { res.status(404).json({ error: 'Tank not found' }); return; }
  res.json({
    id: r.tank.id,
    siteId: r.tank.siteId,
    siteName: r.siteName ?? '',
    name: r.tank.name,
    type: r.tank.type,
    currentLevel: parseFloat(r.tank.currentLevel ?? '0'),
    status: r.tank.status,
    qualityNtu: 1.2,
    lastUpdated: r.tank.lastUpdated.toISOString(),
  });
});

router.get('/:id/readings', requireAuth, async (req, res) => {
  const id = parseInt(String(req.params['id'] ?? '0'));
  const period = String(req.query['period'] ?? 'day');

  let since: Date;
  const now = new Date();
  if (period === 'week') {
    since = new Date(now.getTime() - 7 * 86400000);
  } else if (period === 'month') {
    since = new Date(now.getTime() - 30 * 86400000);
  } else {
    since = new Date(now.getTime() - 24 * 3600000);
  }

  const rows = await db
    .select()
    .from(readingsTable)
    .where(and(eq(readingsTable.tankId, id), gte(readingsTable.recordedAt, since)))
    .orderBy(readingsTable.recordedAt)
    .limit(period === 'day' ? 24 : period === 'week' ? 28 : 30);

  const readings = rows.map((r) => {
    const d = r.recordedAt;
    let label: string;
    if (period === 'day') {
      label = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (period === 'week') {
      label = d.toLocaleDateString([], { weekday: 'short' });
    } else {
      label = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
    return {
      id: r.id,
      tankId: r.tankId,
      level: parseFloat(r.level ?? '0'),
      qualityNtu: parseFloat(r.qualityNtu ?? '0'),
      recordedAt: d.toISOString(),
      label,
    };
  });

  res.json(readings);
});

router.post('/', requireAuth, async (req, res) => {
  const { siteId, name, type } = req.body as { siteId: number; name: string; type: string };
  const [tank] = await db
    .insert(tanksTable)
    .values({ siteId, name, type: type as any, currentLevel: '50', status: 'clean' })
    .returning();
  const results = await db
    .select({ tank: tanksTable, siteName: sitesTable.name })
    .from(tanksTable)
    .leftJoin(sitesTable, eq(tanksTable.siteId, sitesTable.id))
    .where(eq(tanksTable.id, tank!.id))
    .limit(1);
  const r = results[0]!;
  res.status(201).json({ id: r.tank.id, siteId: r.tank.siteId, siteName: r.siteName ?? '', name: r.tank.name, type: r.tank.type, currentLevel: 50, status: r.tank.status, lastUpdated: r.tank.lastUpdated.toISOString() });
});

export default router;
