# Demo Script — Academic Advising AI Chatbot

**Total runtime: ~5 minutes.** Read this verbatim or paraphrase.

> **Pre-demo checklist (do this 1 minute before starting):**
> - Backend running: `cd backend && npm run dev` (port 5001)
> - Frontend running: `cd frontend && npm run dev` (port 5173)
> - Browser open at <http://localhost:5173> on the **Chat** tab
> - Click **"New chat"** to start with a clean conversation
> - Atlas dashboard open in another tab: cluster → Browse Collections → `academic-advising`

---

## [0:00 – 0:30] Introduction

> "Hi everyone — I'm going to demo an AI-powered academic advising chatbot. It helps students with course recommendations, policy questions, degree planning, and booking appointments with advisors. The system is built on a React frontend, a Node.js/Express backend, MongoDB Atlas for persistence, and OpenAI for the language model. Everything you'll see is running live and persisted in a real cloud database."

---

## [0:30 – 1:00] Architecture overview

> "Before I show the live system, here's the architecture in one breath. The frontend talks to a layered Express API — routes call controllers, controllers call services. There are six service modules: chat orchestration, knowledge base, recommendations, appointments, sentiment, analytics. Each one is independent and testable. Two pluggable low-code adapters simulate Dialogflow and an external calendar — those can be swapped out without touching business logic. Everything is documented in `ARCHITECTURE.md`."

*(Optional: switch to ARCHITECTURE.md for 5 seconds to show the diagram.)*

---

## [1:00 – 2:30] Live chat — five intents

> "Let me show all five conversational intents in real time."

**Click quick prompt #1:** *"Recommend courses for machine learning"*

> "First — a **course query**. Notice the response: a ranked list of courses based on my profile (CS major, ML interest, Python skills). Each course shows a match score. The intent badge says **Course**, color-coded blue. The recommendation engine is content-based filtering — it weights skill overlap, applies a prerequisite check, and excludes courses I've already completed."

**Click quick prompt #2:** *"What is the GPA probation policy?"*

> "**Policy query** — pulls the exact text from a JSON knowledge base. Badge changes to **Policy**, amber color. The knowledge base supports semantic search via OpenAI embeddings, with a keyword fallback if embeddings aren't available."

**Click quick prompt #3:** *"Show my 4-year CS degree plan"*

> "**Academic plan** — semester-by-semester roadmap. Badge: **Plan**, violet."

**Click quick prompt #4:** *"Show available advising slots"*

> "**Booking intent** — fetches real slot data from MongoDB. Badge: **Booking**, emerald."

**Type manually:** *"Thanks Cary, this is amazing!"*

> "And **feedback** — you'll see the sentiment tag goes positive, in green."

> "Five intents, accurate routing on every one — and that's because I have a regex-based intent classifier with 10/10 test coverage that I'll show in a moment."

---

## [2:30 – 3:00] Recommendation engine — live re-rank

> "Watch what happens when I change my profile."

**In the left Profile panel — change "Skills" to:** `cloud, AWS, devops`

**Click quick prompt #1 again:** *"Recommend courses for machine learning"*

> "The recommendations re-rank instantly. CS501 Cloud Computing now jumps to the top because the engine is reading my skills, my interests, and my completed courses, then scoring every course in the catalog. It's not just a static list."

---

## [3:00 – 3:45] Booking flow — UI to Atlas

> "Now I'll book an appointment with an advisor."

**In the left Booking panel:**
- Name: `Demo Student`
- Email: `demo@university.edu`
- Slot: pick any from the dropdown
- Click **Book Appointment**

> "Confirmation message — green chip with the appointment ID."

**Switch to the Atlas browser tab:**

> "If I refresh Atlas — here's the `appointments` collection. The booking I just made is here, with a `status: confirmed` field, a slot reference, and the session ID. The slot in `appointmentslots` has flipped to `isBooked: true`. Real cloud persistence."

---

## [3:45 – 4:15] Analytics dashboard — live data

**Click the Dashboard tab in the top nav.**

> "The dashboard auto-refreshes every 10 seconds. Look at the metrics: total chat sessions, total interactions, appointments booked. The bar chart on the left shows top intent categories — color-coded matching the chat badges. Sentiment breakdown on the right. Recent interactions table at the bottom shows every query I just sent, with its detected intent and sentiment. This whole panel is driven by aggregation queries on the `interactions` collection."

---

## [4:15 – 4:45] Test suite + resilience

**Switch to terminal:**

```bash
cd backend && npm run test:conversations
```

> "Here's the conversational accuracy test suite — 10 predefined queries with expected intents. Watch."

*(Wait for output)*

> "10 out of 10 passing. Mismatches would be logged to a `testlogs` collection in MongoDB for review."

> "One more thing — about resilience. Right now I don't have OpenAI billing enabled, so my API calls return 429 quota exceeded. The chatbot still works because every OpenAI call is wrapped in a try-catch and falls back to rule-based templated replies. Same goes for MongoDB — if Atlas is unreachable, there's an in-memory MongoDB fallback. The system degrades gracefully under real-world failure modes."

---

## [4:45 – 5:00] Closing

> "To recap: I integrated OpenAI and a Dialogflow-style adapter, designed a JSON knowledge base, built content-based course recommendations, implemented streaming chat with SSE, configured appointment booking with calendar integration, built a live analytics dashboard, added sentiment analysis with fallback, ran conversational accuracy tests, and documented the whole architecture. Every one of the ten project objectives is implemented and demonstrably working. The code is layered cleanly so each module is independently testable and the low-code adapters can be swapped for real third-party services in production. Happy to take questions."

---

## Quick recovery notes

| If this goes wrong... | Do this |
|----------------------|---------|
| Browser shows old data | Hit Cmd+R |
| Backend crashed | Ctrl+C, `npm run dev` again |
| Atlas page didn't refresh | Click the refresh button on the collection page |
| Test suite errors out | Run `npm run check` first |
| Chat reply is the generic greeting | Click "New chat" and send a quick prompt instead |

## Question prep

**Q: Why not use Dialogflow for real?**
*A: I built it as a pluggable adapter — `dialogflowAdapter.js` — so swapping in real Dialogflow is a one-file change. The brief asked me to simulate low-code with reusable services.*

**Q: How do you handle OpenAI cost?**
*A: GPT-4o-mini is roughly $0.15 per 1M input tokens. With caching and the embedding+keyword fallback, most queries cost less than a tenth of a cent.*

**Q: Why MongoDB and not Postgres?**
*A: The data is mostly conversation logs and JSON-shaped — chat sessions with embedded message arrays. Document storage is a natural fit. Atlas free tier covers everything we need.*

**Q: How accurate is the intent classifier?**
*A: 10/10 on the test suite. The classifier scores keyword matches (granular regex per keyword) and falls back to OpenAI for ambiguous cases. Mismatches are auto-logged to MongoDB for retraining.*

**Q: What about authentication?**
*A: Out of scope for this prototype — every conversation is anonymous-by-session. JWT auth on the dashboard would be a 1-hour add.*
