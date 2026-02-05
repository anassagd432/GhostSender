export type Lead = {
  id: string;
  createdAt: string;
  updatedAt: string;
  domain?: string | null;
  company?: string | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  linkedin?: string | null;
  instagram?: string | null;
  twitter?: string | null;
  status: string;
  score: number;
  meta?: string | null;
};

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type SendEmailResult = {
  success?: boolean;
  provider?: string;
  messageId?: string;
};

export const api = {
  async leads(): Promise<Lead[]> {
    const res = await fetch("/api/leads");
    return json(res);
  },
  async hunt(domain: string) {
    const res = await fetch("/api/hunt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain }),
    });
    return json(res);
  },
  async whatsappInit() {
    const res = await fetch("/api/whatsapp/init", { method: "POST" });
    return json(res);
  },
  async whatsappQr(): Promise<{ qr: string | null; isConnected: boolean }> {
    const res = await fetch("/api/whatsapp/qr");
    return json(res);
  },
  async sendEmail(payload: { to: string; subject: string; body: string; leadId?: string }): Promise<SendEmailResult> {
    const res = await fetch("/api/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return json(res);
  },
};
