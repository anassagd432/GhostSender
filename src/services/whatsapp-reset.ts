import fs from 'fs';
import path from 'path';

export function resetWhatsAppAuth(authDir: string) {
  if (fs.existsSync(authDir)) {
    fs.rmSync(authDir, { recursive: true, force: true });
  }
  fs.mkdirSync(authDir, { recursive: true });
}
