import { Router } from 'express';
import { db } from '@workspace/db';
import { alertsTable, motorsTable, sitesTable, tanksTable } from '@workspace/db';
import { and, avg, count, eq, inArray, or, sql } from 'drizzle-orm';
import { requireAuth } from '../lib/auth.js';

const router = Router();

router.get('/', requireAuth, async (_req, res) => {
  const sites = await db.select().from(sitesTable).orderBy(sitesTable.name);

  const results = await Promise.all(
    sites.map(async (site) => {
      // Get IDs for entities belonging to this site
      const [tankRows, motorRows, tankCount, motorCount] = await Promise.all([
        db.select({ id: tanksTable.id }).from(tanksTable).where(eq(tanksTable.siteId, site.id)),
        db.select({ id: motorsTable.id }).from(motorsTable).where(eq(motorsTable.siteId, site.id)),
        db.select({ c: count() }).from(tanksTable).where(eq(tanksTable.siteId, site.id)),
        db.select({ c: count() }).from(motorsTable).where(eq(motorsTable.siteId, site.id)),
      ]);

      const tankIds = tankRows.map((t) => t.id);
      const motorIds = motorRows.map((m) => m.id);

      // Count unresolved alerts scoped to this site's tanks + motors
      let alertCount = 0;
      if (tankIds.length > 0 || motorIds.length > 0) {
        const conditions = [];
        if (tankIds.length > 0) {
          conditions.push(and(eq(alertsTable.sourceType, 'tank'), inArray(alertsTable.sourceId, tankIds)));
        }
        if (motorIds.length > 0) {
          conditions.push(and(eq(alertsTable.sourceType, 'motor'), inArray(alertsTable.sourceId, motorIds)));
        }
        const alertRows = await db
          .select({ c: count() })
          .from(alertsTable)
          .where(and(eq(alertsTable.resolved, false), or(...conditions)));
        alertCount = Number(alertRows[0]?.c ?? 0);
      }

      return {
        id: site.id,
        name: site.name,
        location: site.location,
        status: site.status,
        totalTanks: Number(tankCount[0]?.c ?? 0),
        totalMotors: Number(motorCount[0]?.c ?? 0),
        alertCount,
      };
    })
  );

  res.json(results);
});

router.get('/:id', requireAuth, async (req, res) => {
  const id = parseInt(String(req.params['id'] ?? '0'));
  if (!id) { res.status(400).json({ error: 'Invalid site ID' }); return; }

  const sites = await db.select().from(sitesTable).where(eq(sitesTable.id, id)).limit(1);
  const site = sites[0];
  if (!site) { res.status(404).json({ error: 'Site not found' }); return; }

  const [tankStats, motorStats, avgLevel] = await Promise.all([
    db.select({ total: count(), normal: count(sql`CASE WHEN status = 'clean' THEN 1 END`) })
      .from(tanksTable).where(eq(tanksTable.siteId, id)),
    db.select({ total: count(), running: count(sql`CASE WHEN status = 'running' THEN 1 END`) })
      .from(motorsTable).where(eq(motorsTable.siteId, id)),
    db.select({ avg: avg(tanksTable.currentLevel) }).from(tanksTable).where(eq(tanksTable.siteId, id)),
  ]);

  res.json({
    id: site.id,
    name: site.name,
    location: site.location,
    status: site.status,
    totalTanks: Number(tankStats[0]?.total ?? 0),
    normalTanks: Number(tankStats[0]?.normal ?? 0),
    totalMotors: Number(motorStats[0]?.total ?? 0),
    runningMotors: Number(motorStats[0]?.running ?? 0),
    avgWaterLevel: parseFloat(String(avgLevel[0]?.avg ?? '0')) || 0,
    todayConsumption: 123400,
    consumptionChangePercent: 8.5,
  });
});

router.post('/', requireAuth, async (req, res) => {
  const { name, location } = req.body as { name: string; location: string };
  if (!name || !location) { res.status(400).json({ error: 'name and location are required' }); return; }
  const [site] = await db.insert(sitesTable).values({ name, location, status: 'online' }).returning();
  res.status(201).json({ id: site!.id, name: site!.name, location: site!.location, status: site!.status, totalTanks: 0, totalMotors: 0, alertCount: 0 });
});

export default router;
