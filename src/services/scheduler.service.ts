import { prisma } from './prisma.service';
import { whatsapp } from './whatsapp.service';

export class SchedulerService {
  private isRunning = false;

  async createSchedule(startTime: Date) {
    return prisma.schedule.create({
      data: {
        startTime,
        status: 'PENDING'
      }
    });
  }

  /**
   * Main Loop: Checks if it's time to send
   */
  async run() {
    if (this.isRunning) return;
    this.isRunning = true;

    try {
      const now = new Date();
      // Find pending schedules that are due
      const dueSchedules = await prisma.schedule.findMany({
        where: {
          status: 'PENDING',
          startTime: { lte: now }
        }
      });

      for (const schedule of dueSchedules) {
        console.log(`[Scheduler] Starting schedule ${schedule.id}`);
        await this.processSchedule(schedule.id);
      }

    } catch (e) {
      console.error('[Scheduler] Error:', e);
    } finally {
      this.isRunning = false;
    }
  }

  async processSchedule(scheduleId: string) {
    // 1. Get all pending leads
    const leads = await prisma.lead.findMany({
      where: { status: 'PENDING' }
    });

    console.log(`[Scheduler] Processing ${leads.length} leads...`);

    // 2. Process each (with delay)
    for (const lead of leads) {
      if (!lead.phone) continue;

      // Verify
      const exists = await whatsapp.verifyNumber(lead.phone);
      if (!exists) {
        console.log(`[Scheduler] ${lead.phone} not on WhatsApp. Skipping.`);
        await prisma.lead.update({ where: { id: lead.id }, data: { status: 'INVALID' } });
        continue;
      }

      // Draft Message
      const meta = JSON.parse(lead.meta || '{}');
      const reason = meta.reason || 'marketing';
      const message = `Hola ${lead.company || ''}, vi que ${reason}. ¿Te interesa solucionarlo hoy?`;

      // Send
      try {
        await whatsapp.sendText(lead.phone, message);
        console.log(`[Scheduler] Sent to ${lead.phone}`);
        await prisma.lead.update({ where: { id: lead.id }, data: { status: 'CONTACTED' } });
      } catch (e) {
        console.error(`[Scheduler] Failed to send to ${lead.phone}`, e);
      }

      // Human Delay (2-5 minutes)
      const delay = Math.floor(Math.random() * (300000 - 120000) + 120000);
      console.log(`[Scheduler] Waiting ${delay / 1000}s...`);
      await new Promise(r => setTimeout(r, delay));
    }

    // Mark schedule complete
    await prisma.schedule.update({
      where: { id: scheduleId },
      data: { status: 'COMPLETED' }
    });
  }
}

export const scheduler = new SchedulerService();
