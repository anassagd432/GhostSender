# GhostSender: The Unified Growth Engine

**Status:** Planning Phase v3
**Goal:** A fully autonomous outreach ecosystem: Find Leads → Analyze Them → Contact Them (Email/WhatsApp/Socials) → Book Calls. All driven by AI.

---

## 🛑 The Core Philosophy: "Sniper Outreach"
We don't just blast. We **Hunt** → **Analyze** → **Engage**.
The system is safe because it uses a **Strict White-list**: The AI *never* touches your personal chats (mom, friends). It *only* activates when a message comes from a number/handle listed in your "Active Leads" database.

---

## 🏗️ Architecture Expansion

### 0. The Hunter Engine (Lead Generation)
**"The Deep Browser"**
Before we analyze or contact, we must *find* the leads.
- **Input:** "Find me gyms in Dubai" or "Real estate agents in New York".
- **Mechanism:**
  - Uses Search APIs (Google/Bing/Brave) + Maps Data.
  - **Deep Browsing:** The agent visits search results, LinkedIn directories, and niche forums.
- **Extraction:**
  - Scrapes: Business Name, Website, Public Email, Phone Number, Social Handles.
  - Filters: Removes generic info (info@) if a personal one is found. Verifies the site is live.
- **Output:** Populates the `Leads` database automatically. You sleep, it fills the list.

### 1. The Analyst Engine (The "Eyes")
Now that we have the raw lead (domain/URL), we understand them.
- **Process:** The AI visits the lead's website.
  - *Context Extraction:* "What do they do?", "Are they running ads?", "Do they have a broken website?"
  - *Tone Check:* "Are they corporate or casual?"
- **Output:** A rich profile. Recommendations: "Target via WhatsApp because their phone number is in the header."

### 2. The Channel Modules

#### A. The Email Module (GhostMail)
- **Rotation:** Uses the SMTP Rotator (10-20 accounts) to bypass limits.
- **Volume:** Scales to 1,000–10,000/day safely.
- **AI:** Generates unique openers based on the *Analyst* data.

#### B. The WhatsApp Module (GhostApp)
- **Connection:** User connects via **QR Code** (using `Baileys` library protocol). No official business API needed (runs as your personal/business number).
- **The Firewall (CRITICAL):**
  - When a message arrives, the system checks: `Is this number in my Leads Database?`
  - **NO:** Ignore. (Your personal chats stay private).
  - **YES:** Pass to AI Agent for negotiation/booking.
- **AI Behavior:** The AI reads previous context and tries to book a meeting.

#### C. The Social Module (GhostSocial)
- **Focus:** Instagram / LinkedIn / X.
- **Mechanism:** Browser automation (Puppeteer/Playwright) to "drive" the browser safely.
- **Targeting:** Finds the handle from the *Hunter* or *Analyst* phase.
- **The Firewall:** Same as WhatsApp—AI only responds to DMs from verified leads.

### 3. The Central Brain (Agdi Core)
- **Context Aware:** If you emailed them yesterday, the WhatsApp agent knows that. "Hey, sent you an email yesterday but thought this was faster..."
- **Goal Oriented:** The AI isn't just chatting. It is trying to **Book a Call**. Once a call is booked, it stops following up.

---

## 💻 Tech Stack Refined

- **Backend:** Node.js + TypeScript (The Orchestrator)
- **Database:** PostgreSQL (Relational data: Leads <-> Channels <-> History)
- **Scraping/Browsing:** Puppeteer/Playwright + Brave Search API (For The Hunter & Analyst)
- **WhatsApp:** `Baileys` (Node.js WhatsApp Web API)
- **Queue:** Redis + BullMQ (Manages delays and "human-like" behavior)
- **AI:** Agdi Core / OpenAI / DeepSeek (For reasoning and text gen)

---

## 🚀 Updated Roadmap

1.  **Phase 1: The Hunter (Lead Gen)**
    - Build the search & scrape engine.
    - "Find me X in Y" command.

2.  **Phase 2: The Foundation & Email**
    - Database setup.
    - SMTP Rotator & Email Sending.

3.  **Phase 3: The WhatsApp & Firewall**
    - QR Code Login flow.
    - **Security Filter:** "Is this a lead?" logic.
    - Basic AI Auto-reply.

4.  **Phase 4: Socials & Unified Brain**
    - Instagram DM automation.
    - Full autonomy (Hunt -> Analyze -> Contact).

---

## ⚠️ Safety Note
- **Scraping Risk:** High volume scraping gets IP banned.
- **Mitigation:** We will use rotating proxies and "polite" browsing delays (simulating human reading speed) in The Hunter module.
