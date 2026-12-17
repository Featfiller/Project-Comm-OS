/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db } from './index.ts';
import { users, auditLogs, wellbeingRecords } from './schema.ts';
import { eq, desc } from 'drizzle-orm';

export async function getOrCreateUser(uid: string, email: string, displayName?: string, role?: string) {
  try {
    const result = await db.insert(users)
      .values({
        uid,
        email,
        displayName: displayName || 'Sovereign Contributor',
        role: role || 'Verified Builder',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName || undefined,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database getOrCreateUser failed:', error);
    throw new Error('Database operation failed', { cause: error });
  }
}

export async function insertAuditLog(block: {
  blockIndex: number;
  prevHash: string;
  hash: string;
  action: string;
  principal: string;
  protocol: string;
}) {
  try {
    const result = await db.insert(auditLogs)
      .values(block)
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database insertAuditLog failed:', error);
    throw new Error('Failed to record audit log', { cause: error });
  }
}

export async function getAuditLogs(limitCount = 50) {
  try {
    return await db.select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limitCount);
  } catch (error) {
    console.error('Database getAuditLogs failed:', error);
    throw new Error('Failed to fetch audit logs', { cause: error });
  }
}

export async function recordWellbeingSession(data: {
  userId: string;
  activeCreationSeconds: number;
  passiveConsumptionSeconds: number;
  keystrokes: number;
  burnoutRiskScore: number;
}) {
  try {
    const result = await db.insert(wellbeingRecords)
      .values(data)
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database recordWellbeingSession failed:', error);
    throw new Error('Failed to record wellbeing session', { cause: error });
  }
}

export async function getWellbeingHistory(userId: string) {
  try {
    return await db.select()
      .from(wellbeingRecords)
      .where(eq(wellbeingRecords.userId, userId))
      .orderBy(desc(wellbeingRecords.createdAt))
      .limit(10);
  } catch (error) {
    console.error('Database getWellbeingHistory failed:', error);
    throw new Error('Failed to fetch wellbeing history', { cause: error });
  }
}
