import {
  boolean,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod/v4';

export const siteStatusEnum = pgEnum('site_status', ['online', 'offline', 'maintenance']);
export const tankTypeEnum = pgEnum('tank_type', ['overhead', 'sump', 'ro', 'booster']);
export const tankStatusEnum = pgEnum('tank_status', ['clean', 'low', 'warning', 'critical']);
export const motorTypeEnum = pgEnum('motor_type', ['borewell', 'main', 'booster']);
export const motorStatusEnum = pgEnum('motor_status', ['running', 'stopped', 'offline']);
export const motorHealthEnum = pgEnum('motor_health', ['good', 'warning', 'critical']);
export const alertSourceTypeEnum = pgEnum('alert_source_type', ['tank', 'motor', 'system']);
export const alertSeverityEnum = pgEnum('alert_severity', ['critical', 'warning', 'info']);

export const sitesTable = pgTable('sites', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  location: text('location').notNull(),
  status: siteStatusEnum('status').notNull().default('online'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull().default('user'),
  siteId: integer('site_id').references(() => sitesTable.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const tanksTable = pgTable('tanks', {
  id: serial('id').primaryKey(),
  siteId: integer('site_id')
    .notNull()
    .references(() => sitesTable.id),
  name: text('name').notNull(),
  type: tankTypeEnum('type').notNull(),
  currentLevel: numeric('current_level').notNull().default('50'),
  status: tankStatusEnum('status').notNull().default('clean'),
  lastUpdated: timestamp('last_updated').defaultNow().notNull(),
});

export const motorsTable = pgTable('motors', {
  id: serial('id').primaryKey(),
  siteId: integer('site_id')
    .notNull()
    .references(() => sitesTable.id),
  name: text('name').notNull(),
  type: motorTypeEnum('type').notNull(),
  status: motorStatusEnum('status').notNull().default('stopped'),
  voltageV: numeric('voltage_v').notNull().default('0'),
  currentA: numeric('current_a').notNull().default('0'),
  powerKw: numeric('power_kw').notNull().default('0'),
  powerFactor: numeric('power_factor').notNull().default('1'),
  frequencyHz: numeric('frequency_hz').notNull().default('50'),
  temperatureC: numeric('temperature_c').notNull().default('25'),
  health: motorHealthEnum('health').notNull().default('good'),
  lastUpdated: timestamp('last_updated').defaultNow().notNull(),
});

export const alertsTable = pgTable('alerts', {
  id: serial('id').primaryKey(),
  sourceType: alertSourceTypeEnum('source_type').notNull(),
  sourceId: integer('source_id'),
  title: text('title').notNull(),
  message: text('message').notNull(),
  severity: alertSeverityEnum('severity').notNull(),
  resolved: boolean('resolved').notNull().default(false),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});

export const readingsTable = pgTable('readings', {
  id: serial('id').primaryKey(),
  tankId: integer('tank_id')
    .notNull()
    .references(() => tanksTable.id),
  level: numeric('level').notNull(),
  qualityNtu: numeric('quality_ntu').notNull().default('0.5'),
  recordedAt: timestamp('recorded_at').defaultNow().notNull(),
});

// Insert schemas
export const insertSiteSchema = createInsertSchema(sitesTable).omit({ id: true, createdAt: true });
export const insertTankSchema = createInsertSchema(tanksTable).omit({ id: true, lastUpdated: true });
export const insertMotorSchema = createInsertSchema(motorsTable).omit({ id: true, lastUpdated: true });
export const insertAlertSchema = createInsertSchema(alertsTable).omit({ id: true, timestamp: true });
export const insertReadingSchema = createInsertSchema(readingsTable).omit({ id: true });

// Types
export type Site = typeof sitesTable.$inferSelect;
export type Tank = typeof tanksTable.$inferSelect;
export type Motor = typeof motorsTable.$inferSelect;
export type Alert = typeof alertsTable.$inferSelect;
export type Reading = typeof readingsTable.$inferSelect;
export type User = typeof usersTable.$inferSelect;

export type InsertSite = z.infer<typeof insertSiteSchema>;
export type InsertTank = z.infer<typeof insertTankSchema>;
