import { Router } from 'express';
import { db } from '@workspace/db';
import { usersTable, sitesTable } from '@workspace/db';
import { eq } from 'drizzle-orm';
import { createToken, hashPassword, requireAuth, verifyPassword } from '../lib/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const users = await db
    .select({ user: usersTable, siteName: sitesTable.name })
    .from(usersTable)
    .leftJoin(sitesTable, eq(usersTable.siteId, sitesTable.id))
    .where(eq(usersTable.email, email.toLowerCase()))
    .limit(1);

  const record = users[0];
  if (!record || !verifyPassword(password, record.user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = createToken({ id: record.user.id, email: record.user.email, role: record.user.role });
  res.json({
    token,
    user: {
      id: record.user.id,
      email: record.user.email,
      name: record.user.name,
      role: record.user.role,
      siteName: record.siteName ?? null,
    },
  });
});

router.post('/register', async (req, res) => {
  const { email, password, name } = req.body as { email: string; password: string; name: string };
  if (!email || !password || !name) {
    res.status(400).json({ error: 'Name, email, and password are required' });
    return;
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: 'Email already registered' });
    return;
  }

  const [user] = await db
    .insert(usersTable)
    .values({ email: email.toLowerCase(), passwordHash: hashPassword(password), name, role: 'user' })
    .returning();

  const token = createToken({ id: user!.id, email: user!.email, role: user!.role });
  res.status(201).json({
    token,
    user: { id: user!.id, email: user!.email, name: user!.name, role: user!.role, siteName: null },
  });
});

router.get('/me', requireAuth, async (req, res) => {
  const userId = (req as any).user.id as number;
  const users = await db
    .select({ user: usersTable, siteName: sitesTable.name })
    .from(usersTable)
    .leftJoin(sitesTable, eq(usersTable.siteId, sitesTable.id))
    .where(eq(usersTable.id, userId))
    .limit(1);
  const record = users[0];
  if (!record) { res.status(404).json({ error: 'User not found' }); return; }
  res.json({ id: record.user.id, email: record.user.email, name: record.user.name, role: record.user.role, siteName: record.siteName ?? null });
});

router.patch('/me', requireAuth, async (req, res) => {
  const userId = (req as any).user.id as number;
  const { name } = req.body as { name?: string };
  if (!name || !name.trim()) {
    res.status(400).json({ error: 'Name is required' });
    return;
  }

  await db.update(usersTable).set({ name: name.trim() }).where(eq(usersTable.id, userId));

  const users = await db
    .select({ user: usersTable, siteName: sitesTable.name })
    .from(usersTable)
    .leftJoin(sitesTable, eq(usersTable.siteId, sitesTable.id))
    .where(eq(usersTable.id, userId))
    .limit(1);
  const record = users[0];
  if (!record) { res.status(404).json({ error: 'User not found' }); return; }
  res.json({ id: record.user.id, email: record.user.email, name: record.user.name, role: record.user.role, siteName: record.siteName ?? null });
});

router.post('/change-password', requireAuth, async (req, res) => {
  const userId = (req as any).user.id as number;
  const { currentPassword, newPassword } = req.body as { currentPassword?: string; newPassword?: string };
  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Current and new password are required' });
    return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'New password must be at least 6 characters' });
    return;
  }

  const rows = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
    res.status(401).json({ error: 'Current password is incorrect' });
    return;
  }

  await db.update(usersTable).set({ passwordHash: hashPassword(newPassword) }).where(eq(usersTable.id, userId));
  res.json({ success: true });
});

export default router;
