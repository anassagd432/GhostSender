import axios from 'axios';
import * as cheerio from 'cheerio';
import { prisma } from './prisma.service';

export class HunterService {
  
  /**
   * "Deep Browser" - Visits a URL and extracts info
   */
  async analyzeDomain(url: string) {
    try {
      if (!url.startsWith('http')) url = `https://${url}`;
      
      console.log(`[Hunter] Analyzing: ${url}`);
      const { data } = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 10000
      });

      const $ = cheerio.load(data);
      const title = $('title').text().trim();
      const description = $('meta[name="description"]').attr('content') || '';
      
      // Basic Email Extraction (Regex)
      const bodyText = $('body').text();
      const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
      const emails = [...new Set(bodyText.match(emailRegex) || [])];

      // Socials
      const linkedin = $('a[href*="linkedin.com"]').attr('href');
      const instagram = $('a[href*="instagram.com"]').attr('href');
      const twitter = $('a[href*="twitter.com"]').attr('href') || $('a[href*="x.com"]').attr('href');

      return {
        title,
        description,
        emails,
        socials: { linkedin, instagram, twitter }
      };

    } catch (error) {
      console.error(`[Hunter] Failed to analyze ${url}:`, error);
      return null;
    }
  }

  /**
   * Hunt - The main entry point
   */
  async hunt(domain: string) {
    const analysis = await this.analyzeDomain(domain);
    
    if (analysis) {
      // Save to DB
      const lead = await prisma.lead.upsert({
        where: { email: analysis.emails[0] || 'unknown@' + domain }, // Fallback unique constraint logic needed
        update: {},
        create: {
          domain: domain,
          company: analysis.title,
          email: analysis.emails[0] || null,
          meta: JSON.stringify({ description: analysis.description, emails: analysis.emails }),
          linkedin: analysis.socials.linkedin,
          instagram: analysis.socials.instagram,
          twitter: analysis.socials.twitter,
          status: 'NEW'
        }
      });
      console.log(`[Hunter] Lead saved: ${lead.id}`);
      return lead;
    }
    return null;
  }
}

export const hunter = new HunterService();
