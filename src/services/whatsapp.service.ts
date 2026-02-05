import makeWASocket, { 
  DisconnectReason, 
  useMultiFileAuthState,
  fetchLatestBaileysVersion
} from '@whiskeysockets/baileys';
import QRCode from 'qrcode';
import { prisma } from './prisma.service';
import fs from 'fs';
import path from 'path';

export class WhatsappService {
  private sock: any;
  private qr: string | null = null;
  private isConnected = false;
  private initializing = false;
  private status: 'DISCONNECTED' | 'CONNECTING' | 'QR_READY' | 'CONNECTED' | 'CONFLICT' | 'RECONNECTING' = 'DISCONNECTED';
  private ADMIN_NUMBER = (process.env.ADMIN_NUMBER || '614773992').replace(/\D/g, '');
  private authDir = path.resolve(__dirname, '../../auth_info_baileys');

  constructor() {
    // Ensure auth directory exists
    if (!fs.existsSync(this.authDir)) {
      fs.mkdirSync(this.authDir, { recursive: true });
    }
  }

  /**
   * Initialize or Reconnect WhatsApp Session
   */
  async initialize(force: boolean = false) {
    if (this.initializing) return;
    if (this.sock && !force && this.status === 'CONNECTED') return;
    this.initializing = true;
    this.status = 'CONNECTING';

    const { state, saveCreds } = await useMultiFileAuthState(this.authDir);
    const { version } = await fetchLatestBaileysVersion();

    this.sock = makeWASocket({
      version,
      printQRInTerminal: true, // Print to console as fallback
      auth: state,
      browser: ['GhostSender', 'Chrome', '1.0.0']
    });

    this.sock.ev.on('creds.update', saveCreds);

    this.sock.ev.on('connection.update', async (update: any) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        this.qr = await QRCode.toDataURL(qr);
        this.status = 'QR_READY';
        console.log('[GhostApp] New QR Code generated');
      }

      if (connection === 'close') {
        const code = (lastDisconnect?.error as any)?.output?.statusCode;
        const reasonTag = (lastDisconnect?.error as any)?.data?.tag;
        const isConflict = reasonTag === 'conflict' || code === 440;
        const shouldReconnect = code !== DisconnectReason.loggedOut && !isConflict;

        console.log(`[GhostApp] Connection closed: ${code} (conflict=${isConflict}), reconnecting=${shouldReconnect}`);

        this.isConnected = false;
        if (isConflict) {
          this.status = 'CONFLICT';
          this.qr = null;
          this.initializing = false;
          return;
        }

        if (shouldReconnect) {
          this.status = 'RECONNECTING';
          this.initialize(true);
        } else {
          this.status = 'DISCONNECTED';
          this.initializing = false;
        }
      } else if (connection === 'open') {
        console.log('[GhostApp] Connected successfully!');
        this.isConnected = true;
        this.status = 'CONNECTED';
        this.qr = null;
        this.initializing = false;
      }
    });

    this.initializing = false;

    // --- THE FIREWALL (Message Handler) ---
    this.sock.ev.on('messages.upsert', async (m: any) => {
      const msg = m.messages[0];
      if (!msg.message || msg.key.fromMe) return; // Ignore self

      const remoteJid = msg.key.remoteJid; // e.g., 123456789@s.whatsapp.net
      const phoneNumber = remoteJid.split('@')[0];
      const messageContent = msg.message.conversation || msg.message.extendedTextMessage?.text;

      // Normalize: keep digits only (so you can store without country code)
      const inboundDigits = phoneNumber.replace(/\D/g, '');

      console.log(`[GhostApp] Msg from ${inboundDigits}: ${messageContent}`);

      // DUAL PERSONA LOGIC
      // 1. If sender is YOU (Admin)
      if (inboundDigits === this.ADMIN_NUMBER) {
        console.log('[GhostApp] Admin command received.');
        await this.sendText(remoteJid, `[Jarvis] Command received: "${messageContent}". System status: ${this.status}`);
        return;
      }

      // 2. If sender is LEAD (Sales Mode)
      const lead = await prisma.lead.findFirst({
        where: {
          OR: [
            { phone: { endsWith: inboundDigits } },
            { phone: { contains: inboundDigits } }
          ]
        }
      });

      if (!lead) {
        console.log(`[GhostApp] Firewall: Ignored message from non-lead (${inboundDigits})`);
        return; 
      }

      console.log(`[GhostApp] Firewall: ALLOWED. Lead: ${lead.company || lead.name}`);

      // 3. AUTO-REPLY (Sales Persona "Ana")
      // TODO: Connect Agdi/LLM here for real conversation
      const reply = `Hola, soy Ana (asistente de Anas). Vi que nos escribiste. ¿Te gustaría agendar una demo de 15 min para ver cómo automatizar tu negocio?`;
      
      try {
        await this.sendText(remoteJid, reply);
      } catch (e) {
        console.error('[GhostApp] Auto-reply failed:', e);
      }
    });
  }

  /**
   * Get current QR Code (for Frontend)
   */
  getStatus() {
    return { qr: this.qr, isConnected: this.isConnected, status: this.status };
  }

  async reset() {
    try {
      this.sock?.end(undefined);
    } catch {}
    this.sock = undefined;

    if (fs.existsSync(this.authDir)) {
      fs.rmSync(this.authDir, { recursive: true, force: true });
    }
    fs.mkdirSync(this.authDir, { recursive: true });

    this.qr = null;
    this.isConnected = false;
    this.status = 'DISCONNECTED';
    this.initializing = false;
  }

  /**
   * Check if a number is registered on WhatsApp
   */
  async verifyNumber(phone: string): Promise<boolean> {
    if (!this.isConnected) return false;
    try {
      const [result] = await this.sock.onWhatsApp(phone);
      return !!result?.exists;
    } catch (e) {
      return false;
    }
  }

  /**
   * Send text message
   */
  async sendText(to: string, text: string) {
    if (!this.isConnected) throw new Error('WhatsApp not connected');
    
    // Format number: ensure it ends with @s.whatsapp.net
    const jid = to.includes('@s.whatsapp.net') ? to : `${to}@s.whatsapp.net`;
    
    await this.sock.sendMessage(jid, { text });
  }
}

export const whatsapp = new WhatsappService();
