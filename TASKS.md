# GhostSender: Build Tasks & Roadmap

**Current Phase:** 0 - Initialization & Infrastructure

---

## 🚀 Phase 0: Project Setup (The Foundation)
- [ ] **Initialize Repository**
  - [ ] Set up Monorepo structure (Backend: Node/Express, Frontend: Next.js/Vite).
  - [ ] Configure TypeScript, ESLint, and Prettier.
- [ ] **Database Infrastructure**
  - [ ] Set up PostgreSQL (via Docker or Local).
  - [ ] Design Schema v1: `Leads`, `Campaigns`, `SmtpAccounts`, `SenderProfiles`.
  - [ ] Set up Prisma ORM and generate migrations.
- [ ] **Queue System**
  - [ ] Set up Redis (for job queues).
  - [ ] Configure BullMQ for handling "Hunter" and "Sender" jobs.

## 🕵️ Phase 1: The Hunter Engine (Lead Gen)
- [ ] **Search Module**
  - [ ] Implement Brave Search API / Google Search scraper.
  - [ ] Create logic to parse search results for business domains.
- [ ] **Deep Browser (Scraper)**
  - [ ] Set up Puppeteer/Playwright with stealth plugins.
  - [ ] Implement `WebsiteAnalyzer`: Extract emails, phone numbers, social links.
  - [ ] Implement `ContactFilter`: Prioritize specific roles (Founder, CEO) vs generic info.
- [ ] **Hunter API**
  - [ ] Endpoint: `POST /api/hunt { query: "Gyms in Dubai", limit: 100 }`.

## 📧 Phase 2: GhostMail (Email Outreach)
- [ ] **SMTP Rotator**
  - [ ] CRUD API for adding SMTP accounts (Host, Port, User, Pass).
  - [ ] Implement "Round Robin" rotation logic.
- [ ] **Sending Engine**
  - [ ] Build the "Throttler" (Limit sends per account per day).
  - [ ] Implement Spintax parser (`{Hi|Hello} there`).
  - [ ] Connect Agdi/LLM for generating personalized openers.

## 📱 Phase 3: GhostApp (WhatsApp)
- [ ] **Connection Manager**
  - [ ] Implement QR Code generation endpoint using `@whiskeysockets/baileys`.
  - [ ] Store session credentials securely in DB.
- [ ] **The Firewall**
  - [ ] Middleware to intercept incoming messages.
  - [ ] Logic: Check sender number against `Leads` table. Drop if not found.
- [ ] **AI Responder**
  - [ ] Connect incoming "Lead" messages to LLM context window.
  - [ ] Prompt engineering: "Your goal is to book a call. Be concise."

## 🖥️ Phase 4: The Dashboard (Frontend)
- [ ] **Leads View**
  - [ ] Table showing all hunted leads with status (New, Contacted, Replied).
- [ ] **Campaign Manager**
  - [ ] Create/Edit campaigns (Define search query + message templates).
- [ ] **Inbox (Unified)**
  - [ ] See AI conversations (WhatsApp/Email) in one place.
  - [ ] Manual override (Human takeover).

---

## 🛠️ Immediate Next Actions
1. Initialize the project folder structure.
2. Set up the Database (Postgres) and ORM (Prisma).
3. Write the first "Hunter" script to test lead extraction.
