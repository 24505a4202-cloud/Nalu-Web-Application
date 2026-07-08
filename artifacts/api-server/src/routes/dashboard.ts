import { Router } from 'express';
import { db } from '@workspace/db';
import { alertsTable, motorsTable, sitesTable, tanksTable } from '@workspace/db';
import { count, eq, sql } from 'drizzle-orm';
import { requireAuth } from '../lib/auth.js';

const router = Router();

router.get('/summary', requireAuth, async (_req, res) => {
  const [sites, tanks, motors, alerts, recentAlerts] = await Promise.all([
    db.select({ total: count(), online: count(sql`CASE WHEN status = 'online' THEN 1 END`) }).from(sitesTable),
    db.select({ total: count() }).from(tanksTable),
    db.select({ total: count() }).from(motorsTable),
    db.select({ total: count() }).from(alertsTable).where(eq(alertsTable.resolved, false)),
    db.select().from(alertsTable).orderBy(sql`timestamp DESC`).limit(3),
  ]);

  res.json({
    totalSites: Number(sites[0]?.total ?? 0),
    onlineSites: Number(sites[0]?.online ?? 0),
    activeAlerts: Number(alerts[0]?.total ?? 0),
    totalTanks: Number(tanks[0]?.total ?? 0),
    totalMotors: Number(motors[0]?.total ?? 0),
    waterSavedThisMonth: 124000,
    energySavedThisMonth: 2340,
    recentAlerts: recentAlerts.map((a) => ({
      id: a.id,
      sourceType: a.sourceType,
      sourceId: a.sourceId,
      title: a.title,
      message: a.message,
      severity: a.severity,
      resolved: a.resolved,
      timestamp: a.timestamp.toISOString(),
    })),
  });
});

export default router;
