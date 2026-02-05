import { prisma } from './prisma.service';
import { SmtpAccount } from '@prisma/client';

export class SmtpService {
  
  /**
   * Add a new SMTP Account to the pool
   */
  async addAccount(data: { host: string; port: number; user: string; pass: string; dailyLimit?: number }) {
    return prisma.smtpAccount.create({
      data: {
        ...data,
        dailyCount: 0
      }
    });
  }

  /**
   * THE ROTATOR
   * Finds the best account to send the next email.
   * Logic: Active, Below Daily Limit, Least Recently Used.
   */
  async getRotatedAccount(): Promise<SmtpAccount | null> {
    const account = await prisma.smtpAccount.findFirst({
      where: {
        dailyCount: {
          lt: prisma.smtpAccount.fields.dailyLimit // Must be less than limit
        }
      },
      orderBy: {
        lastUsed: 'asc' // Pick the one that waited the longest (Round Robin)
      }
    });

    return account;
  }

  /**
   * Increment usage stats after a send
   */
  async recordSend(accountId: string) {
    await prisma.smtpAccount.update({
      where: { id: accountId },
      data: {
        dailyCount: { increment: 1 },
        lastUsed: new Date()
      }
    });
  }

  /**
   * Reset daily counts (Call this via Cron at midnight)
   */
  async resetDailyLimits() {
    await prisma.smtpAccount.updateMany({
      data: { dailyCount: 0 }
    });
  }
}

export const smtp = new SmtpService();
