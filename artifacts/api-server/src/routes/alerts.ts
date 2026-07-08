import { Router } from 'express';
import { db } from '@workspace/db';
import { alertsTable } from '@workspace/db';
import { and, eq, sql } from 'drizzle-orm';
import { requireAuth } from '../lib/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const type = String(req.query['type'] ?? 'all');
  const resolvedRaw = req.query['resolved'];
  const resolved = resolvedRaw === 'true' ? true : resolvedRaw === 'false' ? false : undefined;

  const conditions = [];
  if (type !== 'all') {
    const sourceType = type === 'tanks' ? 'tank' : type === 'motors' ? 'motor' : 'system';
    conditions.push(eq(alertsTable.sourceType, sourceType as any));
  }
  if (resolved !== undefined) {
    conditions.push(eq(alertsTable.resolved, resolved));
  }

  const results = conditions.length > 0
    ? await db.select().from(alertsTable).where(and(...conditions)).orderBy(sql`timestamp DESC`)
    : await db.select().from(alertsTable).orderBy(sql`timestamp DESC`);

  res.json(
    results.map((a) => ({
      id: a.id,
      sourceType: a.sourceType,
      sourceId: a.sourceId,
      title: a.title,
      message: a.message,
      severity: a.severity,
      resolved: a.resolved,
      timestamp: a.timestamp.toISOString(),
    }))
  );
});

router.post('/:id/resolve', requireAuth, async (req, res) => {
  const id = parseInt(String(req.params['id'] ?? '0'));
  const [alert] = await db
    .update(alertsTable)
    .set({ resolved: true })
    .where(eq(alertsTable.id, id))
    .returning();
  if (!alert) { res.status(404).json({ error: 'Alert not found' }); return; }
  res.json({ id: alert.id, sourceType: alert.sourceType, sourceId: alert.sourceId, title: alert.title, message: alert.message, severity: alert.severity, resolved: alert.resolved, timestamp: alert.timestamp.toISOString() });
});

export default router;
