import { db } from '@workspace/db';
import {
  sitesTable,
  usersTable,
  tanksTable,
  motorsTable,
  alertsTable,
  readingsTable,
} from '@workspace/db';
import { hashPassword } from './auth.js';
import { logger } from './logger.js';

export async function seedDatabase() {
  // Check if already seeded
  const existing = await db.select().from(sitesTable).limit(1);
  if (existing.length > 0) {
    logger.info('Database already seeded, skipping');
    return;
  }

  logger.info('Seeding database...');

  // Sites
  const [site1, site2, site3] = await db
    .insert(sitesTable)
    .values([
      { name: 'Green Campus', location: 'Vijayawada', status: 'online' },
      { name: 'Blue Tower', location: 'Hyderabad', status: 'online' },
      { name: 'Tech Hub', location: 'Bangalore', status: 'maintenance' },
    ])
    .returning();

  // Default admin user
  await db.insert(usersTable).values({
    email: 'admin@nalu.io',
    passwordHash: hashPassword('nalu2024'),
    name: 'Facility Manager',
    role: 'admin',
    siteId: site1!.id,
  });

  // Demo user
  await db.insert(usersTable).values({
    email: 'demo@nalu.io',
    passwordHash: hashPassword('demo'),
    name: 'Demo User',
    role: 'viewer',
    siteId: site1!.id,
  });

  // Tanks for site 1 (Green Campus)
  const [t1, t2, t3, t4] = await db
    .insert(tanksTable)
    .values([
      { siteId: site1!.id, name: 'Overhead Tank 1', type: 'overhead', currentLevel: '82', status: 'clean' },
      { siteId: site1!.id, name: 'Overhead Tank 2', type: 'overhead', currentLevel: '45', status: 'clean' },
      { siteId: site1!.id, name: 'Sump Tank', type: 'sump', currentLevel: '16', status: 'low' },
      { siteId: site1!.id, name: 'RO Tank', type: 'ro', currentLevel: '76', status: 'clean' },
      { siteId: site1!.id, name: 'Booster Tank', type: 'booster', currentLevel: '60', status: 'clean' },
    ])
    .returning();

  // Tanks for site 2 (Blue Tower)
  await db.insert(tanksTable).values([
    { siteId: site2!.id, name: 'Overhead Tank A', type: 'overhead', currentLevel: '91', status: 'clean' },
    { siteId: site2!.id, name: 'Overhead Tank B', type: 'overhead', currentLevel: '33', status: 'warning' },
    { siteId: site2!.id, name: 'Sump Main', type: 'sump', currentLevel: '55', status: 'clean' },
    { siteId: site2!.id, name: 'RO Unit 1', type: 'ro', currentLevel: '70', status: 'clean' },
  ]);

  // Tanks for site 3 (Tech Hub)
  await db.insert(tanksTable).values([
    { siteId: site3!.id, name: 'Main Tank', type: 'overhead', currentLevel: '12', status: 'critical' },
    { siteId: site3!.id, name: 'Reserve Tank', type: 'sump', currentLevel: '8', status: 'critical' },
  ]);

  // Motors for site 1
  const [m1] = await db
    .insert(motorsTable)
    .values([
      {
        siteId: site1!.id, name: 'Borewell Pump 1', type: 'borewell',
        status: 'running', voltageV: '417', currentA: '8.4', powerKw: '3.2',
        powerFactor: '0.92', frequencyHz: '50.1', temperatureC: '42', health: 'good',
      },
      {
        siteId: site1!.id, name: 'Main Pump', type: 'main',
        status: 'running', voltageV: '410', currentA: '12.1', powerKw: '4.5',
        powerFactor: '0.89', frequencyHz: '50', temperatureC: '38', health: 'good',
      },
      {
        siteId: site1!.id, name: 'Booster Pump 1', type: 'booster',
        status: 'stopped', voltageV: '0', currentA: '0', powerKw: '0',
        powerFactor: '1', frequencyHz: '0', temperatureC: '28', health: 'good',
      },
      {
        siteId: site1!.id, name: 'Borewell Pump 2', type: 'borewell',
        status: 'running', voltageV: '415', currentA: '7.9', powerKw: '3.0',
        powerFactor: '0.91', frequencyHz: '50', temperatureC: '40', health: 'good',
      },
    ])
    .returning();

  // Motors for site 2
  await db.insert(motorsTable).values([
    {
      siteId: site2!.id, name: 'Borewell Pump A', type: 'borewell',
      status: 'running', voltageV: '419', currentA: '9.2', powerKw: '3.5',
      powerFactor: '0.90', frequencyHz: '50', temperatureC: '44', health: 'warning',
    },
    {
      siteId: site2!.id, name: 'Transfer Pump', type: 'main',
      status: 'offline', voltageV: '0', currentA: '0', powerKw: '0',
      powerFactor: '0', frequencyHz: '0', temperatureC: '28', health: 'critical',
    },
  ]);

  // Alerts
  await db.insert(alertsTable).values([
    { sourceType: 'tank', sourceId: t3!.id, title: 'Sump Tank', message: 'Low Water Level', severity: 'warning', resolved: false },
    { sourceType: 'motor', sourceId: m1!.id, title: 'Main Pump', message: 'High Current', severity: 'warning', resolved: false },
    { sourceType: 'tank', sourceId: t2!.id, title: 'Overhead Tank 2', message: 'Quality Warning', severity: 'warning', resolved: false },
    { sourceType: 'motor', title: 'Booster Pump 1', message: 'Offline', severity: 'critical', resolved: false },
    { sourceType: 'system', title: 'System Alert', message: 'Scheduled maintenance due', severity: 'info', resolved: true },
  ]);

  // Readings for tanks — last 24 hours (hourly)
  const now = new Date();
  const readingValues: { tankId: number; level: string; qualityNtu: string; recordedAt: Date }[] = [];

  for (const tank of [t1!, t2!, t3!, t4!]) {
    const baseLevel = parseFloat(tank.currentLevel ?? '50');
    for (let h = 23; h >= 0; h--) {
      const d = new Date(now.getTime() - h * 3600000);
      const noise = (Math.random() - 0.5) * 8;
      const trend = h > 12 ? 2 : -1;
      const level = Math.min(100, Math.max(0, baseLevel + noise + trend * (24 - h) * 0.2));
      readingValues.push({
        tankId: tank.id,
        level: level.toFixed(1),
        qualityNtu: (0.8 + Math.random() * 0.8).toFixed(2),
        recordedAt: d,
      });
    }
  }

  await db.insert(readingsTable).values(readingValues);

  logger.info('Database seeded successfully');
}
