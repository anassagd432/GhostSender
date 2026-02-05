import nodemailer from 'nodemailer';
import { smtp } from './smtp.service';
import { prisma } from './prisma.service';

export class EmailService {

  /**
   * Spintax Parser
   * Converts "{Hi|Hello|Hey}" -> "Hello"
   */
  parseSpintax(text: string): string {
    const regex = /\{([^{}]+)\}/g;
    return text.replace(regex, (match, group) => {
      const options = group.split('|');
      return options[Math.floor(Math.random() * options.length)];
    });
  }

  /**
   * Send a single email using the Rotator
   */
  async sendEmail(to: string, subject: string, body: string, leadId?: string) {
    // 1. Get an account from the rotator
    const account = await smtp.getRotatedAccount();
    
    if (!account) {
      throw new Error('ROTATOR_EXHAUSTED: No SMTP accounts available with remaining daily limit.');
    }

    console.log(`[GhostMail] Sending via ${account.user} to ${to}`);

    // 2. Create Transporter
    const transporter = nodemailer.createTransport({
      host: account.host,
      port: account.port,
      secure: account.secure,
      auth: {
        user: account.user,
        pass: account.pass,
      },
    });

    // 3. Process Spintax & AI placeholders (Basic for now)
    const finalBody = this.parseSpintax(body);
    const finalSubject = this.parseSpintax(subject);

    try {
      // 4. Send
      const info = await transporter.sendMail({
        from: `"${account.user}" <${account.user}>`, // Can customize "Name" later
        to,
        subject: finalSubject,
        text: finalBody, // Plain text for cold outreach is better for deliverability
        html: finalBody.replace(/\n/g, '<br>'), // Simple HTML fallback
      });

      // 5. Update Stats
      await smtp.recordSend(account.id);

      // 6. Log to DB
      if (leadId) {
        await prisma.message.create({
          data: {
            channel: 'EMAIL',
            content: finalBody,
            status: 'SENT',
            leadId: leadId
          }
        });
      }

      return { success: true, messageId: info.messageId, provider: account.user };

    } catch (error) {
      console.error(`[GhostMail] Failed to send:`, error);
      throw error;
    }
  }
}

export const emailer = new EmailService();
