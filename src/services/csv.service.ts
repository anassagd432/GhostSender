import fs from 'fs';
import csv from 'csv-parser';
import { prisma } from './prisma.service';

export class CsvService {
  async parseAndImport(filePath: string) {
    const results: any[] = [];
    return new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
          // Import logic
          const leads = [];
          for (const row of results) {
            // Map CSV columns to Lead model
            // Expecting: "Business Name", "Phone Number", "Reason to Buy"
            const phone = row['Phone Number']?.replace(/\D/g, ''); // Digits only
            
            if (phone) {
              const lead = await prisma.lead.upsert({
                where: { email: `temp-${phone}@ghostsender.local` }, // Fake unique email if missing
                update: {},
                create: {
                  company: row['Business Name'],
                  phone: phone,
                  email: `temp-${phone}@ghostsender.local`,
                  meta: JSON.stringify({ reason: row['Reason to Buy'] }),
                  status: 'PENDING'
                }
              });
              leads.push(lead);
            }
          }
          resolve(leads);
        })
        .on('error', (err) => reject(err));
    });
  }
}

export const csvService = new CsvService();
