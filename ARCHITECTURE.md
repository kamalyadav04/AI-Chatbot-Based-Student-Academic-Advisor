# System Architecture

## High-Level Diagram

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                            REACT FRONTEND  (port 5173)                          │
│  ┌──────────────────────────────────┐  ┌──────────────────────────────────┐    │
│  │   ChatPage                       │  │   DashboardPage                  │    │
│  │   - Streaming UI (SSE)           │  │   - Auto-refresh every 10s       │    │
│  │   - Profile + Booking panels     │  │   - Stat cards, intent bars,     │    │
│  │   - Quick prompts                │  │     sentiment chart, recent log  │    │
│  └──────────────────────────────────┘  └──────────────────────────────────┘    │
│                       │ axios-style fetch with SSE parser (services/api.js)    │
└───────────────────────┼────────────────────────────────────────────────────────┘
                        │ /api/* (proxied through Vite)
┌───────────────────────▼────────────────────────────────────────────────────────┐
│                         EXPRESS BACKEND  (port 5001)                            │
│                                                                                 │
│  ROUTES (src/routes/*)        →  CONTROLLERS (src/controllers/*)                │
│   /api/chat                       chatController                                │
│   /api/knowledge                  knowledgeController                           │
│   /api/recommendations            recommendationController                      │
│   /api/appointments               appointmentController                         │
│   /api/analytics                  analyticsController                           │
│   /api/config                     configController                              │
│                                                                                 │
│  ─────────────────────────────────────────────────────────────────────────      │
│                                                                                 │
│  SERVICES (src/services/*)                                                      │
│  ┌────────────────────────────┬──────────────────────────────────────────┐     │
│  │ ai/                        │ chatService → orchestrates everything    │     │
│  │   chatService.js           │ openaiClient (OpenAI SDK + fallback)     │     │
│  │   intentService.js         │ intent: keyword score → OpenAI fallback  │     │
│  │   openaiClient.js          │                                          │     │
│  ├────────────────────────────┼──────────────────────────────────────────┤     │
│  │ knowledge/                 │ JSON KB + embedding-based semantic       │     │
│  │   knowledgeBaseService.js  │ search (with keyword fallback)           │     │
│  ├────────────────────────────┼──────────────────────────────────────────┤     │
│  │ recommendation/            │ Content-based filtering: skills,         │     │
│  │   courseRecommendation     │ interests, prereqs, completed-course     │     │
│  │   Service.js               │ filter, degree-core boost                │     │
│  ├────────────────────────────┼──────────────────────────────────────────┤     │
│  │ appointment/               │ Slot fetching, booking, cancellation     │     │
│  │   appointmentService.js    │ + auto-seed on startup                   │     │
│  │   slotSeeder.js            │                                          │     │
│  ├────────────────────────────┼──────────────────────────────────────────┤     │
│  │ sentiment/                 │ OpenAI-based + lexical fallback          │     │
│  │   sentimentService.js      │ → positive / neutral / negative           │     │
│  ├────────────────────────────┼──────────────────────────────────────────┤     │
│  │ analytics/                 │ Aggregation queries (intents, sentiment, │     │
│  │   analyticsService.js      │ totals, recent interactions)             │     │
│  ├────────────────────────────┼──────────────────────────────────────────┤     │
│  │ lowcode/                   │ Pluggable adapters (simulate Dialogflow  │     │
│  │   dialogflowAdapter.js     │ / external calendar). Swappable without  │     │
│  │   calendarAdapter.js       │ touching business logic.                 │     │
│  └────────────────────────────┴──────────────────────────────────────────┘     │
│                                                                                 │
│  CONFIG (src/config/*)                                                          │
│   env.js          → environment variables (.env)                                │
│   appConfig.js    → reads data/config.json (branding + scheduling)              │
│   database.js     → Mongoose connect (with in-memory fallback)                  │
│                                                                                 │
│  MODELS (src/models/*)                                                          │
│   ChatSession   AppointmentSlot   Appointment   Interaction   TestLog           │
└──────────────────────────────────┬──────────────────────────────────────────────┘
                                   │ Mongoose ODM
┌──────────────────────────────────▼──────────────────────────────────────────────┐
│                          MONGODB ATLAS (cloud)                                   │
│   Database: academic-advising                                                    │
│   Collections: chatsessions, interactions, appointmentslots, appointments,       │
│                testlogs                                                          │
└─────────────────────────────────────────────────────────────────────────────────┘
                                   │
┌──────────────────────────────────▼──────────────────────────────────────────────┐
│                            EXTERNAL APIs                                         │
│   OpenAI: GPT-4o-mini (chat completions, streaming) + text-embedding-3-small     │
│   Resilience: every OpenAI call wrapped in try/catch → graceful fallback         │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Detailed API Flow — Chat message

```
1.  Frontend          → POST /api/chat/stream  { sessionId, message, profile }
2.  chatController    → calls chatService.streamMessage()
3.  dialogflowAdapter → intentService.detectIntent(msg)
                          - score keyword regexes (one per keyword)
                          - if score == 0, fall back to OpenAI classification
4.  sentimentService  → analyzeSentiment(msg)         (OpenAI or lexical)
5.  knowledgeBase     → searchKnowledge(msg, 5)       (semantic or keyword)
6.  intent-specific:
      course_query    → courseRecommendationService.recommendCourses(profile)
      booking         → appointmentService.getAvailableSlots()
      academic_plan   → KB lookup of 4-year plans
7.  Build prompt: [systemPrompt, ctx + intent, history(10), user msg]
8.  OpenAI streaming completion (or templated fallback)
9.  SSE chunks pushed to frontend as { type: 'token', content } events
10. After completion:
      - persist messages to ChatSession
      - record Interaction (intent + sentiment)
      - send { type: 'done', recommendations, slots } final event
```

## Layered Architecture

| Layer | Responsibility | Touches DB? | Touches OpenAI? |
|-------|----------------|-------------|-----------------|
| Routes | HTTP path → controller mapping | ✗ | ✗ |
| Controllers | Validate request, format response | ✗ | ✗ |
| Services | Business logic | ✓ | ✓ |
| Models | Mongoose schemas, no logic | ✓ | ✗ |
| Config | Single source of truth (config.json + .env) | ✗ | ✗ |
| Adapters | Pluggable third-party simulation | depends | depends |

## Database Schemas

```
ChatSession         { sessionId, userId, userProfile, messages[], lastIntent }
Interaction         { sessionId, query, intent, sentiment, responsePreview }
AppointmentSlot     { advisorId, advisorName, date, startTime, endTime, isBooked }
Appointment         { studentName, email, slotId, status, sessionId }
TestLog             { query, expectedIntent, detectedIntent, passed }
```

## Intent Set

`course_query` | `policy_query` | `booking` | `academic_plan` | `feedback` | `general`

## Resilience Features

| Failure mode | Fallback |
|--------------|----------|
| MongoDB unreachable | In-memory Mongo via `mongodb-memory-server` |
| OpenAI quota exceeded (429) | Try/catch wraps every call → templated rule-based reply |
| OpenAI network error | Same fallback |
| No OpenAI key | Lexical sentiment + keyword KB + rule-based replies |
| KB embedding init fails | Falls back to keyword search automatically |

## Configuration

| File | What's there |
|------|--------------|
| `backend/.env` | Secrets: Atlas URI, OpenAI key, port |
| `backend/data/config.json` | Branding (botName, greeting, systemPrompt) + scheduling (advisors, time slots, location, daysAhead) |
| `backend/data/knowledgeBase.json` | Courses, policies, degree requirements, plans |
| `frontend/.env` (optional) | Vite port + proxy target |
