import { prisma } from '../config/prisma';
import { createSystemNotification } from '../utils/activity';

/**
 * Periodic Operational Checks:
 * Marks bookings past paymentDeadline with outstanding balances as OVERDUE
 * and surfaces overdue follow-up notifications.
 */
export function startOperationalJobs() {
  const runSweep = async () => {
    try {
      const now = new Date();
      await prisma.booking.updateMany({
        where: {
          deletedAt: null,
          bookingStatus: { notIn: ['CANCELLED', 'COMPLETED'] },
          paymentStatus: { in: ['UNPAID', 'PARTIALLY_PAID'] },
          paymentDeadline: { lt: now },
          balanceAmountINR: { gt: 0 },
        },
        data: { paymentStatus: 'OVERDUE' },
      });

      const overdueCount = await prisma.followUp.count({
        where: { status: 'PENDING', scheduledAt: { lt: now } },
      });
      if (overdueCount > 0) {
        const recentAlert = await prisma.notification.findFirst({
          where: {
            type: 'OVERDUE_FOLLOW_UP',
            createdAt: { gte: new Date(now.getTime() - 12 * 3600 * 1000) },
          },
        });
        if (!recentAlert) {
          await createSystemNotification(prisma, {
            type: 'OVERDUE_FOLLOW_UP',
            title: `${overdueCount} Overdue Follow-Up Task(s)`,
            message: 'Review and complete overdue CRM follow-ups to maintain response SLAs.',
            linkUrl: '/admin/follow-ups',
          });
        }
      }
    } catch (err) {
      console.error('[Jobs] Operational sweep failed:', err);
    }
  };

  // Run initial check shortly after boot, then every 30 minutes
  setTimeout(runSweep, 5000);
  setInterval(runSweep, 30 * 60 * 1000).unref();
}
