import { NotificationType, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

type DbClient = Prisma.TransactionClient | typeof prisma;

export async function recordActivity(
  db: DbClient,
  params: {
    action: string;
    module: string;
    entityType: string;
    entityId?: string;
    summary: string;
    actorId?: string;
    leadId?: string;
    customerId?: string;
    bookingId?: string;
    ipAddress?: string;
    metadata?: Record<string, unknown>;
  }
) {
  return db.activityLog.create({
    data: {
      action: params.action,
      module: params.module,
      entityType: params.entityType,
      entityId: params.entityId,
      summary: params.summary,
      actorId: params.actorId || null,
      leadId: params.leadId || null,
      customerId: params.customerId || null,
      bookingId: params.bookingId || null,
      ipAddress: params.ipAddress || null,
      metadata: params.metadata
        ? (params.metadata as unknown as Prisma.InputJsonValue)
        : Prisma.JsonNull,
    },
  });
}

export async function createSystemNotification(
  db: DbClient,
  params: {
    type: NotificationType;
    title: string;
    message: string;
    linkUrl?: string;
    recipientId?: string | null;
    entityType?: string;
    entityId?: string;
  }
) {
  return db.notification.create({
    data: {
      type: params.type,
      title: params.title,
      message: params.message,
      linkUrl: params.linkUrl || null,
      recipientId: params.recipientId || null,
      entityType: params.entityType || null,
      entityId: params.entityId || null,
    },
  });
}
