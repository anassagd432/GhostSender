# GhostSender: Automatic Outreach Plan (While You Sleep)

**Goal:** Send ~60 WhatsApp messages to the imported leads between 3:30 AM and 8:00 AM (or slightly later to hit morning hours), so you wake up to replies.

## 🛑 Critical Constraint: WhatsApp Ban Risk
Sending 60 messages to **cold** numbers (people you haven't chatted with) in 4 hours from a new account is **risky**.
*   **Safe Speed:** 1 message every 5-10 minutes.
*   **Total Time:** ~300 minutes (5 hours) for 60 leads.
*   **Timing:** Start sending at **8:00 AM** (Spain time) automatically, so they arrive when businesses open, NOT at 4 AM (which looks like spam/bot).

## 🛠️ The Build Plan (Right Now)

### 1. CSV Importer (Backend)
*   **Input:** Reads your `spain_ai_voice_receptionist_leads.csv`.
*   **Mapping:**
    *   `Business Name` -> `Lead.company`
    *   `Phone Number` -> `Lead.phone`
    *   `Reason to Buy` -> `Lead.meta.reason`

### 2. The "Scheduler" (New Module)
*   Instead of "Send Now", we queue them.
*   **Logic:**
    *   `Queue.add('send-whatsapp', { leadId: 1 }, { delay: 0 })`
    *   `Queue.add('send-whatsapp', { leadId: 2 }, { delay: 10 mins })`
    *   `Queue.add('send-whatsapp', { leadId: 3 }, { delay: 20 mins })`
*   **Time Window:** We set the *first* message to trigger at **08:30 AM** Spain time (so you are sleeping, but the bot is working during *their* business hours).

### 3. The Message Template (Spanish)
*   **Structure:**
    *   "Hola [Business Name], vi que tienen [Review Count] reseñas pero [Reason to Buy - e.g. no website]."
    *   "Puedo instalar un sistema de reservas automático hoy."
    *   "¿Te interesa ver cómo funciona?"

## ⚡ Execution Steps for YOU
1.  **I code** the Importer + Scheduler now.
2.  **I run** the import script.
3.  **I start** the server process.
4.  **You leave the PC running** (so the server stays alive to send).
5.  **You sleep.**
6.  **Bot wakes up** at 8:30 AM and drips messages until you wake up.

**Shall I build the Importer + Scheduler now?**
