# Academic Advising AI Chatbot

Production-ready AI-powered academic advising system with course recommendations, policy Q&A, degree planning, appointment booking, sentiment analysis, and an admin analytics dashboard.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Tailwind CSS, Vite |
| Backend | Node.js, Express |
| AI | OpenAI GPT (streaming) + embeddings |
| Database | MongoDB (Mongoose) |
| Low-code | Modular adapters (Dialogflow simulator, Calendar simulator) |

## Project Structure

```
academic-advising-chatbot/
├── backend/
│   ├── data/knowledgeBase.json    # Courses, policies, degree plans
│   ├── scripts/seed.js            # Appointment slot seeding
│   ├── scripts/test-conversations.js
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── models/
│       ├── routes/
│       ├── services/
│       │   ├── ai/
│       │   ├── knowledge/
│       │   ├── recommendation/
│       │   ├── appointment/
│       │   ├── sentiment/
│       │   ├── analytics/
│       │   └── lowcode/
│       ├── app.js
│       └── server.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/api.js
├── ARCHITECTURE.md
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- A MongoDB option (pick one — see below)
- OpenAI API key (optional — fallback mode works without it)

### MongoDB — pick one option

**Option A: In-memory MongoDB (zero install, recommended for dev)**

```bash
# In backend/.env
USE_MEMORY_DB=true
```

Slots auto-seed on every server start. Data resets on restart.

**Option B: Local MongoDB via Homebrew (macOS)**

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
# Keep USE_MEMORY_DB=false in .env
```

**Option C: MongoDB Atlas (free cloud)**

1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Copy the connection string into `MONGODB_URI` in `.env`
3. Keep `USE_MEMORY_DB=false`

> If `USE_MEMORY_DB=false` and the configured URI is unreachable, the server automatically falls back to in-memory mode.

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: add OPENAI_API_KEY (optional) and choose your MongoDB option above

npm install
npm run dev         # Start API on http://localhost:5001
```

Slots auto-seed on first start. To re-seed a real MongoDB manually: `npm run seed`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev         # Start UI on http://localhost:5173
```

### 3. Run Accuracy Tests

```bash
cd backend
npm run test:conversations
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/chat/sessions` | Create chat session |
| GET | `/api/chat/sessions/:id` | Get session history |
| POST | `/api/chat/message` | Send message (non-streaming) |
| POST | `/api/chat/stream` | Send message (SSE streaming) |
| GET | `/api/knowledge/search?q=` | Semantic knowledge search |
| GET | `/api/knowledge` | Full knowledge base |
| POST | `/api/recommendations/courses` | Course recommendations |
| GET | `/api/appointments/slots` | Available advising slots |
| POST | `/api/appointments/book` | Book appointment |
| GET | `/api/appointments` | List appointments |
| DELETE | `/api/appointments/:id` | Cancel appointment |
| GET | `/api/analytics/dashboard` | Admin analytics |

## Sample Test Cases

| Query | Expected Intent |
|-------|-----------------|
| "What courses should I take for machine learning?" | `course_query` |
| "What is the GPA probation policy?" | `policy_query` |
| "I want to book an appointment with an advisor" | `booking` |
| "What is my 4-year degree plan for CS?" | `academic_plan` |
| "Thank you, this was very helpful!" | `feedback` |

Run automated tests: `npm run test:conversations`

## Environment Variables

```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/academic-advising
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
FRONTEND_URL=http://localhost:5173
```

## Features

- **Streaming chat** with session memory and intent detection
- **Knowledge base** with embedding search + keyword fallback
- **Content-based course recommendations** from user profile
- **Appointment booking** with simulated calendar adapter
- **Sentiment analysis** on every user message
- **Analytics dashboard** for admins
- **Conversation accuracy tests** with mismatch logging

## License

MIT
