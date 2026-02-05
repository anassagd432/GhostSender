import { Router } from 'express';
import multer from 'multer';
import { hunter } from '../services/hunter.service';
import { prisma } from '../services/prisma.service';
import { smtp } from '../services/smtp.service';
import { emailer } from '../services/email.service';
import { whatsapp } from '../services/whatsapp.service';
import { social } from '../services/social.service';
import { csvService } from '../services/csv.service';
import { scheduler } from '../services/scheduler.service';

const router = Router();
const upload = multer({ dest: 'uploads/' });

// Test Route
router.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// --- IMPORT ---
router.post('/import', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  try {
    const leads = await csvService.parseAndImport(req.file.path);
    res.json({ success: true, count: (leads as any[]).length });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

// --- SCHEDULE ---
router.post('/schedule', async (req, res) => {
  const { startTime } = req.body; // ISO string
  try {
    const schedule = await scheduler.createSchedule(new Date(startTime));
    res.json({ success: true, schedule });
    
    // Start the runner loop (background)
    setInterval(() => scheduler.run(), 60000); // Check every minute
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

// --- HUNTER ROUTES ---
router.post('/hunt', async (req, res) => {
  const { domain } = req.body;
  if (!domain) return res.status(400).json({ error: 'Domain required' });

  try {
    const result = await hunter.hunt(domain);
    res.json({ success: true, lead: result });
  } catch (error) {
    res.status(500).json({ error: 'Hunt failed', details: String(error) });
  }
});

router.get('/leads', async (req, res) => {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(leads);
});

// --- SMTP ROUTES ---
router.post('/smtp', async (req, res) => {
  try {
    const account = await smtp.addAccount(req.body);
    res.json({ success: true, account });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add SMTP', details: String(error) });
  }
});

router.get('/smtp', async (req, res) => {
  const accounts = await prisma.smtpAccount.findMany();
  res.json(accounts);
});

// --- SENDING ROUTES ---
router.post('/send', async (req, res) => {
  const { to, subject, body, leadId } = req.body;
  
  if (!to || !subject || !body) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    const result = await emailer.sendEmail(to, subject, body, leadId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Send failed', details: String(error) });
  }
});

// --- WHATSAPP ROUTES ---
router.post('/whatsapp/init', async (req, res) => {
  try {
    await whatsapp.initialize(true);
    res.json({ message: 'Initializing WhatsApp...' });
  } catch (error) {
    res.status(500).json({ error: 'WhatsApp init failed', details: String(error) });
  }
});

router.post('/whatsapp/reset', async (req, res) => {
  try {
    await whatsapp.reset();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Reset failed', details: String(error) });
  }
});

router.get('/whatsapp/qr', (req, res) => {
  res.json(whatsapp.getStatus());
});

router.post('/whatsapp/send', async (req, res) => {
  const { to, message } = req.body;
  try {
    await whatsapp.sendText(to, message);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send WhatsApp', details: String(error) });
  }
});

// --- SOCIAL ROUTES ---
router.post('/social/analyze', async (req, res) => {
  const { handle } = req.body;
  if (!handle) return res.status(400).json({ error: 'Handle required' });
  
  const result = await social.analyzeInstagram(handle);
  res.json(result);
});

export default router;
