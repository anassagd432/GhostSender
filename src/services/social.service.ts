import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { prisma } from './prisma.service';

puppeteer.use(StealthPlugin());

export class SocialService {
  
  /**
   * Launch a stealth browser
   */
  private async launchBrowser() {
    return puppeteer.launch({
      headless: true, // Set false to see it in action (requires desktop env)
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  }

  /**
   * Analyze an Instagram Profile (Public Data)
   */
  async analyzeInstagram(handle: string) {
    let browser;
    try {
      console.log(`[GhostSocial] Analyzing IG: ${handle}`);
      browser = await this.launchBrowser();
      const page = await browser.newPage();
      
      await page.goto(`https://instagram.com/${handle}/`, { waitUntil: 'networkidle2' });
      
      // Basic extraction (Meta tags are safer than class names which change)
      const bio = await page.evaluate(() => {
        const metaDesc = document.querySelector('meta[property="og:description"]');
        return metaDesc ? metaDesc.getAttribute('content') : '';
      });

      return { bio };

    } catch (error) {
      console.error(`[GhostSocial] Failed to analyze IG ${handle}:`, error);
      return null;
    } finally {
      if (browser) await browser.close();
    }
  }

  /**
   * Send DM (Placeholder - Requires Login Cookie Management)
   * WARNING: High risk of ban if automated without care.
   */
  async sendDm(handle: string, message: string) {
    // 1. Check Firewall (Is this handle a Lead?)
    const lead = await prisma.lead.findFirst({
      where: { instagram: { contains: handle } }
    });

    if (!lead) {
      throw new Error('FIREWALL_BLOCK: Handle is not in Lead Database.');
    }

    // 2. Automate DM (Pseudo-code for safety in this iteration)
    console.log(`[GhostSocial] Would send DM to ${handle}: "${message}"`);
    // Implementation requires saving cookies/session from a real login
    
    return { status: 'QUEUED', handle };
  }
}

export const social = new SocialService();
