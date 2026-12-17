/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table mapped to Firebase Auth UID
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').default('Sovereign Contributor'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relational Cryptographic Audit Log Table
export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  blockIndex: integer('block_index').notNull(),
  prevHash: text('prev_hash').notNull(),
  hash: text('hash').notNull(),
  action: text('action').notNull(),
  principal: text('principal').notNull(),
  protocol: text('protocol').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relational Wellbeing Telemetry & Burnout Records Table
export const wellbeingRecords = pgTable('wellbeing_records', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  activeCreationSeconds: integer('active_creation_seconds').notNull().default(0),
  passiveConsumptionSeconds: integer('passive_consumption_seconds').notNull().default(0),
  keystrokes: integer('keystrokes').notNull().default(0),
  burnoutRiskScore: integer('burnout_risk_score').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// User Relations
export const usersRelations = relations(users, ({ many }) => ({
  auditLogs: many(auditLogs),
}));
